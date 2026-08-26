interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
}

export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <div className="bg-surface border border-border rounded-lg px-4 py-3 flex flex-col gap-1">
      <div className="text-[11px] font-bold uppercase tracking-widest text-navy">{label}</div>
      <div className="text-2xl font-bold text-charcoal">{value}</div>
      {hint && <div className="text-xs text-navy-mid">{hint}</div>}
    </div>
  );
}
