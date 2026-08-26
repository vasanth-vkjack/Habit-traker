import type { Habit, HabitLog } from "../../types/habit";
import { DayCell, GRID_COLORS } from "./DayCell";

interface HabitRowProps {
  habit: Habit;
  days: { day: number; iso: string }[];
  logsByDate: Map<string, HabitLog>;
  rowIndex: number;
  onToggle: (habitId: string, iso: string, currentlyDone: boolean) => void;
}

export function HabitRow({ habit, days, logsByDate, rowIndex, onToggle }: HabitRowProps) {
  const rowBg = rowIndex % 2 === 0 ? GRID_COLORS.surface : "#EEF4FA";

  return (
    <tr style={{ background: rowBg }}>
      <td
        className="sticky left-0 z-10 px-3 py-1.5 whitespace-nowrap border-t"
        style={{ background: rowBg, borderColor: GRID_COLORS.border }}
      >
        <span className="mr-2">{habit.icon}</span>
        <span className="font-medium">{habit.name}</span>
      </td>
      {days.map((d) => {
        const log = logsByDate.get(d.iso);
        const checked = log?.status === "done";
        return (
          <DayCell
            key={d.iso}
            habitName={habit.name}
            day={d.day}
            checked={checked}
            onToggle={() => onToggle(habit._id, d.iso, checked)}
          />
        );
      })}
    </tr>
  );
}
