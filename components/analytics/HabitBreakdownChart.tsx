"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import type { HabitBreakdown } from "@/lib/queries/useAnalytics";

const PALETTE = ["#2E5079", "#5C82AC", "#8FAFCD", "#C7DBEC", "#16263B", "#7FA0C4", "#A9C3DD", "#3E6690"];

export function HabitBreakdownChart({ data }: { data: HabitBreakdown[] }) {
  const chartData = data.map((d) => ({ name: `${d.icon} ${d.habitName}`, value: d.pct }));

  return (
    <div className="bg-surface border border-border rounded-lg p-4">
      <div className="text-[11px] font-bold uppercase tracking-widest text-navy mb-2">
        Habit Breakdown
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={2}>
            {chartData.map((_, i) => (
              <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: "#FBFDFF", borderColor: "#CFDDEA", fontSize: 12 }}
            formatter={(value: number) => [`${value}%`, "Completion"]}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
