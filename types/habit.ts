export type FrequencyType = "daily" | "weekdays" | "x_per_week";

export interface Habit {
  _id: string;
  userId: string;
  name: string;
  icon: string;
  color: string;
  frequencyType: FrequencyType;
  frequencyConfig?: { weekdays?: number[]; timesPerWeek?: number };
  target?: { label: string; count: number } | null;
  category?: string | null;
  order: number;
  isArchived: boolean;
  reminderTime?: string | null;
  createdAt: string;
}

export type LogStatus = "done" | "partial" | "skipped";

export interface HabitLog {
  _id: string;
  habitId: string;
  userId: string;
  date: string; // ISO yyyy-mm-dd
  status: LogStatus;
  value?: number | null;
  note?: string | null;
}

export interface DailyEntry {
  _id: string;
  userId: string;
  date: string;
  mood?: number | null;
  motivation?: number | null;
  mentalState?: number | null;
  mentalStateNote?: string | null;
}