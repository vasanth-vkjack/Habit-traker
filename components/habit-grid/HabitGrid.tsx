"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { useHabits } from "../../lib/queries/useHabits";
import { useLogs, useToggleLog } from "../../lib/queries/useLogs";
import {
  useDailyEntries,
  useUpsertDailyEntry,
} from "../../lib/queries/useDailyEntries";
import { HabitRow } from "./HabitRow";
import { GRID_COLORS as C } from "./DayCell";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const WEEKDAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function buildDays(year: number, monthIdx: number) {
  const count = new Date(year, monthIdx + 1, 0).getDate();
  return Array.from({ length: count }, (_, i) => {
    const day = i + 1;
    const wd = new Date(year, monthIdx, day).getDay();
    return {
      day,
      label: WEEKDAY_LABELS[wd],
      iso: `${year}-${pad(monthIdx + 1)}-${pad(day)}`,
    };
  });
}

function groupIntoWeeks<T extends { label: string }>(days: T[]) {
  const weeks: T[][] = [];
  let current: T[] = [];
  days.forEach((d) => {
    current.push(d);
    if (d.label === "Sa") {
      weeks.push(current);
      current = [];
    }
  });
  if (current.length) weeks.push(current);
  return weeks;
}

const RATING_TRACKS = [
  { key: "mood" as const, label: "Mood" },
  { key: "motivation" as const, label: "Motivation" },
];

export function HabitGrid() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [monthIdx, setMonthIdx] = useState(new Date().getMonth());

  const days = useMemo(() => buildDays(year, monthIdx), [year, monthIdx]);
  const weeks = useMemo(() => groupIntoWeeks(days), [days]);

  const { data: habits = [], isLoading: habitsLoading } = useHabits();
  const { data: logs = [], isLoading: logsLoading } = useLogs(
    monthIdx + 1,
    year,
  );
  const toggleLog = useToggleLog();

  const { data: entries = [] } = useDailyEntries(monthIdx + 1, year);
  const upsertEntry = useUpsertDailyEntry();
  const entriesByDate = useMemo(() => {
    const map = new Map<string, (typeof entries)[number]>();
    entries.forEach((e) => map.set(e.date, e));
    return map;
  }, [entries]);

  const cycleRating = (
    track: "mood" | "motivation" | "mentalState",
    iso: string,
  ) => {
    const current =
      (entriesByDate.get(iso)?.[track] as number | undefined) ?? 0;
    const next = current >= 10 ? 1 : current + 1;
    upsertEntry.mutate({
      date: iso,
      track,
      value: next,
      month: monthIdx + 1,
      year,
    });
  };

  const logsByDate = useMemo(() => {
    const map = new Map<string, Map<string, (typeof logs)[number]>>();
    habits.forEach((h) => map.set(h._id, new Map()));
    logs.forEach((l) => {
      if (!map.has(l.habitId)) map.set(l.habitId, new Map());
      map.get(l.habitId)!.set(l.date, l);
    });
    return map;
  }, [habits, logs]);

  const handleToggle = (
    habitId: string,
    iso: string,
    currentlyDone: boolean,
  ) => {
    toggleLog.mutate({
      habitId,
      date: iso,
      status: currentlyDone ? "skipped" : "done",
      month: monthIdx + 1,
      year,
    });
  };

  const dailyProgress = useMemo(
    () =>
      days.map((d) => {
        const done = habits.filter(
          (h) => logsByDate.get(h._id)?.get(d.iso)?.status === "done",
        ).length;
        return {
          label: String(d.day),
          pct: habits.length ? Math.round((done / habits.length) * 100) : 0,
        };
      }),
    [days, habits, logsByDate],
  );

  const weeklyProgress = useMemo(
    () =>
      weeks.map((w, i) => {
        let done = 0;
        let total = 0;
        w.forEach((d) => {
          habits.forEach((h) => {
            total += 1;
            if (logsByDate.get(h._id)?.get(d.iso)?.status === "done") done += 1;
          });
        });
        return {
          label: `Wk ${i + 1}`,
          pct: total ? Math.round((done / total) * 100) : 0,
        };
      }),
    [weeks, habits, logsByDate],
  );

  const changeMonth = (delta: number) => {
    let m = monthIdx + delta;
    let y = year;
    if (m < 0) {
      m = 11;
      y -= 1;
    }
    if (m > 11) {
      m = 0;
      y += 1;
    }
    setMonthIdx(m);
    setYear(y);
  };

  if (habitsLoading || logsLoading) {
    return (
      <div
        className="w-full h-64 flex items-center justify-center"
        style={{ background: C.cream }}
      >
        <div className="text-sm animate-pulse" style={{ color: C.oliveDark }}>
          Loading habits…
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-full h-full min-h-[600px] flex flex-col"
      style={{ background: C.cream, color: C.charcoal }}
    >
      {/* Top bar: calendar nav (left) + progress charts (right) */}
      <div
        className="flex flex-wrap items-center justify-between gap-4 p-4 border-b"
        style={{ borderColor: C.border }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-md"
            style={{ background: C.oliveDark, color: C.surface }}
          >
            <button
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
              className="hover:opacity-70"
            >
              <ChevronLeft size={14} />
            </button>
            <div className="text-xs font-bold uppercase tracking-widest w-20 text-center">
              {MONTH_NAMES[monthIdx]}
            </div>
            <button
              onClick={() => changeMonth(1)}
              aria-label="Next month"
              className="hover:opacity-70"
            >
              <ChevronRight size={14} />
            </button>
          </div>
          <div className="text-xs">
            <div
              className="font-bold uppercase tracking-widest"
              style={{ color: C.oliveDark }}
            >
              Calendar Settings
            </div>
            <div className="font-semibold text-sm">{year}</div>
          </div>
        </div>

        <div className="hidden md:flex gap-6">
          <div className="w-56">
            <div
              className="text-xs font-bold uppercase tracking-widest mb-1"
              style={{ color: C.oliveDark }}
            >
              Daily Progress
            </div>
            <ResponsiveContainer width="100%" height={70}>
              <BarChart data={dailyProgress}>
                <XAxis dataKey="label" hide />
                <YAxis hide domain={[0, 100]} />
                <Bar dataKey="pct" fill={C.charcoal} radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="w-40">
            <div
              className="text-xs font-bold uppercase tracking-widest mb-1"
              style={{ color: C.oliveDark }}
            >
              Weekly Progress
            </div>
            <ResponsiveContainer width="100%" height={70}>
              <BarChart data={weeklyProgress}>
                <XAxis dataKey="label" hide />
                <YAxis hide domain={[0, 100]} />
                <Bar dataKey="pct" fill={C.oliveDark} radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="border-collapse text-sm" style={{ minWidth: "100%" }}>
          <thead>
            <tr>
              <th
                className="sticky left-0 top-0 z-30 px-3 py-2 text-left text-xs font-bold uppercase tracking-widest"
                style={{
                  background: C.oliveDark,
                  color: C.surface,
                  minWidth: 190,
                }}
              >
                My Habits
              </th>
              {weeks.map((w, i) => (
                <th
                  key={i}
                  colSpan={w.length}
                  className="sticky top-0 z-20 px-2 py-1 text-xs font-bold uppercase tracking-widest text-center border-l"
                  style={{
                    background: i % 2 === 0 ? C.oliveDark : C.oliveMid,
                    color: C.surface,
                    borderColor: C.border,
                  }}
                >
                  Week {i + 1}
                </th>
              ))}
            </tr>
            <tr>
              <th
                className="sticky left-0 z-30 px-3 py-1 text-left"
                style={{ background: C.oliveDark, top: 32 }}
              />
              {days.map((d) => (
                <th
                  key={d.iso}
                  className="sticky z-20 px-1.5 py-1 text-center font-semibold border-l"
                  style={{
                    top: 32,
                    background: C.surface,
                    borderColor: C.border,
                    minWidth: 34,
                  }}
                >
                  <div className="text-xs" style={{ color: C.oliveDark }}>
                    {d.label}
                  </div>
                  <div className="text-sm">{d.day}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {habits.map((h, ri) => (
              <HabitRow
                key={h._id}
                habit={h}
                days={days}
                logsByDate={logsByDate.get(h._id) ?? new Map()}
                rowIndex={ri}
                onToggle={handleToggle}
              />
            ))}
          </tbody>
        </table>

        {/* Mood / Motivation strips */}
        <table
          className="border-collapse text-sm mt-1"
          style={{ minWidth: "100%" }}
        >
          <tbody>
            {RATING_TRACKS.map((track) => (
              <tr key={track.key}>
                <td
                  className="sticky left-0 z-10 px-3 py-1.5 text-xs font-bold uppercase tracking-widest"
                  style={{
                    background: C.oliveLight,
                    minWidth: 190,
                    color: C.charcoal,
                  }}
                >
                  {track.label}
                </td>
                {days.map((d) => {
                  const value = entriesByDate.get(d.iso)?.[track.key] as
                    | number
                    | undefined;
                  return (
                    <td
                      key={d.iso}
                      className="border-l text-center"
                      style={{
                        borderColor: C.border,
                        background: C.oliveLight,
                        minWidth: 34,
                      }}
                    >
                      <button
                        onClick={() => cycleRating(track.key, d.iso)}
                        className="w-full py-1 font-semibold text-sm"
                        aria-label={`${track.label} for ${d.iso}`}
                      >
                        {value ?? "–"}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}

            {/* Mental State header bar */}
            <tr>
              <td
                colSpan={days.length + 1}
                className="px-3 py-1 text-xs font-bold uppercase tracking-widest"
                style={{ background: C.oliveDark, color: C.surface }}
              >
                Mental State
              </td>
            </tr>
            <tr>
              <td
                className="sticky left-0 z-10 px-3 py-1.5"
                style={{ background: C.surface, minWidth: 190 }}
              />
              {days.map((d) => {
                const value = entriesByDate.get(d.iso)?.mentalState as
                  | number
                  | undefined;
                return (
                  <td
                    key={d.iso}
                    className="border-l text-center"
                    style={{ borderColor: C.border, minWidth: 34 }}
                  >
                    <button
                      onClick={() => cycleRating("mentalState", d.iso)}
                      className="w-full py-1 font-semibold text-sm"
                      style={{ color: C.oliveDark }}
                      aria-label={`Mental state for ${d.iso}`}
                    >
                      {value ?? "–"}
                    </button>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
