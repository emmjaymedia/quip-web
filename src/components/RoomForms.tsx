"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowRight, Eye, EyeOff, Heart, Lightbulb, MessageCircle, Pencil, ShieldCheck, Trash2, Users, Lock } from "lucide-react";
import { createReply, createThread, type FormState } from "@/app/actions/rooms";
import { LIMITS, WANTS, type WantId } from "@/lib/config";
import { findPii, piiLabel } from "@/lib/screening";
import { SubmitButton } from "@/components/SubmitButton";

const WANT_ICONS = { listening: Heart, perspectives: Users, ideas: Lightbulb } as const;
const DRAFT_KEY = "quip-draft-post";

// Patterns used to highlight and remove details that could identify someone.
const SCRUB = [/[\w.+-]+@[\w-]+\.[\w.-]+/g, /(?:\+?\d[\s().-]?){8,}\d/g, /\b(?:https?:\/\/|www\.)\S+/gi, /(^|\s)@[a-z0-9_.]{3,}/gi, /\b\d{1,5}\s+\w+(\s\w+)?\s+(street|st|road|rd|avenue|ave|lane|ln|close|drive|dr)\b/gi];
const scrub = (t: string) => SCRUB.reduce((s, r) => s.replace(r, (m: string) => (/^\s/.test(m) ? " " : "") + "[removed]"), t);

function readDraft(): { wants: WantId; title: string; body: string } | null {
  try {
    return JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
  } catch {
    return null;
  }
}

export function WritePost() {
  const [state, action] = useActionState(createThread, null as FormState);
  const [wants, setWants] = useState<WantId>((state?.fields?.wants as WantId) || "perspectives");
  const [title, setTitle] = useState(state?.fields?.title ?? "");
  const [body, setBody] = useState(state?.fields?.body ?? "");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const d = readDraft();
    if (d && !state) {
      // Restore a saved draft once, after mount (localStorage is browser-only).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setWants(d.wants); setTitle(d.title); setBody(d.body);
    }
  }, [state]);

  const pii = useMemo(() => findPii(`${title}\n${body}`), [title, body]);
  const w = WANTS.find((x) => x.id === wants)!;

  const saveDraft = () => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ wants, title, body }));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {}
  };

  return (
    <form action={(fd) => { try { localStorage.removeItem(DRAFT_KEY); } catch {} return action(fd); }} className="grid gap-10 lg:grid-cols-[1fr_400px]">
      <div className="grid content-start gap-6">
        <fieldset className="grid gap-3">
          <legend className="t-title-m mb-3">1. What kind of response would help?</legend>
          <div role="radiogroup" className="grid gap-3 sm:grid-cols-3">
            {WANTS.map((x) => {
              const Icon = WANT_ICONS[x.id];
              const on = wants === x.id;
              return (
                <label key={x.id} className={`grid cursor-pointer gap-1 rounded-[var(--quip-radius-lg)] border p-4 transition-colors ${on ? "border-[var(--border-focus)] bg-[var(--bg-brand-subtle)] shadow-[0_0_0_1px_var(--border-focus)]" : "border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"}`}>
                  <input type="radio" name="wants" value={x.id} checked={on} onChange={() => setWants(x.id)} className="sr-only" />
                  <span className={`flex items-center gap-2 t-label-l ${on ? "text-[var(--text-brand)]" : ""}`}><Icon className="size-5" aria-hidden /> {x.label}</span>
                  <span className="t-body-s muted">{x.hint}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="grid gap-5">
          <legend className="t-title-m mb-3">2. Tell the room</legend>
          <label className="field">
            <span>Title</span>
            <input name="title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={LIMITS.threadTitleMax} required placeholder="In a few words" />
            <span className="helper">{title.length} / {LIMITS.threadTitleMax}</span>
          </label>
          <label className="field">
            <span>What&apos;s on your mind?</span>
            <textarea name="body" className={`textarea !min-h-44 ${pii.length ? "!border-[var(--border-warning)]" : ""}`} value={body} onChange={(e) => setBody(e.target.value)} maxLength={LIMITS.threadBodyMax} required />
            <span className="helper text-right">{body.length} / {LIMITS.threadBodyMax.toLocaleString()}</span>
          </label>
        </fieldset>

        {pii.length > 0 && (
          <div className="notice notice-warning" role="status">
            <AlertTriangle aria-hidden />
            <div className="grid gap-1">
              <p className="t-label-l">{pii.length === 1 ? "1 detail could identify you" : `${pii.length} details could identify you`}</p>
              <p className="t-body-s muted">
                It looks like {pii.map((p) => piiLabel[p]).join(" and ")}. Other members don&apos;t need it to help, and it could make you recognisable. Please remove it.
              </p>
            </div>
          </div>
        )}
        {state?.error && <p className="notice notice-danger t-body-s" role="alert">{state.error}</p>}

        <div className="flex flex-wrap items-center gap-3">
          <SubmitButton className="btn btn-primary btn-l" pending="Posting…" disabled={pii.length > 0}><ArrowRight /> Post to the room</SubmitButton>
          {pii.length > 0 && (
            <button type="button" className="btn btn-secondary btn-l" onClick={() => { setTitle(scrub(title)); setBody(scrub(body)); }}>Remove highlighted details</button>
          )}
          <button type="button" className="btn btn-ghost" onClick={saveDraft} aria-live="polite">{saved ? "Draft saved" : "Save draft"}</button>
        </div>
      </div>

      <aside className="grid content-start gap-4">
        <p className="flex items-center gap-2 t-label-m text-[var(--text-brand)]"><Eye className="size-4" aria-hidden /> Exactly what other members will see</p>
        <div className="card grid gap-3 p-6" aria-label="Preview">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-[var(--bg-peer-subtle)] t-label-s text-[var(--text-peer)]">?</span>
              <div className="grid"><span className="t-label-m">Your thread alias</span><span className="t-caption quiet">Posted just now</span></div>
            </div>
            <span className={`tag ${w.tone} !px-2.5 !py-0.5 !text-xs`}>{w.tag}</span>
          </div>
          <p className="t-title-l break-words">{title || <span className="quiet">Your title</span>}</p>
          <p className="t-body-s muted line-clamp-4 break-words">{body ? scrub(body) : "What you write appears here."}</p>
          <div className="flex gap-5 t-label-s muted">
            <span className="inline-flex items-center gap-2"><MessageCircle className="size-4" /> 0 replies</span>
            <span className="inline-flex items-center gap-2"><Heart className="size-4" /> Send support</span>
          </div>
        </div>
        <ul className="card grid gap-3 p-5 t-body-s muted">
          <li className="flex gap-3"><Lock className="size-4 flex-none" aria-hidden /> Visible to signed-in members only, never search engines.</li>
          <li className="flex gap-3"><ShieldCheck className="size-4 flex-none" aria-hidden /> Anyone can report a post, and moderators review every report.</li>
          <li className="flex gap-3"><EyeOff className="size-4 flex-none" aria-hidden /> Shown with a random alias made just for this thread.</li>
          <li className="flex gap-3"><Trash2 className="size-4 flex-none" aria-hidden /> You can delete it any time from My space.</li>
        </ul>
      </aside>
    </form>
  );
}

export function ReplyBox({ threadId, alias }: { threadId: string; alias: string | null }) {
  const [state, action] = useActionState(createReply, null as FormState);
  const [body, setBody] = useState("");
  const [preview, setPreview] = useState(false);
  const pii = findPii(body);

  useEffect(() => {
    if (state?.ok) {
      // Clear after a successful send.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBody(""); setPreview(false);
    }
  }, [state]);

  return (
    <form action={action} className="card grid gap-3 p-5">
      <input type="hidden" name="thread_id" value={threadId} />
      <input type="hidden" name="body" value={body} />
      <p className="flex items-center gap-2 t-body-s muted">
        <span className="grid size-6 place-items-center rounded-full bg-[var(--bg-brand-subtle)] t-label-s text-[var(--text-brand)]">{(alias?.split(" ").pop() ?? "?").slice(0, 1)}</span>
        {alias ? <>You&apos;re <strong className="text-ink">{alias}</strong> in this thread. A new name is made for every thread.</> : <>You&apos;ll get a name just for this thread. A new name is made for every thread.</>}
      </p>
      {preview ? (
        <div className="grid gap-2 rounded-[var(--quip-radius-lg)] bg-[var(--bg-subtle)] p-4">
          <span className="t-label-m">{alias ?? "Your thread alias"} <span className="t-caption quiet font-medium">· now</span></span>
          <p className="t-body-m whitespace-pre-wrap break-words">{body}</p>
        </div>
      ) : (
        <>
          <label htmlFor="reply" className="sr-only">Your reply</label>
          <textarea id="reply" className="min-h-20 w-full resize-y bg-transparent t-body-m outline-none placeholder:text-ink-3" value={body} onChange={(e) => setBody(e.target.value)} maxLength={LIMITS.replyMax} placeholder="Share what's helped you, or let them know they're not alone…" />
        </>
      )}
      {pii.length > 0 && <p className="t-body-s text-[var(--text-warning)]">Please take out {pii.map((p) => piiLabel[p]).join(" and ")} to stay anonymous.</p>}
      {state?.error && <p className="t-body-s text-[var(--text-warning)]" role="alert">{state.error}</p>}
      {state?.ok && !state.error && <p className="t-body-s text-[var(--text-peer)]" role="status">Reply posted.</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="t-caption quiet">{preview ? "This is exactly what others will see." : "You'll see exactly what others see before it's posted."}</span>
        {preview ? (
          <div className="flex gap-2">
            <button type="button" className="btn btn-ghost btn-s" onClick={() => setPreview(false)}><Pencil /> Edit</button>
            <SubmitButton className="btn btn-primary btn-s" pending="Posting…">Post reply</SubmitButton>
          </div>
        ) : (
          <button type="button" className="btn btn-primary btn-s" disabled={body.trim().length < 2 || pii.length > 0} onClick={() => setPreview(true)}>Preview reply</button>
        )}
      </div>
    </form>
  );
}
