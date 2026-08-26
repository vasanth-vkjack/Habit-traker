import type { Streak } from "@/lib/queries/useAnalytics";

export function StreakList({ data }: { data: Streak[] }) {
  const sorted = [...data].sort((a, b) => b.current - a.current);

  return (
    <div className="bg-surface border border-border rounded-lg p-4">
      <div className="text-[11px] font-bold uppercase tracking-widest text-navy mb-2">
        Streaks
      </div>
      <ul className="flex flex-col gap-1">
        {sorted.map((s) => (
          <li
            key={s.habitId}
            className="flex items-center justify-between px-2 py-1.5 rounded-md odd:bg-cream"
          >
            <span className="text-sm">{s.icon} {s.habitName}</span>
            <span className="text-xs font-semibold text-navy">
              🔥 {s.current} current · {s.longest} best
            </span>
          </li>
        ))}
        {sorted.length === 0 && <p className="text-sm text-navy-mid">No habits yet.</p>}
      </ul>
    </div>
  );
}
