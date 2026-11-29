"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { login, type LoginState } from "@/app/actions/auth";

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(login, null);
  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      <label className="field">
        Email
        <input name="email" type="email" required autoComplete="username" className="input" />
      </label>
      <label className="field">
        Password
        <input name="password" type="password" required autoComplete="current-password" className="input" />
      </label>
      {state?.error && (
        <p role="alert" className="text-sm text-[#9b1c1c]">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-dark min-h-12">
        {pending && <Loader2 className="size-4 animate-spin" />}
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
