"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Lamp, Sparkles } from "lucide-react";
import { lightLantern, type LanternState } from "@/app/actions/lanterns";
import { LIMITS } from "@/lib/config";
import { SubmitButton } from "@/components/SubmitButton";

export function LanternForm() {
  const [state, action] = useActionState(lightLantern, null as LanternState);
  const [len, setLen] = useState(0);

  if (state?.ok) {
    return state.held ? (
      <div className="anim-in mx-auto grid w-full max-w-[720px] gap-3 rounded-[var(--quip-radius-xl)] border border-[var(--quip-haven-700)] bg-[var(--quip-haven-900)] p-6 text-left" role="status">
        <p className="t-title-m text-[var(--quip-paper-50)]">Your lantern is with a person first</p>
        <p className="t-body-s text-[var(--text-on-night-muted)]">It sounds like tonight might be really hard. You don&apos;t have to wait for the sky to feel less alone.</p>
        <Link href="/help" className="btn btn-support btn-s w-fit">Reach someone now</Link>
      </div>
    ) : (
      <div className="anim-in mx-auto grid w-full max-w-[720px] justify-items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-6 py-4 text-center" role="status">
        <p className="t-label-l text-[var(--quip-paper-50)]">Your lantern is lit. It rises once it&apos;s been checked, then glows for 24 hours.</p>
      </div>
    );
  }

  return (
    <form action={action} className="mx-auto grid w-full max-w-[720px] gap-2">
      <div className="flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.06] p-2 pl-5 focus-within:border-[var(--quip-lamp-400)]">
        <Lamp className="size-5 flex-none text-[var(--quip-lamp-400)]" aria-hidden />
        <label htmlFor="lantern" className="sr-only">One line for your lantern</label>
        <input
          id="lantern"
          name="body"
          maxLength={LIMITS.lanternMax}
          required
          autoComplete="off"
          defaultValue={state?.body}
          onChange={(e) => setLen(e.target.value.length)}
          placeholder="One line, no names or places…"
          className="min-w-0 flex-1 bg-transparent py-2 t-body-m text-[var(--quip-paper-50)] outline-none placeholder:text-[var(--quip-ink-400)]"
        />
        <span className="t-caption tabular-nums text-[var(--quip-ink-400)]">{len} / {LIMITS.lanternMax}</span>
        <SubmitButton className="btn btn-lamp btn-s" pending="Lighting…"><Sparkles /> Light it</SubmitButton>
      </div>
      {state?.error && <p className="text-center t-body-s text-[var(--quip-amber-300)]" role="alert">{state.error}</p>}
    </form>
  );
}
