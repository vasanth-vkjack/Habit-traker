import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../apiClient";
import { APIURLS } from "../apiConstant";
import type { Habit } from "../../types/habit";

const HABITS_KEY = ["habits"] as const;

export function useHabits() {
  return useQuery({
    queryKey: HABITS_KEY,
    queryFn: async () => (await apiClient.get<Habit[]>(APIURLS.habits.list)).data,
  });
}

export function useCreateHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<Habit>) =>
      (await apiClient.post<Habit>(APIURLS.habits.create, payload)).data,
    onSuccess: (created) => {
      qc.setQueryData<Habit[]>(HABITS_KEY, (prev) => (prev ? [...prev, created] : [created]));
    },
  });
}

export function useUpdateHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Habit> }) =>
      (await apiClient.patch<Habit>(APIURLS.habits.update(id), patch)).data,
    onMutate: async ({ id, patch }) => {
      await qc.cancelQueries({ queryKey: HABITS_KEY });
      const previous = qc.getQueryData<Habit[]>(HABITS_KEY);
      qc.setQueryData<Habit[]>(HABITS_KEY, (prev) =>
        prev?.map((h) => (h._id === id ? { ...h, ...patch } : h))
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) qc.setQueryData(HABITS_KEY, context.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: HABITS_KEY }),
  });
}

export function useArchiveHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await apiClient.patch(APIURLS.habits.archive(id))).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: HABITS_KEY }),
  });
}

export function useDeleteHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => apiClient.delete(APIURLS.habits.remove(id)),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: HABITS_KEY });
      const previous = qc.getQueryData<Habit[]>(HABITS_KEY);
      qc.setQueryData<Habit[]>(HABITS_KEY, (prev) => prev?.filter((h) => h._id !== id));
      return { previous };
    },
    onError: (_err, _id, context) => {
      if (context?.previous) qc.setQueryData(HABITS_KEY, context.previous);
    },
  });
}
