import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { apiClient } from "../apiClient";
import { APIURLS } from "../apiConstant";

export interface UserSettings {
    weekStartDay: 0 | 1;
    defaultReminderTime: string | null;
    compactMode: boolean;
}

export interface Me {
    _id: string;
    name: string;
    email: string;
    settings: UserSettings;
}

const ME_KEY = ["user", "me"] as const;

export function useMe() {
    return useQuery({
        queryKey: ME_KEY,
        queryFn: async () => (await apiClient.get<Me>(APIURLS.user.me)).data,
    });
}

export function useUpdateSettings() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (patch: Partial<UserSettings>) =>
            (await apiClient.patch<Me>(APIURLS.user.settings, patch)).data,
        onMutate: async (patch) => {
            await qc.cancelQueries({ queryKey: ME_KEY });
            const previous = qc.getQueryData<Me>(ME_KEY);
            if (previous) {
                qc.setQueryData<Me>(ME_KEY, { ...previous, settings: { ...previous.settings, ...patch } });
            }
            return { previous };
        },
        onError: (_err, _patch, context) => {
            if (context?.previous) qc.setQueryData(ME_KEY, context.previous);
        },
        onSettled: () => qc.invalidateQueries({ queryKey: ME_KEY }),
    });
}

export function useDeleteAccount() {
    const router = useRouter();
    return useMutation({
        mutationFn: async () => apiClient.delete(APIURLS.user.me),
        onSuccess: () => router.push("/login"),
    });
}