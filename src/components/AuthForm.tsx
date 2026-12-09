"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { sendMagicLink } from "@/app/actions/auth";
import { SubmitButton } from "@/components/SubmitButton";

export function AuthForm({ intent, next }: { intent: "join" | "sign-in"; next: string }) {
  const [state, action] = useActionState(sendMagicLink, null as null | { error?: string });
  return (
    <form action={action} className="grid gap-5" noValidate>
      <input type="hidden" name="intent" value={intent} />
      <input type="hidden" name="next" value={next} />
      <label className="field">
        <span>Email</span>
        <input className="input" type="email" name="email" required autoComplete="email" inputMode="email" placeholder="sam@example.com" aria-describedby="email-help" aria-invalid={!!state?.error} />
        <span id="email-help" className="helper">We&apos;ll send a link and a code that expire in an hour.</span>
      </label>
      {intent === "join" && (
        <div className="grid gap-1">
          <label className="check t-body-s">
            <input type="checkbox" name="adult" /> <span>I&apos;m 18 or older</span>
          </label>
          <label className="check t-body-s">
            <input type="checkbox" name="rules" />
            <span>
              I agree to the <Link href="/rules" className="text-[var(--text-brand)] underline" target="_blank">community rules</Link> and <Link href="/privacy" className="text-[var(--text-brand)] underline" target="_blank">privacy notice</Link>
            </span>
          </label>
        </div>
      )}
      {state?.error && <p className="t-body-s text-[var(--text-danger)]" role="alert">{state.error}</p>}
      <SubmitButton className="btn btn-primary btn-l w-full" pending="Sending…">
        <ArrowRight /> {intent === "join" ? "Send my sign-in link" : "Send my sign-in link"}
      </SubmitButton>
      <p className="t-body-s muted">
        {intent === "join" ? (
          <>Already a member? <Link href={`/sign-in?next=${encodeURIComponent(next)}`} className="t-label-m text-[var(--text-brand)] hover:underline">Sign in</Link></>
        ) : (
          <>New here? <Link href={`/join?next=${encodeURIComponent(next)}`} className="t-label-m text-[var(--text-brand)] hover:underline">Join free</Link></>
        )}
      </p>
    </form>
  );
}
