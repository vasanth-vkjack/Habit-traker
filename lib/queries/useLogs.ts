import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../apiClient";
import { APIURLS } from "../apiConstant";
import type { HabitLog, LogStatus } from "../../types/habit";

const logsKey = (month: number, year: number) => ["logs", year, month] as const;

export function useLogs(month: number, year: number) {
  return useQuery({
    queryKey: logsKey(month, year),
    queryFn: async () => (await apiClient.get<HabitLog[]>(APIURLS.logs.list(month, year))).data,
  });
}

interface ToggleLogInput {
  habitId: string;
  date: string; // yyyy-mm-dd
  status: LogStatus;
  value?: number;
  month: number;
  year: number;
}

// Optimistic toggle — the grid needs checkbox clicks to feel instant.
export function useToggleLog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ habitId, date, status, value }: ToggleLogInput) =>
      (await apiClient.post<HabitLog>(APIURLS.logs.upsert, { habitId, date, status, value })).data,
    onMutate: async (input) => {
      const key = logsKey(input.month, input.year);
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueryData<HabitLog[]>(key);

      qc.setQueryData<HabitLog[]>(key, (prev = []) => {
        const idx = prev.findIndex((l) => l.habitId === input.habitId && l.date === input.date);
        if (idx === -1) {
          return [
            ...prev,
            {
              _id: `optimistic-${input.habitId}-${input.date}`,
              habitId: input.habitId,
              userId: "me",
              date: input.date,
              status: input.status,
              value: input.value ?? null,
              note: null,
            },
          ];
        }
        const next = [...prev];
        next[idx] = { ...next[idx], status: input.status, value: input.value ?? next[idx].value };
        return next;
      });

      return { previous, key };
    },
    onError: (_err, _input, context) => {
      if (context?.previous) qc.setQueryData(context.key, context.previous);
    },
    onSettled: (_data, _err, input) => {
      qc.invalidateQueries({ queryKey: logsKey(input.month, input.year) });
    },
  });
}
