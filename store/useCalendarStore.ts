import { create } from "zustand";

interface CalendarState {
  year: number;
  monthIdx: number; // 0-11
  weekStartDay: 0 | 1;
  setMonth: (year: number, monthIdx: number) => void;
  setWeekStartDay: (day: 0 | 1) => void;
}

const now = new Date();

export const useCalendarStore = create<CalendarState>((set) => ({
  year: now.getFullYear(),
  monthIdx: now.getMonth(),
  weekStartDay: 0,
  setMonth: (year, monthIdx) => set({ year, monthIdx }),
  setWeekStartDay: (weekStartDay) => set({ weekStartDay }),
}));
