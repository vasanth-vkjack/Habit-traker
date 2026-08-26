import { Request, Response } from "express";
import { Habit } from "../models/Habit";
import { HabitLog } from "../models/HabitLog";
import { DailyEntry } from "../models/DailyEntry";
import { asyncHandler, ApiError } from "../middleware/errorHandler";

function rangeToDates(range: string) {
  const end = new Date();
  const start = new Date();
  if (range === "week") start.setDate(end.getDate() - 6);
  else if (range === "year") start.setDate(end.getDate() - 364);
  else start.setDate(end.getDate() - 29); // month default
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  return { start: iso(start), end: iso(end) };
}

// Daily % completion + weekly % completion + top-line stats for the given range
export const getSummary = asyncHandler(async (req: Request, res: Response) => {
  const range = (req.query.range as string) || "month";
  const { start, end } = rangeToDates(range);

  const habits = await Habit.find({ userId: req.userId, isArchived: false });
  const logs = await HabitLog.find({ userId: req.userId, date: { $gte: start, $lte: end } });

  const habitCount = habits.length || 1;
  const byDate = new Map<string, number>();
  logs.forEach((l) => {
    if (l.status === "done") byDate.set(l.date, (byDate.get(l.date) || 0) + 1);
  });

  const dailyProgress: { date: string; pct: number }[] = [];
  const cursor = new Date(start);
  const endDate = new Date(end);
  while (cursor <= endDate) {
    const iso = cursor.toISOString().slice(0, 10);
    dailyProgress.push({ date: iso, pct: Math.round(((byDate.get(iso) || 0) / habitCount) * 100) });
    cursor.setDate(cursor.getDate() + 1);
  }

  const weeklyProgress: { week: string; pct: number }[] = [];
  for (let i = 0; i < dailyProgress.length; i += 7) {
    const chunk = dailyProgress.slice(i, i + 7);
    const avg = chunk.reduce((sum, d) => sum + d.pct, 0) / chunk.length;
    weeklyProgress.push({ week: `Wk ${weeklyProgress.length + 1}`, pct: Math.round(avg) });
  }

  const totalPossible = habits.length * dailyProgress.length;
  const totalDone = logs.filter((l) => l.status === "done").length;
  const overallCompletionRate = totalPossible ? Math.round((totalDone / totalPossible) * 100) : 0;

  res.json({
    dailyProgress,
    weeklyProgress,
    overallCompletionRate,
    habitsTracked: habits.length,
    totalLogsDone: totalDone,
    habitBreakdown: habits.map((h) => {
      const habitLogs = logs.filter((l) => String(l.habitId) === String(h._id) && l.status === "done");
      return {
        habitId: String(h._id),
        habitName: h.name,
        icon: h.icon,
        pct: dailyProgress.length ? Math.round((habitLogs.length / dailyProgress.length) * 100) : 0,
      };
    }),
  });
});

// Current + longest streak per habit, computed from consecutive "done" days ending today
export const getStreaks = asyncHandler(async (req: Request, res: Response) => {
  const habits = await Habit.find({ userId: req.userId, isArchived: false });
  const logs = await HabitLog.find({ userId: req.userId, status: "done" }).sort({ date: 1 });

  const logsByHabit = new Map<string, Set<string>>();
  logs.forEach((l) => {
    const key = String(l.habitId);
    if (!logsByHabit.has(key)) logsByHabit.set(key, new Set());
    logsByHabit.get(key)!.add(l.date);
  });

  const iso = (d: Date) => d.toISOString().slice(0, 10);

  const streaks = habits.map((h) => {
    const dates = logsByHabit.get(String(h._id)) || new Set<string>();

    // current streak: walk backward from today while the date is marked done
    let current = 0;
    const cursor = new Date();
    while (dates.has(iso(cursor))) {
      current += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    // longest streak: scan the sorted unique dates for the longest consecutive run
    const sorted = Array.from(dates).sort();
    let longest = 0;
    let run = 0;
    let prev: Date | null = null;
    sorted.forEach((dateStr) => {
      const d = new Date(dateStr);
      if (prev) {
        const diffDays = Math.round((d.getTime() - prev.getTime()) / 86400000);
        run = diffDays === 1 ? run + 1 : 1;
      } else {
        run = 1;
      }
      longest = Math.max(longest, run);
      prev = d;
    });

    return { habitId: String(h._id), habitName: h.name, icon: h.icon, current, longest };
  });

  res.json(streaks);
});

// GitHub-contributions-style daily status for one habit
export const getHeatmap = asyncHandler(async (req: Request, res: Response) => {
  const habit = await Habit.findOne({ _id: req.params.habitId, userId: req.userId });
  if (!habit) throw new ApiError(404, "Habit not found");

  const { start, end } = rangeToDates("year");
  const logs = await HabitLog.find({
    habitId: habit._id,
    userId: req.userId,
    date: { $gte: start, $lte: end },
  });

  res.json(logs.map((l) => ({ date: l.date, status: l.status })));
});

// Joins logs + mood ratings so the frontend can plot completion % against mood
export const getMoodCorrelation = asyncHandler(async (req: Request, res: Response) => {
  const range = (req.query.range as string) || "month";
  const { start, end } = rangeToDates(range);

  const habits = await Habit.find({ userId: req.userId, isArchived: false });
  const logs = await HabitLog.find({ userId: req.userId, date: { $gte: start, $lte: end } });
  const entries = await DailyEntry.find({ userId: req.userId, date: { $gte: start, $lte: end } });

  const habitCount = habits.length || 1;
  const doneByDate = new Map<string, number>();
  logs.forEach((l) => {
    if (l.status === "done") doneByDate.set(l.date, (doneByDate.get(l.date) || 0) + 1);
  });

  const points = entries
    .filter((e) => e.mood != null)
    .map((e) => ({
      date: e.date,
      mood: e.mood,
      motivation: e.motivation,
      completionPct: Math.round(((doneByDate.get(e.date) || 0) / habitCount) * 100),
    }));

  res.json(points);
});
