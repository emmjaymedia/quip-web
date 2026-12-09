"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

const PHASES = [
  { label: "Breathe in…", scale: 1 },
  { label: "Hold…", scale: 1 },
  { label: "Breathe out…", scale: 0.62 },
  { label: "Hold…", scale: 0.62 },
] as const;
const PHASE_MS = 4000;
const ROUNDS = 4;

/** A soft sine chime, made in the browser. Only plays when the person turns it on. */
function chime(ctx: AudioContext, freq: number) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, ctx.currentTime);
  g.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.6);
  o.connect(g).connect(ctx.destination);
  o.start();
  o.stop(ctx.currentTime + 1.7);
}

export function Breathe() {
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(0);
  const [sound, setSound] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const done = step >= ROUNDS * PHASES.length;
  const running = playing && !done;
  const phase = PHASES[step % PHASES.length];

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setStep((s) => s + 1), PHASE_MS);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (!running || !sound || !audio.current) return;
    chime(audio.current, step % 4 === 0 ? 528 : step % 4 === 2 ? 396 : 440);
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(30);
  }, [step, running, sound]);

  const toggleSound = () => {
    if (!audio.current) {
      try {
        audio.current = new AudioContext();
      } catch {
        return;
      }
    }
    setSound((v) => !v);
  };

  const begin = () => {
    if (done) setStep(0);
    setPlaying(true);
  };

  const scale = !running && step === 0 ? 0.62 : phase.scale;
  const round = Math.min(ROUNDS, Math.floor(step / PHASES.length) + 1);

  return (
    <section className="night-page relative flex min-h-[calc(100dvh-73px)] flex-col items-center justify-center overflow-hidden px-5 py-16 text-center" style={{ background: "linear-gradient(180deg,#1b1840 0%,#13213f 100%)" }}>
      <div className="stars" aria-hidden />
      <p className="relative t-overline text-[var(--quip-ink-300)]">Breathe with me{running || step > 0 ? ` · round ${round} of ${ROUNDS}` : ""}</p>

      <div className="relative my-10 grid size-72 place-items-center md:size-80">
        <div className="absolute inset-0 rounded-full bg-[var(--quip-dusk-600)]/15" aria-hidden />
        <div
          className="absolute inset-[10%] grid place-items-center rounded-full shadow-[0_0_80px_rgb(163_152_232/0.35)]"
          style={{
            background: "radial-gradient(circle at 35% 30%, #e2def9 0%, #c6bef2 40%, #8072db 100%)",
            transform: `scale(${scale})`,
            transition: `transform ${PHASE_MS}ms var(--quip-easing-drift)`,
          }}
          aria-hidden
        />
        <p className="relative t-title-l text-[var(--quip-ink-900)]" aria-live="polite">
          {done ? "Well done." : running ? phase.label : step > 0 ? "Paused" : "Ready?"}
        </p>
      </div>

      <p className="relative t-body-l text-[var(--quip-ink-300)]">
        {done ? "Notice how you feel. You can go again any time." : "Follow the light. In for four, hold for four, out for four."}
      </p>

      <div className="relative mt-8 flex flex-wrap items-center justify-center gap-4">
        {running ? (
          <button className="btn border-[var(--quip-ink-700)] bg-[var(--quip-night-850)] text-[var(--quip-paper-50)] hover:bg-[var(--quip-night-800)]" onClick={() => setPlaying(false)}><Pause /> Pause</button>
        ) : done ? (
          <button className="btn btn-lamp" onClick={begin}><RotateCcw /> Go again</button>
        ) : (
          <button className="btn btn-lamp btn-l" onClick={begin}><Play /> {step > 0 ? "Resume" : "Begin"}</button>
        )}
        <Link href="/rituals" className="t-label-m text-[var(--quip-dusk-300)] hover:underline">I&apos;m done</Link>
        <button type="button" role="switch" aria-checked={sound} onClick={toggleSound} className="inline-flex items-center gap-2 t-label-m text-[var(--quip-paper-50)]">
          <span className={`relative h-6 w-10 rounded-full transition-colors ${sound ? "bg-[var(--quip-dusk-500)]" : "bg-white/15"}`}>
            <span className={`absolute top-1 size-4 rounded-full bg-white transition-transform ${sound ? "translate-x-5" : "translate-x-1"}`} />
          </span>
          Soft chime
        </button>
      </div>
    </section>
  );
}
