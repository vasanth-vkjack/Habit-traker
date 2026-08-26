"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSignup } from "@/lib/queries/useAuth";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email(),
  password: z.string().min(8, "At least 8 characters"),
});
type FormValues = z.infer<typeof schema>;

export default function SignupPage() {
  const signup = useSignup();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream">
      <form
        onSubmit={handleSubmit((values) => signup.mutate(values))}
        className="w-full max-w-sm bg-surface border border-border rounded-lg p-6 flex flex-col gap-4"
      >
        <h1 className="text-lg font-bold uppercase tracking-widest text-navy">Sign up</h1>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium">Name</label>
          <Input {...register("name")} />
          {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
        </div>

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

        {signup.isError && <p className="text-xs text-red-600">Could not create account — try a different email.</p>}

        <Button type="submit" disabled={signup.isPending}>
          {signup.isPending ? "Creating account…" : "Create account"}
        </Button>

        <div className="text-xs">
          Already have an account? <Link href="/login" className="underline">Log in</Link>
        </div>
      </form>
    </div>
  );
}
