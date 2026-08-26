import { useQuery } from "@tanstack/react-query";
import { apiClient } from "../apiClient";
import { APIURLS } from "../apiConstant";

export interface DailyPoint { date: string; pct: number }
export interface WeeklyPoint { week: string; pct: number }
export interface HabitBreakdown { habitId: string; habitName: string; icon: string; pct: number }
export interface Summary {
  dailyProgress: DailyPoint[];
  weeklyProgress: WeeklyPoint[];
  overallCompletionRate: number;
  habitsTracked: number;
  totalLogsDone: number;
  habitBreakdown: HabitBreakdown[];
}
export interface Streak { habitId: string; habitName: string; icon: string; current: number; longest: number }
export interface HeatmapDay { date: string; status: "done" | "partial" | "skipped" }
export interface MoodPoint { date: string; mood: number | null; motivation: number | null; completionPct: number }

type Range = "week" | "month" | "year";

export function useSummary(range: Range = "month") {
  return useQuery({
    queryKey: ["analytics", "summary", range],
    queryFn: async () => (await apiClient.get<Summary>(APIURLS.analytics.summary(range))).data,
  });
}

export function useStreaks() {
  return useQuery({
    queryKey: ["analytics", "streaks"],
    queryFn: async () => (await apiClient.get<Streak[]>(APIURLS.analytics.streaks)).data,
  });
}

export function useHeatmap(habitId: string | null) {
  return useQuery({
    queryKey: ["analytics", "heatmap", habitId],
    queryFn: async () => (await apiClient.get<HeatmapDay[]>(APIURLS.analytics.heatmap(habitId as string))).data,
    enabled: !!habitId,
  });
}

export function useMoodCorrelation(range: Range = "month") {
  return useQuery({
    queryKey: ["analytics", "mood-correlation", range],
    queryFn: async () => (await apiClient.get<MoodPoint[]>(APIURLS.analytics.moodCorrelation(range))).data,
  });
}
