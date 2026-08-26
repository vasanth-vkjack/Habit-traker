import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { APIURLS } from "@/lib/apiConstant";

export function useLogin() {
  const router = useRouter();
  return useMutation({
    mutationFn: async (payload: { email: string; password: string }) =>
      (await apiClient.post(APIURLS.auth.login, payload)).data,
    onSuccess: () => router.push("/dashboard"),
  });
}

export function useSignup() {
  const router = useRouter();
  return useMutation({
    mutationFn: async (payload: { name: string; email: string; password: string }) =>
      (await apiClient.post(APIURLS.auth.signup, payload)).data,
    onSuccess: () => router.push("/dashboard"),
  });
}

export function useLogout() {
  const router = useRouter();
  return useMutation({
    mutationFn: async () => apiClient.post(APIURLS.auth.logout),
    onSuccess: () => router.push("/login"),
  });
}
