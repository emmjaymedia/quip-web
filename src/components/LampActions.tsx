"use client";

import { useState } from "react";
import { Check, Lamp, MessageCircle, Share } from "lucide-react";

const AMOUNTS = ["3", "5", "10"] as const;

export function GiveCard({ url }: { url: string }) {
  const [amount, setAmount] = useState<string>("5");
  const href = url ? (amount === "other" ? url : `${url}${url.includes("?") ? "&" : "?"}amount=${amount}`) : "";
  return (
    <div className="card grid content-start gap-4 p-6">
      <div className="flex items-center gap-4">
        <span className="badge bg-[var(--bg-lamp-subtle)] text-[var(--text-lamp)]"><Lamp aria-hidden /></span>
        <h3 className="t-title-l">Keep the lamp lit</h3>
      </div>
      <p className="t-body-m muted">A one-off or monthly gift of any size. Every amount goes to running costs.</p>
      <div role="radiogroup" aria-label="Amount" className="flex flex-wrap gap-2">
        {[...AMOUNTS, "other"].map((a) => (
          <button
            key={a}
            type="button"
            role="radio"
            aria-checked={amount === a}
            onClick={() => setAmount(a)}
            className={`min-h-11 rounded-full border px-5 t-label-m transition-colors ${amount === a ? "border-[var(--quip-amber-300)] bg-[var(--bg-lamp-subtle)] text-ink" : "border-[var(--border-default)] bg-[var(--bg-surface)] text-ink hover:bg-[var(--bg-subtle)]"}`}
          >
            {a === "other" ? "Other" : `$${a}`}
          </button>
        ))}
      </div>
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className="btn btn-lamp w-fit"><Lamp /> {amount === "other" ? "Choose an amount" : `Give $${amount} once`}</a>
      ) : (
        <button className="btn btn-lamp w-fit" disabled aria-disabled><Lamp /> Contributions open soon</button>
      )}
    </div>
  );
}

export function ShareButtons({ variant = "card" }: { variant?: "card" | "hero" }) {
  const [copied, setCopied] = useState(false);
  const link = typeof window === "undefined" ? "https://quip-web.vercel.app" : window.location.origin;
  const text = "Quip: a quiet place to say what's heavy. Free, anonymous, no ads.";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Quip", text, url: link });
        return;
      } catch {
        return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${link}`)}`, "_blank", "noopener");
  };
  if (variant === "hero") {
    return (
      <button type="button" onClick={share} className="btn btn-lamp btn-l"><Share /> Share Quip with one person</button>
    );
  }
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={copy} className="btn btn-secondary btn-s" aria-live="polite">{copied ? <><Check /> Link copied</> : <><Share /> Copy link</>}</button>
      <button type="button" onClick={share} className="btn btn-secondary btn-s"><MessageCircle /> Send to a friend</button>
    </div>
  );
}
