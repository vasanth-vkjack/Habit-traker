"use client";

import { useState } from "react";
import { useHabits } from "@/lib/queries/useHabits";
import { useSummary, useStreaks, useHeatmap, useMoodCorrelation } from "@/lib/queries/useAnalytics";
import { StatCard } from "@/components/analytics/StatCard";
import { CompletionTrendChart } from "@/components/analytics/CompletionTrendChart";
import { WeeklyProgressChart } from "@/components/analytics/WeeklyProgressChart";
import { HabitBreakdownChart } from "@/components/analytics/HabitBreakdownChart";
import { MoodCorrelationChart } from "@/components/analytics/MoodCorrelationChart";
import { StreakList } from "@/components/analytics/StreakList";
import { HabitHeatmap } from "@/components/analytics/HabitHeatmap";

const RANGES = [
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
] as const;

export default function AnalyticsPage() {
  const [range, setRange] = useState<"week" | "month" | "year">("month");
  const { data: habits = [] } = useHabits();
  const [heatmapHabitId, setHeatmapHabitId] = useState<string | null>(null);

  const { data: summary, isLoading: summaryLoading } = useSummary(range);
  const { data: streaks = [], isLoading: streaksLoading } = useStreaks();
  const { data: moodPoints = [] } = useMoodCorrelation(range);
  const { data: heatmap = [] } = useHeatmap(heatmapHabitId ?? habits[0]?._id ?? null);

  const bestStreak = streaks.reduce((max, s) => Math.max(max, s.longest), 0);

  return (
    <div className="p-6 max-w-5xl mx-auto flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-lg font-bold uppercase tracking-widest text-navy">Analytics</h1>
        <div className="flex gap-1 bg-surface border border-border rounded-md p-1">
          {RANGES.map((r) => (
            <button
              key={r.value}
              onClick={() => setRange(r.value)}
              className={`text-xs font-semibold uppercase tracking-wide px-3 py-1 rounded ${
                range === r.value ? "bg-navy text-white" : "text-navy"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {summaryLoading ? (
        <p className="text-sm text-navy-mid">Loading analytics…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard label="Completion rate" value={`${summary?.overallCompletionRate ?? 0}%`} hint={`this ${range}`} />
            <StatCard label="Habits tracked" value={summary?.habitsTracked ?? 0} />
            <StatCard label="Days logged done" value={summary?.totalLogsDone ?? 0} />
            <StatCard label="Best streak" value={streaksLoading ? "…" : bestStreak} hint="days" />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <CompletionTrendChart data={summary?.dailyProgress ?? []} />
            <WeeklyProgressChart data={summary?.weeklyProgress ?? []} />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <HabitBreakdownChart data={summary?.habitBreakdown ?? []} />
            <MoodCorrelationChart data={moodPoints} />
          </div>

          <StreakList data={streaks} />

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-widest text-navy">
                Habit heatmap
              </span>
              <select
                value={heatmapHabitId ?? habits[0]?._id ?? ""}
                onChange={(e) => setHeatmapHabitId(e.target.value)}
                className="text-xs border border-border rounded-md px-2 py-1 bg-surface"
              >
                {habits.map((h) => (
                  <option key={h._id} value={h._id}>
                    {h.icon} {h.name}
                  </option>
                ))}
              </select>
            </div>
            <HabitHeatmap data={heatmap} />
          </div>
        </>
      )}
    </div>
  );
}
