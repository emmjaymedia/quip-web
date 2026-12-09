"use client";

import { useActionState, useState } from "react";
import { deleteAccount, submitAppeal, type AppealState } from "@/app/actions/me";
import { SubmitButton } from "@/components/SubmitButton";

export function AppealForm({ actionId }: { actionId?: string }) {
  const [state, action] = useActionState(submitAppeal, null as AppealState);
  if (state?.ok) return <p className="notice notice-success t-body-s" role="status">Thanks. A different moderator will review this, usually within 72 hours.</p>;
  return (
    <form action={action} className="grid gap-3">
      {actionId && <input type="hidden" name="action_id" value={actionId} />}
      <label className="field">
        <span>Tell us what happened</span>
        <textarea name="message" className="textarea !min-h-28" maxLength={1000} required placeholder="What do you think we got wrong?" />
      </label>
      {state?.error && <p className="t-body-s text-[var(--text-danger)]" role="alert">{state.error}</p>}
      <div><SubmitButton className="btn btn-secondary" pending="Sending…">Send appeal</SubmitButton></div>
    </form>
  );
}

export function DeleteAccountForm() {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(deleteAccount, null as null | { error?: string });
  if (!open) return <button className="btn btn-danger btn-s w-fit" onClick={() => setOpen(true)}>Delete account</button>;
  return (
    <form action={action} className="grid gap-3 rounded-[var(--quip-radius-lg)] border border-[var(--border-danger)] bg-[var(--bg-danger-subtle)] p-5">
      <p className="t-body-s">
        This permanently deletes your account, saved chats and lanterns. Your room posts stay, signed &ldquo;A former member&rdquo;, so conversations still make sense. Delete posts first if you&apos;d like them gone. This can&apos;t be undone.
      </p>
      <label className="field">
        <span>Type DELETE to confirm</span>
        <input name="confirm" className="input" autoComplete="off" required />
      </label>
      {state?.error && <p className="t-body-s text-[var(--text-danger)]" role="alert">{state.error}</p>}
      <div className="flex flex-wrap gap-2">
        <SubmitButton className="btn btn-danger" pending="Deleting…">Delete permanently</SubmitButton>
        <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Keep my account</button>
      </div>
    </form>
  );
}
