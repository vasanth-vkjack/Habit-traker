import { Check } from "lucide-react";

export const GRID_COLORS = {
  cream: "#EAF1F8",
  surface: "#FBFDFF",
  charcoal: "#16263B",
  oliveDark: "#2E5079",
  oliveMid: "#5C82AC",
  oliveLight: "#C7DBEC",
  border: "#CFDDEA",
};

interface DayCellProps {
  habitName: string;
  day: number;
  checked: boolean;
  onToggle: () => void;
}

export function DayCell({ habitName, day, checked, onToggle }: DayCellProps) {
  return (
    <td
      className="border-t border-l text-center"
      style={{ borderColor: GRID_COLORS.border }}
    >
      <button
        onClick={onToggle}
        aria-label={`${habitName} day ${day}`}
        aria-pressed={checked}
        className="w-6 h-6 rounded-[4px] border flex items-center justify-center mx-auto my-0.5 transition-colors"
        style={{
          borderColor: checked ? GRID_COLORS.oliveDark : GRID_COLORS.border,
          background: checked ? GRID_COLORS.oliveDark : "transparent",
        }}
      >
        {checked && (
          <Check size={14} color={GRID_COLORS.surface} strokeWidth={3} />
        )}
      </button>
    </td>
  );
}
