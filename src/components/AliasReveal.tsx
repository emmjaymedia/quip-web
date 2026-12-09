"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { redrawAlias } from "@/app/actions/welcome";
import { Mark } from "@/components/Logo";

export function AliasReveal({ initialAlias, next, canRedraw }: { initialAlias: string; next: string; canRedraw: boolean }) {
  const [alias, setAlias] = useState(initialAlias);
  const [flipped, setFlipped] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    const t = setTimeout(() => setFlipped(true), 700);
    return () => clearTimeout(t);
  }, []);

  const redraw = () =>
    start(async () => {
      setFlipped(false);
      const res = await redrawAlias();
      await new Promise((r) => setTimeout(r, 650));
      if (res.alias) setAlias(res.alias);
      setError(res.error ?? null);
      setFlipped(true);
    });

  return (
    <div className="grid justify-items-center gap-8 text-center">
      <div className={`flip h-60 w-full max-w-sm ${flipped ? "is-flipped" : ""}`}>
        <div className="flip-inner h-full w-full">
          <div className="flip-face grid place-items-center rounded-[var(--quip-radius-2xl)] shadow-[var(--shadow-lg)]" style={{ background: "var(--gradient-night)" }}>
            <div className="grid justify-items-center gap-4">
              <Mark size={56} />
              <p className="t-label-m text-[var(--text-on-night-muted)]">Your name here is…</p>
            </div>
          </div>
          <div className="flip-face flip-back grid place-items-center rounded-[var(--quip-radius-2xl)] border border-[var(--border-brand)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-lg)]">
            <div className="grid gap-3">
              <p className="t-label-m quiet">Your name here is</p>
              <p className="t-display-m text-balance" aria-live="polite">{alias}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid max-w-md gap-3 transition-opacity duration-700" style={{ opacity: flipped ? 1 : 0 }}>
        <h1 className="t-h2 text-balance">This is you here. <em className="accent">Only you know it&apos;s you.</em></h1>
        <p className="t-body-m muted">Everyone in the rooms and the lantern sky sees this alias, never your email.</p>
        {error && <p className="t-body-s text-[var(--text-warning)]" role="alert">{error}</p>}
      </div>

      <div className="flex flex-wrap justify-center gap-2 transition-opacity duration-700" style={{ opacity: flipped ? 1 : 0 }}>
        <Link href={next} className="btn btn-primary btn-l">Step inside</Link>
        {canRedraw && (
          <button type="button" className="btn btn-ghost btn-l" onClick={redraw} disabled={pending}>
            <RefreshCw className={pending ? "animate-spin" : ""} /> Draw another
          </button>
        )}
      </div>
    </div>
  );
}
