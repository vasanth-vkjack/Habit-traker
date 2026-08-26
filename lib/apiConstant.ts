export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export const APIURLS = {
  auth: {
    signup: "/auth/signup",
    login: "/auth/login",
    logout: "/auth/logout",
    refresh: "/auth/refresh",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
  },
  habits: {
    list: "/habits",
    create: "/habits",
    update: (id: string) => `/habits/${id}`,
    remove: (id: string) => `/habits/${id}`,
    archive: (id: string) => `/habits/${id}/archive`,
    reorder: "/habits/reorder",
  },
  logs: {
    list: (month: number, year: number) => `/logs?month=${month}&year=${year}`,
    upsert: "/logs",
    update: (id: string) => `/logs/${id}`,
  },
  dailyEntries: {
    list: (month: number, year: number) => `/daily-entries?month=${month}&year=${year}`,
    upsert: "/daily-entries",
  },
  analytics: {
    streaks: "/analytics/streaks",
    summary: (range: "week" | "month" | "year") => `/analytics/summary?range=${range}`,
    heatmap: (habitId: string) => `/analytics/heatmap/${habitId}`,
    moodCorrelation: (range: "week" | "month" | "year") => `/analytics/mood-correlation?range=${range}`,
  },
  user: {
    me: "/user/me",
    settings: "/user/settings",
    export: "/user/export",
  },
} as const;
