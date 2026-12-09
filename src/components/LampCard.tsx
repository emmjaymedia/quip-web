import Link from "next/link";
import { Lamp } from "lucide-react";
import { LAMP_COSTS, coverageLabel } from "@/lib/config";

/** The "Keep the lamp lit" night card, shared by the landing page and /lamp. */
export function LampCard({ cta = "/lamp" }: { cta?: string }) {
  const pct = Math.max(0, Math.min(100, LAMP_COSTS.coveredPercent));
  return (
    <div className="relative mx-auto w-full max-w-[720px] overflow-hidden rounded-[var(--quip-radius-2xl)] px-6 py-10 text-center shadow-[var(--shadow-lg)] md:px-12" style={{ background: "linear-gradient(160deg,#1b1840 0%,#13213f 100%)" }}>
      <div className="stars" aria-hidden />
      <div className="pointer-events-none absolute -right-10 -top-16 size-[260px] rounded-full" style={{ background: "radial-gradient(circle, rgb(252 212 92 / 0.28), transparent 65%)" }} aria-hidden />
      <div className="relative grid justify-items-center gap-4">
        <p className="t-overline text-[var(--quip-ink-300)]">Keep the lamp lit</p>
        <h2 className="font-serif text-[clamp(2.25rem,4vw,3rem)] font-light leading-[1.12] tracking-[-0.02em] text-[var(--quip-paper-50)]">
          Lit by the <em className="accent-lamp">people</em> it helped.
        </h2>
        <p className="t-body-l max-w-[540px] text-[var(--quip-ink-300)]">
          Quip is free for everyone, with no ads and no paywalls. We share the running costs openly each month, and they&apos;re covered by people who found it helpful.
        </p>
        <div className="grid w-full max-w-[400px] gap-2">
          <div className="h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="This month's costs covered">
            <div className="h-full rounded-full bg-[var(--quip-lamp-400)]" style={{ width: `${pct}%` }} />
          </div>
          <div className="flex justify-between gap-4">
            <span className="t-label-s text-[var(--quip-ink-300)]">{coverageLabel(pct)}</span>
            <span className="t-caption text-[var(--quip-ink-300)]">Updated monthly</span>
          </div>
        </div>
        <Link href={cta} className="btn btn-lamp btn-l mt-2">
          <Lamp /> Keep the lamp lit
        </Link>
        <p className="t-caption text-[var(--quip-ink-300)]">Any amount helps. Sharing Quip with one person helps too.</p>
      </div>
    </div>
  );
}
