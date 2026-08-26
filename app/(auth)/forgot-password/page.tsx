"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiClient } from "@/lib/apiClient";
import { APIURLS } from "@/lib/apiConstant";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const mutation = useMutation({
    mutationFn: async () => apiClient.post(APIURLS.auth.forgotPassword, { email }),
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream">
      <div className="w-full max-w-sm bg-surface border border-border rounded-lg p-6 flex flex-col gap-4">
        <h1 className="text-lg font-bold uppercase tracking-widest text-navy">Reset password</h1>

        {mutation.isSuccess ? (
          <p className="text-sm">If that email has an account, a reset link is on its way.</p>
        ) : (
          <>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium">Email</label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <Button onClick={() => mutation.mutate()} disabled={mutation.isPending || !email}>
              {mutation.isPending ? "Sending…" : "Send reset link"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
