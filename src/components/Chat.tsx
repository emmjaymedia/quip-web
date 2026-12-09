"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, LifeBuoy, RotateCcw, Wind, Lock, Plus } from "lucide-react";
import { LIMITS, MODES, type Mode } from "@/lib/config";
import { GREETING, usePeriod } from "@/lib/timeOfDay";
import { Mark } from "@/components/Logo";

export type Msg = { role: "you" | "quip" | "support"; body: string; failed?: boolean };

type Props = {
  initial?: Msg[];
  initialMode?: Mode;
  conversationId?: string | null;
  prefill?: string;
  member: boolean;
  remaining: number;
  limit: number;
};

const MODE_LINE: Record<Mode, string> = {
  listen: "Tell me what's on your mind and I'll just listen.",
  think: "Tell me what's going on and we'll think it through together.",
  calm: "Let's slow things down. What's happening right now?",
};

/** Reveals a reply word by word, like someone speaking gently. Full text is in the DOM from the start. */
function Reveal({ text }: { text: string }) {
  const words = text.split(/(\s+)/);
  let i = 0;
  return (
    <>
      {words.map((w, k) =>
        /^\s+$/.test(w) ? w : (
          <span key={k} className="reveal-word" style={{ animationDelay: `${i++ * 45}ms` }}>{w}</span>
        ),
      )}
    </>
  );
}

export function Chat({ initial = [], initialMode = "listen", conversationId: cid = null, prefill, member, remaining: rem, limit }: Props) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [messages, setMessages] = useState<Msg[]>(initial);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState(rem);
  const [gate, setGate] = useState<null | "guest" | "member">(rem <= 0 ? (member ? "member" : "guest") : null);
  const [conversationId, setConversationId] = useState<string | null>(cid);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const sentPrefill = useRef(false);
  const [initialCount, setInitialCount] = useState(initial.length);
  const period = usePeriod();

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy, gate]);

  const send = useCallback(
    async (raw: string, retryIndex?: number) => {
      const message = raw.trim();
      if (!message || busy) return;
      setBusy(true);
      setText("");
      const turn = messages.filter((m) => m.role === "you").length;
      setMessages((prev) => (retryIndex !== undefined ? prev.map((m, i) => (i === retryIndex ? { ...m, failed: false } : m)) : [...prev, { role: "you", body: message }]));
      const started = Date.now();
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ mode, message, turn, conversationId }),
        });
        if (!res.ok) throw new Error(String(res.status));
        const data = await res.json();
        // A short pause reads as attention, not lag.
        const wait = Math.max(0, 900 - (Date.now() - started));
        await new Promise((r) => setTimeout(r, wait));
        if (data.conversationId) setConversationId(data.conversationId);
        if (data.kind === "gate") {
          setGate(data.member ? "member" : "guest");
          setRemaining(0);
        } else {
          setMessages((prev) => [...prev, { role: data.kind === "support" ? "support" : "quip", body: data.reply }]);
          if (typeof data.remaining === "number") {
            setRemaining(data.remaining);
          }
        }
      } catch {
        setMessages((prev) => {
          const idx = retryIndex ?? prev.length - 1;
          return prev.map((m, i) => (i === idx ? { ...m, failed: true } : m));
        });
      } finally {
        setBusy(false);
        inputRef.current?.focus();
      }
    },
    [busy, messages, mode, conversationId],
  );

  useEffect(() => {
    if (prefill && !sentPrefill.current && messages.length === 0 && !gate) {
      sentPrefill.current = true;
      void send(prefill);
    }
  }, [prefill, send, messages.length, gate]);

  const reset = () => {
    setMessages([]);
    setInitialCount(0);
    setConversationId(null);
    window.history.replaceState(null, "", "/talk");
    inputRef.current?.focus();
  };

  const canType = !gate && !busy;

  return (
    <div className="mx-auto flex h-[calc(100dvh-4rem)] w-full max-w-[760px] flex-col px-4 md:px-8">
      {/* Mode bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-4">
        <div role="radiogroup" aria-label="How should Quip respond?" className="flex flex-wrap gap-2">
          {MODES.map((m) => (
            <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} className="chip" title={m.hint} onClick={() => setMode(m.id)}>
              {m.label}
            </button>
          ))}
        </div>
        {messages.length > 0 && (
          <button type="button" className="btn btn-ghost btn-s" onClick={reset}>
            <Plus /> New chat
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-6" aria-live="polite" aria-busy={busy}>
        <ol className="flex flex-col gap-4">
          <li className="flex items-start gap-3">
            <Mark />
            <p className="bubble-ai max-w-[80%]">{period ? GREETING[period].quip : "Hi, I'm Quip."} {MODE_LINE[mode]}</p>
          </li>
          {messages.map((m, i) =>
            m.role === "you" ? (
              <li key={i} className="flex flex-col items-end gap-1">
                <p className={`bubble-you ${m.failed ? "opacity-60" : ""}`}>{m.body}</p>
                {m.failed && (
                  <button className="inline-flex min-h-9 items-center gap-1 t-caption text-[var(--text-danger)]" onClick={() => send(m.body, i)}>
                    <RotateCcw className="size-4" /> Didn&apos;t send. Try again
                  </button>
                )}
              </li>
            ) : m.role === "support" ? (
              <li key={i} className="anim-in grid gap-4 rounded-[var(--quip-radius-xl)] border border-[var(--border-support)] bg-[var(--bg-support-subtle)] p-5">
                <div className="flex items-center gap-3">
                  <span className="badge bg-[var(--bg-support)] text-white"><LifeBuoy aria-hidden /></span>
                  <p className="t-title-m">You deserve support right now</p>
                </div>
                <p className="t-body-m">{m.body}</p>
                <div className="flex flex-wrap gap-2">
                  <Link href="/help" className="btn btn-support">Find a crisis line</Link>
                  <Link href="/rituals/breathe" className="btn btn-secondary"><Wind /> Breathe with me</Link>
                </div>
              </li>
            ) : (
              <li key={i} className="anim-in flex items-start gap-3">
                <Mark />
                <p className="bubble-ai max-w-[80%]">{i >= initialCount ? <Reveal text={m.body} /> : m.body}</p>
              </li>
            ),
          )}
          {busy && (
            <li className="flex items-center gap-3" aria-label="Quip is thinking">
              <Mark />
              <span className="bubble-ai flex gap-1.5 !py-4"><span className="dot" /><span className="dot" /><span className="dot" /></span>
            </li>
          )}
          {gate === "guest" && (
            <li className="anim-in grid gap-4 rounded-[var(--quip-radius-xl)] border border-[var(--border-brand)] bg-[var(--bg-brand-subtle)] p-6">
              <p className="t-title-l">Want to keep talking?</p>
              <p className="t-body-s muted">
                Join free to get {LIMITS.memberRepliesPerDay} replies a day and save your chats privately. No real name needed, never a paywall.
              </p>
              <div className="flex flex-wrap gap-2">
                <Link href="/join?next=/talk" className="btn btn-primary">Join free</Link>
                <Link href="/sign-in?next=/talk" className="btn btn-secondary">I have an account</Link>
              </div>
              <p className="t-caption quiet">Or try a <Link href="/rituals" className="underline">ritual</Link> while you decide.</p>
            </li>
          )}
          {gate === "member" && (
            <li className="anim-in grid gap-3 rounded-[var(--quip-radius-xl)] border border-line bg-[var(--bg-surface)] p-6">
              <p className="t-title-l">That&apos;s today&apos;s replies</p>
              <p className="t-body-s muted">Your replies refresh tomorrow. The rooms and rituals are always open.</p>
              <div className="flex flex-wrap gap-2">
                <Link href="/rooms" className="btn btn-secondary">Visit the rooms</Link>
                <Link href="/rituals" className="btn btn-secondary">Try a ritual</Link>
              </div>
            </li>
          )}
        </ol>
        <div ref={endRef} />
      </div>

      {/* Composer */}
      <form
        className="sticky bottom-0 grid gap-2 bg-[var(--bg-canvas)] pb-20 pt-2 md:pb-6"
        onSubmit={(e) => {
          e.preventDefault();
          void send(text);
        }}
      >
        <div className="flex items-end gap-2 rounded-[var(--quip-radius-xl)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-2 pl-4 shadow-[var(--shadow-sm)] focus-within:border-[var(--border-focus)]">
          <label htmlFor="composer" className="sr-only">Message Quip</label>
          <textarea
            id="composer"
            ref={inputRef}
            rows={1}
            value={text}
            maxLength={LIMITS.messageMax}
            disabled={!!gate}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void send(text);
              }
            }}
            placeholder={gate ? "Replies are paused for now" : "Type what's on your mind…"}
            className="max-h-40 min-h-11 flex-1 resize-none bg-transparent py-2.5 t-body-m outline-none placeholder:text-ink-3 [field-sizing:content]"
          />
          <button className="btn btn-primary !min-h-11 !px-3" disabled={!canType || !text.trim()} aria-label="Send">
            <ArrowUp />
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 px-2 t-caption quiet">
          <span className="inline-flex items-center gap-1">
            <Lock className="size-3.5" aria-hidden />
            {member ? "Saved privately to your space." : "Not saved. Gone when you close this tab."}
          </span>
          <span aria-live="polite">
            {remaining} of {limit} replies left today
          </span>
        </div>
      </form>
    </div>
  );
}
