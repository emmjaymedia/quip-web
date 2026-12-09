"use client";

import { useActionState, useState } from "react";
import { Flag } from "lucide-react";
import { reportContent } from "@/app/actions/safety";
import { SubmitButton } from "@/components/SubmitButton";

const REASONS = [
  ["risk", "Someone may be at risk"],
  ["harassment", "Unkind or harassing"],
  ["personal_info", "Shares personal details"],
  ["spam", "Spam or selling"],
  ["other", "Something else"],
] as const;

export function ReportMenu({ type, id, compact }: { type: "thread" | "reply" | "lantern"; id: string; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(reportContent, null as null | { ok: boolean; message: string });

  if (state?.ok) return <p className="t-caption text-[var(--text-peer)]" role="status">{state.message}</p>;

  return (
    <div className="relative">
      <button type="button" className={`btn btn-s ${compact ? "!min-h-9 !px-3" : ""} text-ink-3 hover:bg-[var(--bg-subtle)] hover:text-ink`} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <Flag /> Report
      </button>
      {open && (
        <form action={action} className="anim-in absolute right-0 z-20 mt-2 grid w-72 gap-3 rounded-[var(--quip-radius-lg)] border border-line bg-[var(--bg-raised)] p-4 text-left text-[var(--text-primary)] shadow-[var(--shadow-lg)]">
          <input type="hidden" name="type" value={type} />
          <input type="hidden" name="id" value={id} />
          <fieldset className="grid gap-1">
            <legend className="t-label-m mb-1">What&apos;s wrong?</legend>
            {REASONS.map(([v, l], i) => (
              <label key={v} className="check !min-h-9 !pt-1 t-body-s">
                <input type="radio" name="reason" value={v} defaultChecked={i === 0} /> {l}
              </label>
            ))}
          </fieldset>
          <label className="field">
            <span className="sr-only">Anything else (optional)</span>
            <textarea name="note" maxLength={500} className="textarea !min-h-20" placeholder="Anything else (optional)" />
          </label>
          {state && !state.ok && <p className="t-caption text-[var(--text-danger)]">{state.message}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-ghost btn-s" onClick={() => setOpen(false)}>Cancel</button>
            <SubmitButton className="btn btn-primary btn-s" pending="Sending…">Send report</SubmitButton>
          </div>
        </form>
      )}
    </div>
  );
}
