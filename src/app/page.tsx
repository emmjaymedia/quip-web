import Link from "next/link";
import { ArrowRight, ArrowUp, EyeOff, MessageCircle, ShieldCheck, Users, Wind, HeartHandshake } from "lucide-react";
import { HelpBar } from "@/components/ui";

const WAYS = [
  {
    href: "/talk",
    icon: MessageCircle,
    tone: "brand",
    title: "Talk to Quip",
    body: "Say it out loud, any hour. Pick how you want to be met: just listened to, helped to think, or calmed down.",
    cta: "Start talking",
  },
  {
    href: "/rooms",
    icon: Users,
    tone: "peer",
    title: "Rooms",
    body: "Share under an alias and hear from people who've been there. Every room is moderated by humans.",
    cta: "Browse rooms",
  },
  {
    href: "/rituals",
    icon: Wind,
    tone: "accent",
    title: "Rituals",
    body: "Small things that help in two minutes: breathe with me, set a thought down, or light a lantern.",
    cta: "Try a ritual",
  },
] as const;

const toneBg = { brand: "bg-[var(--bg-brand-subtle)] text-[var(--text-brand)]", peer: "bg-[var(--bg-peer-subtle)] text-[var(--text-peer)]", accent: "bg-[var(--bg-accent-subtle)] text-[var(--text-accent)]" };

const PROMISES = [
  { icon: EyeOff, title: "Anonymous by default", body: "You get a gentle alias. No real names, no profile photos, no follower counts." },
  { icon: ShieldCheck, title: "People keep it safe", body: "Trained moderators review reports, and anything that sounds urgent is met with real help first." },
  { icon: HeartHandshake, title: "Free, with no ads", body: "Nothing you share is sold. Quip runs on small, voluntary contributions from people who can." },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: "var(--gradient-dawn)" }}>
        <div className="wrap grid items-center gap-10 py-14 md:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div className="anim-in grid gap-6">
            <h1 className="t-display-xl text-balance">
              Say what&apos;s heavy. <em className="accent">Someone&apos;s listening.</em>
            </h1>
            <p className="t-body-l muted max-w-[52ch] text-pretty">
              Quip is a quiet place to talk things through, any time. No sign-up to start, no judgement, and free for everyone.
            </p>

            <form action="/talk" className="flex max-w-xl items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] p-2 pl-5 shadow-[var(--shadow-md)] focus-within:border-[var(--border-focus)]">
              <label htmlFor="q" className="sr-only">What&apos;s on your mind?</label>
              <input id="q" name="q" maxLength={500} autoComplete="off" placeholder="What's on your mind tonight?" className="min-w-0 flex-1 bg-transparent py-2 t-body-m outline-none placeholder:text-ink-3" />
              <button className="btn btn-primary !min-h-11 !px-4" aria-label="Start talking">
                <ArrowUp />
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 t-label-m muted">
              <Link href="/rooms" className="inline-flex min-h-11 items-center gap-2 text-[var(--text-brand)] hover:underline">
                Or read the rooms <ArrowRight className="size-4" />
              </Link>
              <span className="quiet">Anonymous · No ads · Humans moderate</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[560px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/illustrations/home-at-dusk.svg" alt="" width={560} height={420} className="h-auto w-full" />
          </div>
        </div>
      </section>

      {/* Three ways in */}
      <section className="wrap py-16 md:py-24" aria-labelledby="ways">
        <div className="mb-10 grid gap-3 md:max-w-[60ch]">
          <h2 id="ways" className="t-h2">Three ways in. Start wherever feels easiest.</h2>
          <p className="t-body-m muted">There&apos;s no right way to use Quip. Some nights you need to vent, some nights you just need to breathe.</p>
        </div>
        <ul className="grid gap-4 md:grid-cols-3 md:gap-6">
          {WAYS.map((w) => (
            <li key={w.href}>
              <Link href={w.href} className="card card-link card-pad grid h-full content-start gap-4">
                <span className={`badge ${toneBg[w.tone]}`}>
                  <w.icon aria-hidden />
                </span>
                <h3 className="t-title-l">{w.title}</h3>
                <p className="t-body-s muted">{w.body}</p>
                <span className="mt-auto inline-flex items-center gap-2 pt-2 t-label-m text-[var(--text-brand)]">
                  {w.cta} <ArrowRight className="size-4" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Lantern sky */}
      <section className="night relative overflow-hidden">
        <div className="stars" aria-hidden />
        <div className="wrap relative grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
          <div className="grid gap-5">
            <h2 className="t-display-m text-balance text-[var(--quip-paper-50)]">
              Light a lantern. <em className="accent">Let it drift.</em>
            </h2>
            <p className="t-body-l max-w-[46ch] text-[var(--text-on-night-muted)]">
              Write one line you want to let go of, or one you hope someone needs to read. It floats in the sky for a day, then fades. Others can send it warmth.
            </p>
            <div>
              <Link href="/lanterns" className="btn btn-lamp btn-l">
                Visit the lantern sky
              </Link>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[400px] overflow-hidden rounded-[var(--quip-radius-2xl)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/illustrations/lanterns.svg" alt="" width={400} height={400} className="h-auto w-full" />
          </div>
        </div>
      </section>

      {/* Promises */}
      <section className="wrap py-16 md:py-24" aria-labelledby="promises">
        <h2 id="promises" className="t-h2 mb-10 max-w-[30ch]">Built to feel safe, not sticky.</h2>
        <ul className="grid gap-8 md:grid-cols-3">
          {PROMISES.map((p) => (
            <li key={p.title} className="grid content-start gap-3">
              <p.icon className="size-6 text-[var(--text-brand)]" aria-hidden />
              <h3 className="t-title-m">{p.title}</h3>
              <p className="t-body-s muted">{p.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Lamp */}
      <section className="wrap pb-16 md:pb-24">
        <div className="grid items-center gap-8 rounded-[var(--quip-radius-2xl)] bg-[var(--bg-lamp-subtle)] p-8 md:grid-cols-[1fr_auto] md:p-12">
          <div className="grid gap-3">
            <h2 className="t-h2">Quip is free. Help keep the lamp lit.</h2>
            <p className="t-body-m muted max-w-[56ch]">
              No subscriptions, no paywalls, ever. If Quip helps you and you can spare a little, you cover someone else&apos;s quiet hour. We show exactly what it costs to run.
            </p>
          </div>
          <Link href="/lamp" className="btn btn-lamp btn-l">
            See how it works
          </Link>
        </div>
      </section>

      <section className="wrap pb-16">
        <HelpBar />
      </section>
    </>
  );
}
