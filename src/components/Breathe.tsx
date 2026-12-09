"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

const PHASES = [
  { label: "Breathe in", scale: 1 },
  { label: "Hold", scale: 1 },
  { label: "Breathe out", scale: 0.58 },
  { label: "Hold", scale: 0.58 },
] as const;
const PHASE_MS = 4000;
const ROUNDS = 6;

export function Breathe() {
  const [playing, setRunning] = useState(false);
  const [step, setStep] = useState(0); // total phases completed
  const [count, setCount] = useState(4);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const done = step >= ROUNDS * PHASES.length;
  const running = playing && !done;
  const phase = PHASES[step % PHASES.length];

  useEffect(() => {
    if (!running || done) return;
    let n = 4;
    timer.current = setInterval(() => {
      n -= 1;
      if (n <= 0) {
        setStep((s) => s + 1);
        n = 4;
      }
      setCount(n);
    }, PHASE_MS / 4);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [running, done]);

  const restart = () => {
    setStep(0);
    setCount(4);
    setRunning(true);
  };

  const scale = !running && step === 0 ? 0.58 : phase.scale;
  const round = Math.min(ROUNDS, Math.floor(step / PHASES.length) + 1);

  return (
    <section className="night relative flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center overflow-hidden px-4 py-16 text-center">
      <div className="stars" aria-hidden />
      <h1 className="t-h2 relative text-[var(--quip-paper-50)]">Breathe with me</h1>
      <p className="relative mt-2 t-body-m text-[var(--text-on-night-muted)]">Follow the light. Six slow rounds, about two minutes.</p>

      <div className="relative my-12 grid size-72 place-items-center md:size-80" aria-hidden>
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: "radial-gradient(circle at 50% 45%, #fff2c7 0%, #fcd45c 35%, rgb(252 212 92 / 0.25) 62%, transparent 72%)",
            transform: `scale(${scale})`,
            transition: `transform ${PHASE_MS}ms var(--quip-easing-drift)`,
          }}
        />
        <span className="relative font-serif text-5xl font-light text-[var(--quip-ink-900)]">{running ? count : ""}</span>
      </div>

      <p className="relative min-h-10 t-h3 text-[var(--quip-paper-50)]" aria-live="polite">
        {done ? "Well done. Notice how you feel." : running ? phase.label : step > 0 ? "Paused" : "Ready when you are"}
      </p>
      {running && <p className="relative t-caption text-[var(--text-on-night-muted)]">Round {round} of {ROUNDS}</p>}

      <div className="relative mt-8 flex flex-wrap justify-center gap-2">
        {done ? (
          <>
            <button className="btn btn-lamp" onClick={restart}><RotateCcw /> Go again</button>
            <Link href="/talk" className="btn btn-secondary">Talk to Quip</Link>
          </>
        ) : running ? (
          <button className="btn btn-secondary" onClick={() => { setRunning(false); setCount(4); }}><Pause /> Pause</button>
        ) : (
          <button className="btn btn-lamp btn-l" onClick={() => setRunning(true)}><Play /> {step > 0 ? "Resume" : "Begin"}</button>
        )}
      </div>
    </section>
  );
}
