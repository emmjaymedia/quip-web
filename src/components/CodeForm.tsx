"use client";

import { useActionState } from "react";
import { verifyCode } from "@/app/actions/auth";
import { SubmitButton } from "@/components/SubmitButton";

export function CodeForm({ email, next }: { email: string; next: string }) {
  const [state, action] = useActionState(verifyCode, null as null | { error?: string });
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="next" value={next} />
      <label className="field">
        <span>Code from the email</span>
        <input
          name="code"
          className="input text-center font-serif text-2xl tracking-[0.4em]"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={10}
          placeholder="••••••"
          required
          aria-invalid={!!state?.error}
        />
      </label>
      {state?.error && <p className="t-body-s text-[var(--text-danger)]" role="alert">{state.error}</p>}
      <SubmitButton className="btn btn-primary" pending="Checking…">Sign me in</SubmitButton>
    </form>
  );
}
