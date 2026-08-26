"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { DailyPoint } from "@/lib/queries/useAnalytics";

export function CompletionTrendChart({ data }: { data: DailyPoint[] }) {
  const formatted = data.map((d) => ({ ...d, label: d.date.slice(5) })); // MM-DD

  return (
    <div className="bg-surface border border-border rounded-lg p-4">
      <div className="text-[11px] font-bold uppercase tracking-widest text-navy mb-2">
        Completion Trend
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={formatted} margin={{ left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#CFDDEA" />
          <XAxis dataKey="label" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
          <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
          <Tooltip
            contentStyle={{ background: "#FBFDFF", borderColor: "#CFDDEA", fontSize: 12 }}
            formatter={(value: number) => [`${value}%`, "Completed"]}
          />
          <Line type="monotone" dataKey="pct" stroke="#2E5079" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
