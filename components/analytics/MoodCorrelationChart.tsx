"use client";

import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis } from "recharts";
import type { MoodPoint } from "@/lib/queries/useAnalytics";

export function MoodCorrelationChart({ data }: { data: MoodPoint[] }) {
  const points = data.filter((d) => d.mood != null);

  return (
    <div className="bg-surface border border-border rounded-lg p-4">
      <div className="text-[11px] font-bold uppercase tracking-widest text-navy mb-2">
        Mood vs. Completion
      </div>
      {points.length === 0 ? (
        <p className="text-xs text-navy-mid py-16 text-center">
          Log a daily mood rating to see how it lines up with your habit completion.
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <ScatterChart margin={{ left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#CFDDEA" />
            <XAxis
              type="number"
              dataKey="mood"
              name="Mood"
              domain={[1, 10]}
              tick={{ fontSize: 10 }}
              label={{ value: "Mood (1–10)", position: "insideBottom", offset: -5, fontSize: 10 }}
            />
            <YAxis
              type="number"
              dataKey="completionPct"
              name="Completion"
              domain={[0, 100]}
              tick={{ fontSize: 10 }}
            />
            <ZAxis range={[60, 60]} />
            <Tooltip
              cursor={{ strokeDasharray: "3 3" }}
              contentStyle={{ background: "#FBFDFF", borderColor: "#CFDDEA", fontSize: 12 }}
              formatter={(value: number, name: string) => [name === "Completion" ? `${value}%` : value, name]}
            />
            <Scatter data={points} fill="#2E5079" />
          </ScatterChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
