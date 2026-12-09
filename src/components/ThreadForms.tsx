"use client";

import { useActionState, useState } from "react";
import { createReply, createThread, type FormState } from "@/app/actions/rooms";
import { LIMITS, TOPICS } from "@/lib/config";
import { SubmitButton } from "@/components/SubmitButton";

export function NewThreadForm() {
  const [state, action] = useActionState(createThread, null as FormState);
  const f = state?.fields ?? {};
  const [len, setLen] = useState(f.body?.length ?? 0);
  return (
    <form action={action} className="grid gap-6">
      <label className="field">
        <span>Topic</span>
        <select name="topic" className="select" defaultValue={f.topic ?? "everyday"}>
          {TOPICS.map((t) => (
            <option key={t.id} value={t.id}>{t.label}</option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Title</span>
        <input name="title" className="input" maxLength={LIMITS.threadTitleMax} required defaultValue={f.title} placeholder="In a few words" />
      </label>
      <label className="field">
        <span>What&apos;s going on?</span>
        <textarea name="body" className="textarea !min-h-52" maxLength={LIMITS.threadBodyMax} required defaultValue={f.body} onChange={(e) => setLen(e.target.value.length)} aria-describedby="body-help" />
        <span id="body-help" className="helper flex justify-between gap-4">
          <span>Leave out names, places and contact details.</span>
          <span>{len}/{LIMITS.threadBodyMax}</span>
        </span>
      </label>
      <fieldset className="grid gap-2">
        <legend className="t-label-m mb-1">Replies</legend>
        <label className="check t-body-s">
          <input type="radio" name="respond_by" value="anyone" defaultChecked={(f.respond_by ?? "anyone") === "anyone"} />
          <span>Members can reply with support</span>
        </label>
        <label className="check t-body-s">
          <input type="radio" name="respond_by" value="nobody" defaultChecked={f.respond_by === "nobody"} />
          <span>I just want to share. No replies.</span>
        </label>
      </fieldset>
      {state?.error && <p className="notice notice-warning t-body-s" role="alert">{state.error}</p>}
      <div className="flex flex-wrap gap-2">
        <SubmitButton pending="Posting…">Post under my alias</SubmitButton>
      </div>
    </form>
  );
}

export function ReplyForm({ threadId }: { threadId: string }) {
  const [state, action] = useActionState(createReply, null as FormState);
  return (
    <form action={action} className="grid gap-3" key={state === null ? "sent" : "editing"}>
      <input type="hidden" name="thread_id" value={threadId} />
      <label className="field">
        <span>Add a kind reply</span>
        <textarea name="body" className="textarea !min-h-28" maxLength={LIMITS.replyMax} required defaultValue={state?.fields?.body} placeholder="Share what helped you, or just let them know they're heard." />
      </label>
      {state?.error && <p className="t-body-s text-[var(--text-warning)]" role="alert">{state.error}</p>}
      <div><SubmitButton pending="Sending…">Send reply</SubmitButton></div>
    </form>
  );
}
