"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, ChevronDown, Copy, Heart, Info, LifeBuoy, Lightbulb, Lock, Moon, Phone, Plus, RotateCcw, SendHorizontal, Wind, X, Search } from "lucide-react";
import { LIMITS, MODES, type Mode } from "@/lib/config";
import { usePeriod, type Period } from "@/lib/timeOfDay";
import { HeroScene } from "@/components/HeroScene";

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

const TITLE: Record<Period, string> = {
  late: "What’s keeping you up?",
  dawn: "What’s on your mind this morning?",
  day: "What’s on your mind today?",
  evening: "What’s on your mind this evening?",
  night: "What’s on your mind tonight?",
};
const STARTERS = ["I can’t switch off", "Something happened today", "I just need to vent", "I’m stuck on a decision"];
const MODE_ICON = { listen: Heart, think: Moon, calm: Lightbulb } as const;
const SEEN_KEY = "quip-chat-intro-seen";

const seenStore = {
  subscribe: (cb: () => void) => {
    window.addEventListener("quip-intro", cb);
    return () => window.removeEventListener("quip-intro", cb);
  },
  get: () => {
    try {
      return localStorage.getItem(SEEN_KEY) === "1";
    } catch {
      return false;
    }
  },
};

/** Reveals a reply word by word. The full text is in the DOM from the start for screen readers. */
function Reveal({ text }: { text: string }) {
  let i = 0;
  return (
    <>
      {text.split(/(\s+)/).map((w, k) =>
        /^\s+$/.test(w) ? w : (
          <span key={k} className="reveal-word" style={{ animationDelay: `${i++ * 45}ms` }}>{w}</span>
        ),
      )}
    </>
  );
}

function QuipMark({ size = 32 }: { size?: number }) {
  return (
    <span className="grid flex-none place-items-center rounded-[10px] bg-[var(--quip-dusk-600)]" style={{ width: size, height: size }} aria-hidden>
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 64 64" fill="none"><path d="M20 53C18 53 17 52 17 50V26a15 15 0 0 1 30 0v24c0 2-1 3-3 3H20Z" stroke="#fff" strokeWidth="5" strokeLinejoin="round" /><circle cx="32" cy="42" r="4.5" fill="#FCD45C" /></svg>
    </span>
  );
}

function Allowance({ remaining, limit, member }: { remaining: number; limit: number; member: boolean }) {
  if (remaining <= 0)
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-lamp-subtle)] px-3 py-1.5 t-label-s text-[var(--text-lamp)]">
        <span className="flex gap-1" aria-hidden>{Array.from({ length: Math.min(limit, 2) }).map((_, i) => <span key={i} className="size-1.5 rounded-full bg-current opacity-30" />)}</span>
        {member ? "Today’s replies used" : "Free replies used"}
      </span>
    );
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-brand-subtle)] px-3 py-1.5 t-label-s text-[var(--text-brand)]">
      {limit <= 3 && <span className="flex gap-1" aria-hidden>{Array.from({ length: limit }).map((_, i) => <span key={i} className={`size-1.5 rounded-full bg-current ${i < remaining ? "" : "opacity-25"}`} />)}</span>}
      {member ? `${remaining} of ${limit} replies left today` : remaining === 1 ? "1 free reply left" : `${remaining} free replies left`}
    </span>
  );
}

export function Chat({ initial = [], initialMode = "listen", conversationId: cid = null, prefill, member, remaining: rem, limit }: Props) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [modeOpen, setModeOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>(initial);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState(rem);
  const [gate, setGate] = useState<null | "guest" | "member">(rem <= 0 ? (member ? "member" : "guest") : null);
  const [crisis, setCrisis] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(cid);
  const [initialCount, setInitialCount] = useState(initial.length);
  const [infoOpen, setInfoOpen] = useState(false);
  const introSeen = useSyncExternalStore(seenStore.subscribe, seenStore.get, () => true);
  const period = usePeriod();
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const sentPrefill = useRef(false);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy, gate]);

  const dismissIntro = () => {
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch {}
    window.dispatchEvent(new Event("quip-intro"));
  };

  const send = useCallback(
    async (raw: string, retryIndex?: number) => {
      const message = raw.trim();
      if (!message || busy || gate) return;
      setBusy(true);
      setText("");
      const turn = messages.filter((m) => m.role === "you").length;
      setMessages((prev) => (retryIndex !== undefined ? prev.map((m, i) => (i === retryIndex ? { ...m, failed: false } : m)) : [...prev, { role: "you", body: message }]));
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      const started = Date.now();
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ mode, message, turn, conversationId }),
          signal: ctrl.signal,
        });
        if (!res.ok) throw new Error(String(res.status));
        const data = await res.json();
        await new Promise((r) => setTimeout(r, Math.max(0, 1100 - (Date.now() - started))));
        if (ctrl.signal.aborted) return;
        if (data.conversationId) setConversationId(data.conversationId);
        if (data.kind === "gate") {
          setGate(data.member ? "member" : "guest");
          setRemaining(0);
          setText(message);
          setMessages((prev) => (retryIndex !== undefined ? prev : prev.slice(0, -1)));
        } else {
          if (data.kind === "support") setCrisis(true);
          setMessages((prev) => [...prev, { role: data.kind === "support" ? "support" : "quip", body: data.reply }]);
          if (typeof data.remaining === "number") setRemaining(data.remaining);
        }
      } catch (e) {
        if ((e as Error).name === "AbortError") {
          setMessages((prev) => prev.slice(0, -1));
          setText(message);
        } else {
          setMessages((prev) => {
            const idx = retryIndex ?? prev.length - 1;
            return prev.map((m, i) => (i === idx ? { ...m, failed: true } : m));
          });
        }
      } finally {
        abortRef.current = null;
        setBusy(false);
        inputRef.current?.focus();
      }
    },
    [busy, gate, messages, mode, conversationId],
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
    setCrisis(false);
    window.history.replaceState(null, "", "/talk");
    inputRef.current?.focus();
  };

  const empty = messages.length === 0 && !gate;
  const ModeIcon = MODE_ICON[mode];
  const modeLabel = MODES.find((m) => m.id === mode)!.label;
  const footer = gate
    ? "Your message is kept. Send it after you join, or copy it."
    : crisis
      ? "This didn’t use a reply. Quip can’t contact anyone for you and doesn’t monitor chats."
      : "AI listener · not a therapist · help is always one tap away";

  return (
    <div className="flex min-h-[calc(100dvh-73px)] flex-col">
      {crisis && (
        <div className="mx-auto w-full max-w-[760px] px-4 pt-4 md:px-8">
          <div className="flex flex-wrap items-center gap-3 rounded-[var(--quip-radius-lg)] bg-[var(--bg-support)] px-4 py-3 text-white">
            <LifeBuoy className="size-5 flex-none" aria-hidden />
            <div className="grid flex-1">
              <p className="t-label-m">You don&apos;t have to carry this alone.</p>
              <p className="t-caption opacity-90">Talk to a person now</p>
            </div>
            <Link href="/help" className="btn btn-s bg-white text-[var(--quip-haven-700)] hover:bg-white/90"><Phone /> Find a crisis line</Link>
          </div>
        </div>
      )}

      <div className="mx-auto flex w-full max-w-[760px] flex-1 flex-col px-4 md:px-8">
        <div className="flex items-start justify-between gap-3 py-5">
          <div className="grid gap-0.5">
            <h1 className="t-title-l">Talk privately</h1>
            <p className="flex items-center gap-1.5 t-caption muted"><Lock className="size-3.5" aria-hidden /> {member ? "Private · saved only to your space" : "Private · gone when you close this tab"}</p>
          </div>
          <div className="relative flex items-center gap-2">
            <Allowance remaining={remaining} limit={limit} member={member} />
            {messages.length > 0 && (
              <button type="button" onClick={reset} className="nav-circle" aria-label="New chat"><Plus /></button>
            )}
            <button type="button" onClick={() => setInfoOpen((v) => !v)} className="nav-circle" aria-expanded={infoOpen} aria-label="About this chat"><Info /></button>
            {infoOpen && (
              <div className="anim-in absolute right-0 top-12 z-20 grid w-72 gap-2 rounded-[var(--quip-radius-lg)] border border-line bg-[var(--bg-raised)] p-4 t-body-s shadow-[var(--shadow-lg)]">
                <p>Quip is an AI listener, not a person or a therapist.</p>
                <p className="muted">{member ? "Chats are saved only to your space, and you can delete them." : "Nothing is saved, and people never read this chat."}</p>
                <Link href="/help" className="t-label-m text-[var(--text-support)]">If you need a person, get help now</Link>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-end py-4" aria-live="polite" aria-busy={busy}>
          {empty ? (
            <div className="grid justify-items-center gap-6 py-8 text-center">
              <QuipMark size={56} />
              <h2 className="t-h1 text-balance">{TITLE[period ?? "night"]}</h2>
              {!introSeen && (
                <div className="grid w-full max-w-[460px] gap-3 rounded-[var(--quip-radius-xl)] border border-line bg-[var(--bg-surface)] p-5 text-left shadow-[var(--shadow-sm)]">
                  <p className="t-label-l">Before you start</p>
                  <ul className="grid gap-2 t-body-s muted">
                    <li className="flex gap-3"><Lightbulb className="size-4 flex-none text-[var(--text-brand)]" aria-hidden /> I&apos;m an AI listener, not a person or a therapist.</li>
                    <li className="flex gap-3"><Lock className="size-4 flex-none text-[var(--text-brand)]" aria-hidden /> {member ? "Chats save only to your space, and people never read them." : "Nothing is saved, and people never read this chat."}</li>
                    <li className="flex gap-3"><LifeBuoy className="size-4 flex-none text-[var(--text-brand)]" aria-hidden /> If you need a person, help is always one tap away.</li>
                  </ul>
                  <button type="button" onClick={dismissIntro} className="btn btn-primary btn-s w-fit">Got it</button>
                </div>
              )}
              <div className="flex max-w-[520px] flex-wrap justify-center gap-2">
                {STARTERS.map((s) => (
                  <button key={s} type="button" className="chip" onClick={() => send(s)}>{s}</button>
                ))}
              </div>
            </div>
          ) : (
            <ol className="flex flex-col gap-5">
              {messages.map((m, i) =>
                m.role === "you" ? (
                  <li key={i} className="flex flex-col items-end gap-1">
                    <p className={`bubble-you !max-w-[min(420px,85%)] ${m.failed ? "opacity-60" : ""}`}>{m.body}</p>
                    {m.failed ? (
                      <button className="inline-flex min-h-9 items-center gap-1 t-caption text-[var(--text-danger)]" onClick={() => send(m.body, i)}>
                        <RotateCcw className="size-4" /> Didn&apos;t send. Try again
                      </button>
                    ) : (
                      <span className="t-caption quiet">You</span>
                    )}
                  </li>
                ) : m.role === "support" ? (
                  <li key={i} className="anim-in grid gap-4 rounded-[var(--quip-radius-xl)] border border-[var(--border-support)] bg-[var(--bg-support-subtle)] p-5 md:p-6">
                    <h2 className="t-h3">I&apos;m really glad you told me.</h2>
                    <p className="t-body-m">{m.body}</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="grid gap-3 rounded-[var(--quip-radius-lg)] bg-[var(--bg-surface)] p-4">
                        <div className="flex gap-3"><Phone className="size-5 text-[var(--text-support)]" aria-hidden /><div><p className="t-label-l">Call a crisis line</p><p className="t-caption muted">Free, confidential, in your country</p></div></div>
                        <a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer" className="btn btn-support btn-s w-fit"><Search /> Find my line</a>
                      </div>
                      <div className="grid gap-3 rounded-[var(--quip-radius-lg)] bg-[var(--bg-surface)] p-4">
                        <div className="flex gap-3"><LifeBuoy className="size-5 text-[var(--text-support)]" aria-hidden /><div><p className="t-label-l">In danger right now?</p><p className="t-caption muted">Call your local emergency number</p></div></div>
                        <Link href="/help" className="btn btn-secondary btn-s w-fit">See all options</Link>
                      </div>
                    </div>
                    <Link href="/rituals/breathe" className="inline-flex w-fit items-center gap-2 t-label-m text-[var(--text-support)]"><Wind className="size-4" /> Breathe with me while you decide</Link>
                  </li>
                ) : (
                  <li key={i} className="anim-in flex items-start gap-3">
                    <QuipMark />
                    <div className="grid gap-1">
                      <span className="t-caption quiet">Quip &middot; AI listener</span>
                      <p className="bubble-ai">{i >= initialCount ? <Reveal text={m.body} /> : m.body}</p>
                    </div>
                  </li>
                ),
              )}
              {busy && (
                <li className="grid gap-2">
                  <div className="flex items-center gap-3" aria-label="Quip is thinking">
                    <QuipMark />
                    <span className="bubble-ai flex gap-1.5 !rounded-full !px-4 !py-3"><span className="dot" /><span className="dot" /><span className="dot" /></span>
                    <span className="t-caption quiet">Quip is thinking&hellip;</span>
                  </div>
                  <button type="button" onClick={() => abortRef.current?.abort()} className="ml-12 inline-flex w-fit items-center gap-1.5 t-label-s text-[var(--text-brand)]"><X className="size-4" /> Stop</button>
                </li>
              )}
              {gate === "guest" && (
                <li className="anim-in grid items-center gap-6 rounded-[var(--quip-radius-xl)] border border-[var(--border-brand)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-md)] sm:grid-cols-[160px_1fr]">
                  <div className="hidden sm:block"><HeroScene /></div>
                  <div className="grid gap-3">
                    <h2 className="t-h3">Let&apos;s keep talking. It&apos;s free.</h2>
                    <p className="t-body-s muted">Join with just an email for {LIMITS.memberRepliesPerDay} replies a day and the option to save chats. Quip never charges for talking.</p>
                    <div className="flex flex-wrap items-center gap-3">
                      <Link href="/join?next=/talk" className="btn btn-primary"><ArrowRight /> Join free</Link>
                      <Link href="/sign-in?next=/talk" className="t-label-m text-[var(--text-brand)] hover:underline">I have an account</Link>
                    </div>
                    <div className="flex flex-wrap gap-4 t-label-s">
                      <Link href="/rituals/breathe" className="inline-flex items-center gap-1.5 text-[var(--text-brand)]"><Wind className="size-4" /> Breathe with me</Link>
                      <Link href="/rituals/set-it-down" className="inline-flex items-center gap-1.5 text-[var(--text-brand)]"><Moon className="size-4" /> Set it down</Link>
                      <Link href="/help" className="inline-flex items-center gap-1.5 text-[var(--text-support)]"><LifeBuoy className="size-4" /> Talk to a person</Link>
                    </div>
                    <p className="t-caption quiet">For your privacy, guest chats don&apos;t move to a new account.</p>
                  </div>
                </li>
              )}
              {gate === "member" && (
                <li className="anim-in grid gap-3 rounded-[var(--quip-radius-xl)] border border-line bg-[var(--bg-surface)] p-6">
                  <h2 className="t-h3">That&apos;s today&apos;s replies</h2>
                  <p className="t-body-s muted">Your replies refresh tomorrow. The room and the rituals are always open.</p>
                  <div className="flex flex-wrap gap-2">
                    <Link href="/rooms" className="btn btn-secondary">Visit the room</Link>
                    <Link href="/rituals" className="btn btn-secondary">Try a ritual</Link>
                  </div>
                </li>
              )}
            </ol>
          )}
          <div ref={endRef} />
        </div>

        <form
          className="sticky bottom-0 grid gap-2 bg-[var(--bg-canvas)] pb-20 pt-2 md:pb-6"
          onSubmit={(e) => {
            e.preventDefault();
            void send(text);
          }}
        >
          <div className={`grid gap-3 rounded-[var(--quip-radius-xl)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-md)] focus-within:border-[var(--border-focus)] ${gate ? "opacity-70" : ""}`}>
            <label htmlFor="composer" className="sr-only">Message Quip</label>
            <textarea
              id="composer"
              ref={inputRef}
              rows={1}
              value={text}
              maxLength={LIMITS.messageMax}
              readOnly={!!gate}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  void send(text);
                }
              }}
              placeholder="Say whatever’s on your mind…"
              className="max-h-48 min-h-8 w-full resize-none bg-transparent t-body-l outline-none placeholder:text-ink-3 [field-sizing:content]"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="relative">
                <button type="button" onClick={() => setModeOpen((v) => !v)} aria-haspopup="listbox" aria-expanded={modeOpen} className="inline-flex min-h-9 items-center gap-2 rounded-full bg-[var(--bg-subtle)] px-3 t-label-s">
                  <ModeIcon className="size-4 text-[var(--text-brand)]" aria-hidden /> <span className="muted">Respond by:</span> <span className="text-[var(--text-brand)]">{modeLabel}</span> <ChevronDown className="size-4 quiet" aria-hidden />
                </button>
                {modeOpen && (
                  <ul role="listbox" aria-label="How Quip responds" className="anim-in absolute bottom-11 left-0 z-20 grid w-72 gap-1 rounded-[var(--quip-radius-lg)] border border-line bg-[var(--bg-raised)] p-2 shadow-[var(--shadow-lg)]">
                    {MODES.map((m) => {
                      const I = MODE_ICON[m.id];
                      return (
                        <li key={m.id}>
                          <button type="button" role="option" aria-selected={mode === m.id} onClick={() => { setMode(m.id); setModeOpen(false); }} className={`flex w-full gap-3 rounded-[var(--quip-radius-md)] p-3 text-left ${mode === m.id ? "bg-[var(--bg-brand-subtle)]" : "hover:bg-[var(--bg-subtle)]"}`}>
                            <I className="mt-0.5 size-4 flex-none text-[var(--text-brand)]" aria-hidden />
                            <span className="grid"><span className="t-label-m">{m.label}</span><span className="t-caption muted">{m.hint}</span></span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
              {gate ? (
                <button type="button" className="nav-circle" aria-label="Copy your message" onClick={() => navigator.clipboard?.writeText(text)}><Copy /></button>
              ) : (
                <button className="grid size-11 place-items-center rounded-full bg-[var(--bg-brand)] text-white transition-colors hover:bg-[var(--bg-brand-hover)] disabled:opacity-40" disabled={busy || !text.trim()} aria-label="Send">
                  <SendHorizontal className="size-5" />
                </button>
              )}
            </div>
          </div>
          <p className="text-center t-caption muted">{footer}</p>
        </form>
      </div>
    </div>
  );
}
