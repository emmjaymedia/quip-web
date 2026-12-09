"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { lightLantern, type LanternState } from "@/app/actions/lanterns";
import { LIMITS } from "@/lib/config";
import { SubmitButton } from "@/components/SubmitButton";

export function LanternForm() {
  const [state, action] = useActionState(lightLantern, null as LanternState);
  const [len, setLen] = useState(0);

  if (state?.ok) {
    return state.held ? (
      <div className="anim-in grid gap-3 rounded-[var(--quip-radius-xl)] border border-[var(--quip-haven-700)] bg-[var(--quip-haven-900)] p-6" role="status">
        <p className="t-title-m text-[var(--quip-paper-50)]">Your lantern is with a moderator first</p>
        <p className="t-body-s text-[var(--text-on-night-muted)]">It sounds like tonight might be really hard. You don&apos;t have to wait for the sky to feel less alone.</p>
        <Link href="/help" className="btn btn-support w-fit">Find someone to talk to</Link>
      </div>
    ) : (
      <div className="anim-in glass grid gap-2 p-6" role="status">
        <p className="t-title-m text-[var(--quip-paper-50)]">Your lantern is drifting</p>
        <p className="t-body-s text-[var(--text-on-night-muted)]">It&apos;ll glow in the sky for the next 24 hours, then fade.</p>
      </div>
    );
  }

  return (
    <form action={action} className="glass grid gap-3 p-4 md:p-6">
      <label htmlFor="lantern" className="t-label-m text-[var(--quip-paper-50)]">Write one line to send into the sky</label>
      <textarea
        id="lantern"
        name="body"
        rows={2}
        maxLength={LIMITS.lanternMax}
        required
        defaultValue={state?.body}
        onChange={(e) => setLen(e.target.value.length)}
        placeholder="Something to let go of, or something kind for whoever reads it"
        className="textarea !min-h-20 !border-[var(--border-glass)] !bg-[rgb(255_255_255/0.06)] font-serif text-lg !text-[var(--quip-paper-50)] placeholder:!text-[var(--quip-ink-400)]"
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="t-caption text-[var(--text-on-night-muted)]">{len}/{LIMITS.lanternMax} · one lantern a day</span>
        <SubmitButton className="btn btn-lamp" pending="Lighting…">Light it</SubmitButton>
      </div>
      {state?.error && <p className="t-body-s text-[var(--quip-amber-300)]" role="alert">{state.error}</p>}
    </form>
  );
}
