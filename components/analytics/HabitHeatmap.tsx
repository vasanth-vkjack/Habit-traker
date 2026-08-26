"use client";

import { useMemo } from "react";
import type { HeatmapDay } from "@/lib/queries/useAnalytics";

function shade(status?: string) {
  if (status === "done") return "#2E5079";
  if (status === "partial") return "#8FAFCD";
  return "#E4EBF2";
}

export function HabitHeatmap({ data }: { data: HeatmapDay[] }) {
  const byDate = useMemo(() => {
    const map = new Map<string, string>();
    data.forEach((d) => map.set(d.date, d.status));
    return map;
  }, [data]);

  const days = useMemo(() => {
    const today = new Date();
    const start = new Date(today);
    start.setDate(start.getDate() - 364);
    const arr: string[] = [];
    const cursor = new Date(start);
    while (cursor <= today) {
      arr.push(cursor.toISOString().slice(0, 10));
      cursor.setDate(cursor.getDate() + 1);
    }
    return arr;
  }, []);

  const weeks = useMemo(() => {
    const result: string[][] = [];
    for (let i = 0; i < days.length; i += 7) result.push(days.slice(i, i + 7));
    return result;
  }, [days]);

  return (
    <div className="bg-surface border border-border rounded-lg p-4 overflow-x-auto">
      <div className="text-[11px] font-bold uppercase tracking-widest text-navy mb-2">
        Past Year
      </div>
      <div className="flex gap-[3px]">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-[3px]">
            {week.map((iso) => (
              <div
                key={iso}
                title={`${iso}: ${byDate.get(iso) || "no log"}`}
                className="w-[10px] h-[10px] rounded-[2px]"
                style={{ background: shade(byDate.get(iso)) }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
