"use client";

import Link from "next/link";
import { useState } from "react";
import { MessageCircle, Sparkles, Wind } from "lucide-react";
import { LanternGlyph } from "@/components/Lantern";

const MAX = 280;
type Stage = "write" | "release" | "gone";

export function SetItDown() {
  const [text, setText] = useState("");
  const [stage, setStage] = useState<Stage>("write");

  const release = () => {
    if (!text.trim()) return;
    setStage("release");
    setTimeout(() => {
      setText("");
      setStage("gone");
    }, 1600);
  };

  return (
    <section className="night-page relative flex min-h-[calc(100dvh-73px)] items-center justify-center overflow-hidden px-5 py-16" style={{ background: "linear-gradient(180deg,#1b1840 0%,#13213f 100%)" }}>
      <div className="stars" aria-hidden />
      <div className="relative grid w-full max-w-[640px] justify-items-center gap-6 text-center">
        {stage !== "gone" ? (
          <>
            <p className="t-overline text-[var(--quip-ink-300)]">Set it down &middot; nothing is saved, sent or read</p>
            <h1 className="font-serif text-[clamp(2.25rem,4.5vw,3.25rem)] font-light leading-[1.1] tracking-[-0.02em] text-[var(--quip-paper-50)]">
              What would you like to <em className="accent-lamp">let go</em> of?
            </h1>
            <div className="grid w-full gap-2 rounded-[var(--quip-radius-xl)] border border-white/15 bg-white/[0.06] p-5 text-left" style={stage === "release" ? { animation: "q-rise var(--quip-duration-ritual) var(--quip-easing-drift) forwards" } : undefined}>
              <label htmlFor="thought" className="sr-only">The thought you want to let go of</label>
              <textarea
                id="thought"
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={MAX}
                readOnly={stage === "release"}
                autoFocus
                rows={3}
                placeholder="Whatever keeps circling…"
                className="w-full resize-none bg-transparent font-serif text-xl italic leading-snug text-[var(--quip-paper-50)] outline-none placeholder:text-[var(--quip-ink-400)] [font-variation-settings:'WONK'_1]"
              />
              <div className="flex justify-between t-caption text-[var(--quip-ink-400)]">
                <span>Stays on this device only</span>
                <span className="tabular-nums">{text.length} / {MAX}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <button className="btn btn-lamp btn-l" onClick={release} disabled={!text.trim() || stage === "release"}>
                <Sparkles /> Let it drift away
              </button>
              <Link href="/rituals" className="t-label-m text-[var(--quip-dusk-300)] hover:underline">Not now</Link>
            </div>
          </>
        ) : (
          <div className="anim-in grid justify-items-center gap-5" role="status">
            <LanternGlyph size={64} className="drift" />
            <h1 className="font-serif text-[clamp(2.25rem,4.5vw,3.25rem)] font-light leading-[1.1] tracking-[-0.02em] text-[var(--quip-paper-50)]">
              It&apos;s <em className="accent-lamp">gone</em> for now.
            </h1>
            <p className="t-body-l max-w-md text-[var(--quip-ink-300)]">Nothing was saved. If it comes back, you can set it down again, as many times as you need.</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/rituals/breathe" className="btn border-[var(--quip-ink-700)] bg-[var(--quip-night-850)] text-[var(--quip-paper-50)] hover:bg-[var(--quip-night-800)]"><Wind /> Breathe with me</Link>
              <Link href="/talk" className="btn border-[var(--quip-ink-700)] bg-[var(--quip-night-850)] text-[var(--quip-paper-50)] hover:bg-[var(--quip-night-800)]"><MessageCircle /> Talk privately</Link>
              <button type="button" onClick={() => setStage("write")} className="t-label-m text-[var(--quip-dusk-300)] hover:underline">Set down another</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
