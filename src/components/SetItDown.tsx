"use client";

import Link from "next/link";
import { useState } from "react";
import { Feather } from "lucide-react";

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
    <section className="relative flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center overflow-hidden px-4 py-16" style={{ background: "var(--gradient-dawn)" }}>
      <div className="grid w-full max-w-xl gap-6 text-center">
        {stage !== "gone" ? (
          <>
            <h1 className="t-h1 text-balance">Set it down</h1>
            <p className="t-body-m muted">Write the thought that keeps circling. When you&apos;re ready, let it go. It isn&apos;t saved anywhere, not even by us.</p>
            <div
              className="text-left"
              style={stage === "release" ? { animation: "q-rise var(--quip-duration-ritual) var(--quip-easing-drift) forwards" } : undefined}
            >
              <label htmlFor="thought" className="sr-only">Your thought</label>
              <textarea
                id="thought"
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={600}
                readOnly={stage === "release"}
                autoFocus
                placeholder="I keep thinking about…"
                className="textarea !min-h-48 !rounded-[var(--quip-radius-xl)] !p-6 font-serif text-xl shadow-[var(--shadow-md)]"
              />
            </div>
            <div className="flex justify-center">
              <button className="btn btn-primary btn-l" onClick={release} disabled={!text.trim() || stage === "release"}>
                <Feather /> Let it go
              </button>
            </div>
          </>
        ) : (
          <div className="anim-in grid justify-items-center gap-6" role="status">
            <h1 className="t-h1">It&apos;s gone.</h1>
            <p className="t-body-l muted max-w-md">You don&apos;t have to carry that one right now. Take a breath before you go back to your day.</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button className="btn btn-secondary" onClick={() => setStage("write")}>Set down another</button>
              <Link href="/rituals/breathe" className="btn btn-primary">Breathe with me</Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
