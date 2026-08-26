"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { WeeklyPoint } from "@/lib/queries/useAnalytics";

export function WeeklyProgressChart({ data }: { data: WeeklyPoint[] }) {
  return (
    <div className="bg-surface border border-border rounded-lg p-4">
      <div className="text-[11px] font-bold uppercase tracking-widest text-navy mb-2">
        Weekly Progress
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#CFDDEA" />
          <XAxis dataKey="week" tick={{ fontSize: 10 }} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
          <Tooltip
            contentStyle={{ background: "#FBFDFF", borderColor: "#CFDDEA", fontSize: 12 }}
            formatter={(value: number) => [`${value}%`, "Avg completion"]}
          />
          <Bar dataKey="pct" fill="#5C82AC" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
