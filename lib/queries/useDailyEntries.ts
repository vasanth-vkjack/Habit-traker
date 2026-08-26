import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../apiClient";
import { APIURLS } from "../apiConstant";
import type { DailyEntry } from "../../types/habit";

const entriesKey = (month: number, year: number) => ["daily-entries", year, month] as const;

export function useDailyEntries(month: number, year: number) {
    return useQuery({
        queryKey: entriesKey(month, year),
        queryFn: async () => (await apiClient.get<DailyEntry[]>(APIURLS.dailyEntries.list(month, year))).data,
    });
}

type Track = "mood" | "motivation" | "mentalState";

interface UpsertInput {
    date: string; // yyyy-mm-dd
    track: Track;
    value: number;
    month: number;
    year: number;
}

export function useUpsertDailyEntry() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async ({ date, track, value }: UpsertInput) =>
            (await apiClient.post<DailyEntry>(APIURLS.dailyEntries.upsert, { date, [track]: value })).data,
        onMutate: async (input) => {
            const key = entriesKey(input.month, input.year);
            await qc.cancelQueries({ queryKey: key });
            const previous = qc.getQueryData<DailyEntry[]>(key);

            qc.setQueryData<DailyEntry[]>(key, (prev = []) => {
                const idx = prev.findIndex((e) => e.date === input.date);
                if (idx === -1) {
                    return [...prev, { _id: `optimistic-${input.date}`, userId: "me", date: input.date, [input.track]: input.value }];
                }
                const next = [...prev];
                next[idx] = { ...next[idx], [input.track]: input.value };
                return next;
            });

            return { previous, key };
        },
        onError: (_err, _input, context) => {
            if (context?.previous) qc.setQueryData(context.key, context.previous);
        },
        onSettled: (_data, _err, input) => {
            qc.invalidateQueries({ queryKey: entriesKey(input.month, input.year) });
            qc.invalidateQueries({ queryKey: ["analytics"] });
        },
    });
}