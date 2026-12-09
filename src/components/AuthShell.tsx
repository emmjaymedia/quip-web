import type { ReactNode } from "react";
import { EyeOff, Heart, Mail } from "lucide-react";

/** Split layout from the Figma Join flow: a calm promise panel beside the form. */
export function AuthShell({ title, lead, step, children }: { title: ReactNode; lead?: ReactNode; step?: string; children: ReactNode; art?: string }) {
  return (
    <div className="grid min-h-[calc(100dvh-73px)] lg:grid-cols-[minmax(0,620px)_1fr]">
      <aside className="hidden flex-col justify-between p-12 lg:flex xl:p-16" style={{ background: "var(--gradient-dusk)" }}>
        <div />
        <div className="grid max-w-[420px] gap-8">
          <h2 className="font-serif text-[2.75rem] font-light leading-[1.12] tracking-[-0.02em]">
            Free, always.
            <br />
            <em className="accent">Private, by design</em>.
          </h2>
          <ul className="grid gap-5 t-body-m muted">
            <li className="flex gap-3"><Mail className="mt-0.5 size-5 flex-none text-[var(--text-brand)]" aria-hidden /> Your email stays private. It&apos;s only used to sign you in and keep the room safe.</li>
            <li className="flex gap-3"><EyeOff className="mt-0.5 size-5 flex-none text-[var(--text-brand)]" aria-hidden /> In the room you get a new alias for every thread. Nobody sees your email.</li>
            <li className="flex gap-3"><Heart className="mt-0.5 size-5 flex-none text-[var(--text-brand)]" aria-hidden /> No ads, no paid tier. Joining just unlocks more replies and the room.</li>
          </ul>
        </div>
        <p className="t-caption muted">Quip is reflection and peer support, not therapy or a crisis service.</p>
      </aside>
      <div className="flex items-center justify-center px-5 py-12 md:py-16">
        <div className="grid w-full max-w-[420px] gap-6">
          <div className="grid gap-3">
            {step && <p className="t-overline text-[var(--text-brand)]">{step}</p>}
            <h1 className="t-h1 text-balance">{title}</h1>
            {lead && <p className="t-body-m muted">{lead}</p>}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
