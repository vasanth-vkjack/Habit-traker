"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLogin } from "@/lib/queries/useAuth";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const login = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream">
      <form
        onSubmit={handleSubmit((values) => login.mutate(values))}
        className="w-full max-w-sm bg-surface border border-border rounded-lg p-6 flex flex-col gap-4"
      >
        <h1 className="text-lg font-bold uppercase tracking-widest text-navy">Log in</h1>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium">Email</label>
          <Input type="email" {...register("email")} />
          {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium">Password</label>
          <Input type="password" {...register("password")} />
          {errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}
        </div>

        {login.isError && <p className="text-xs text-red-600">Invalid email or password.</p>}

        <Button type="submit" disabled={login.isPending}>
          {login.isPending ? "Logging in…" : "Log in"}
        </Button>

        <div className="flex justify-between text-xs">
          <Link href="/forgot-password" className="underline">Forgot password?</Link>
          <Link href="/signup" className="underline">Create an account</Link>
        </div>
      </form>
    </div>
  );
}
