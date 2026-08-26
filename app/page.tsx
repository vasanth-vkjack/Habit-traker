import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export default function RootPage() {
  const cookieStore = cookies();
  const hasSession =
    cookieStore.has("accessToken") || cookieStore.has("refreshToken");
  redirect(hasSession ? "/dashboard" : "/login");
}
