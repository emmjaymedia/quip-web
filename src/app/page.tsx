import Link from "next/link";
import { ArrowRight, Bookmark, ChevronDown, Heart, Lamp, MessageCircle, Moon, Phone, ShieldCheck, Users, Wind, X, Plus } from "lucide-react";
import { HeroScene } from "@/components/HeroScene";
import { LampCard } from "@/components/LampCard";
import { LanternGlyph } from "@/components/Lantern";
import { db } from "@/lib/supabase/admin";

const EXAMPLE_LANTERNS = [
  "Missing someone who’s still alive.",
  "First night in a new city.",
  "Proud of myself for getting up today.",
  "Can’t stop overthinking a text I sent.",
  "Exam tomorrow. Breathing.",
];

const FAQ = [
  {
    q: "Is Quip therapy?",
    a: "No. Quip is reflection and peer support. It can’t diagnose, treat or respond in an emergency. Our help page lists verified services.",
  },
  {
    q: "Who can read what I write?",
    a: "Private chats are yours alone. If you’re a member you can save them, and you can delete them any time. Posts in the room and lanterns are public under an alias, and trained moderators can read anything that’s reported.",
  },
  {
    q: "Does the AI remember me?",
    a: "Only what you choose to save. Guest chats disappear when you close the tab. Saved chats stay in your space until you delete them.",
  },
  {
    q: "Why is it free?",
    a: "Because hard moments shouldn’t come with a price. Quip has no ads and sells nothing. People who found it helpful cover the running costs, and we show exactly what they are.",
  },
  {
    q: "What if I’m in danger right now?",
    a: "Please contact your local emergency number, or a crisis line. Our help page lists free, confidential helplines by country.",
  },
];

async function litLanterns() {
  const admin = db();
  if (!admin) return [];
  const { data } = await admin
    .from("lanterns")
    .select("id, body")
    .eq("status", "lit")
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false })
    .limit(5);
  return (data ?? []) as { id: string; body: string }[];
}

const MARK = (
  <svg width="18" height="18" viewBox="0 0 64 64" fill="none" aria-hidden>
    <path d="M20 53C18 53 17 52 17 50V26a15 15 0 0 1 30 0v24c0 2-1 3-3 3H20Z" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
    <circle cx="32" cy="42" r="4.5" fill="#FCD45C" />
  </svg>
);

export default async function Home() {
  const live = await litLanterns();
  const lanterns = live.length ? live.map((l) => l.body) : EXAMPLE_LANTERNS;

  return (
    <>
      {/* Hero */}
      <section style={{ background: "var(--gradient-dawn)" }}>
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-14 md:px-10 lg:grid-cols-[minmax(0,552px)_1fr] lg:py-[72px] xl:px-[120px]">
          <div className="grid gap-8">
            <h1 className="font-serif text-[clamp(3rem,6vw,4.75rem)] font-light leading-[1.05] tracking-[-0.03em]">
              A little room
              <br />
              to <em className="accent">breathe</em>.
            </h1>
            <p className="t-body-l muted max-w-[500px]">
              Say what&apos;s on your mind to a private AI listener, ask a kind, anonymous room how they see it, or simply set it down for the night.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/talk" className="btn btn-primary btn-l">
                <MessageCircle /> Talk privately
              </Link>
              <Link href="/rooms" className="btn btn-secondary btn-l">
                <Users /> Explore the room
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[600px] sm:pb-16">
            <div className="ml-auto w-[93%]">
              <HeroScene />
            </div>
            <div className="relative -mt-16 grid w-[min(380px,92%)] gap-3 sm:absolute sm:bottom-0 sm:left-0 sm:mt-0 rounded-[var(--quip-radius-xl)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-lg)]" aria-label="Example conversation">
              <div className="grid justify-items-end gap-1">
                <p className="bubble-you !max-w-[260px] t-body-s">I can&apos;t switch off tonight.</p>
                <span className="t-caption quiet">You</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-5 grid size-7 flex-none place-items-center rounded-[8px] bg-[var(--quip-dusk-600)]">{MARK}</span>
                <div className="grid gap-1">
                  <span className="t-caption quiet">Quip · AI listener</span>
                  <p className="bubble-ai t-body-s">That sounds tiring. What keeps coming back when you try to rest?</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What would help */}
      <section className="mx-auto grid max-w-[1440px] gap-8 px-5 py-16 md:px-10 md:py-24 xl:px-[120px]" aria-labelledby="help-now">
        <h2 id="help-now" className="t-h1">What would help right now?</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <Link href="/talk" className="card card-link grid content-start gap-3 p-6">
            <span className="badge bg-[var(--bg-brand-subtle)] text-[var(--text-brand)]"><MessageCircle aria-hidden /></span>
            <h3 className="t-title-l">Talk privately</h3>
            <p className="t-body-s muted">A private AI listener that reflects back what it hears. Choose to be heard, to reflect, or to think through options.</p>
            <span className="inline-flex items-center gap-1 t-label-m text-[var(--text-brand)]">Start talking <ArrowRight className="size-4" aria-hidden /></span>
          </Link>
          <Link href="/rooms" className="card card-link grid content-start gap-3 p-6">
            <span className="badge bg-[var(--bg-peer-subtle)] text-[var(--text-peer)]"><Users aria-hidden /></span>
            <h3 className="t-title-l">Ask the room</h3>
            <p className="t-body-s muted">Post anonymously under your alias, and say what kind of reply would help. Moderators look after every conversation.</p>
            <span className="inline-flex items-center gap-1 t-label-m text-[var(--text-brand)]">Explore the room <ArrowRight className="size-4" aria-hidden /></span>
          </Link>
        </div>
        <div className="grid gap-4">
          <div className="grid gap-1">
            <h3 className="t-title-l">Or try a quiet ritual</h3>
            <p className="t-body-s muted">One minute, no account, nothing saved.</p>
          </div>
          <ul className="grid gap-4 md:grid-cols-3">
            {[
              { href: "/rituals/set-it-down", icon: Moon, tone: "bg-[var(--bg-lamp-subtle)] text-[var(--text-lamp)]", title: "Set it down", body: "Write one worry and watch it drift away. Nothing is saved." },
              { href: "/rituals/breathe", icon: Wind, tone: "bg-[var(--bg-brand-subtle)] text-[var(--text-brand)]", title: "Breathe with me", body: "A gentle orb to breathe along with for a minute." },
              { href: "/lanterns", icon: Lamp, tone: "bg-[var(--bg-accent-subtle)] text-[var(--text-accent)]", title: "Lantern sky", body: "Light a lantern with one line. Others can send it warmth." },
            ].map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="card card-link flex h-full items-center gap-4 p-5">
                  <span className={`badge ${r.tone}`}><r.icon aria-hidden /></span>
                  <span className="grid flex-1 gap-0.5">
                    <span className="t-label-l">{r.title}</span>
                    <span className="t-caption muted">{r.body}</span>
                  </span>
                  <ArrowRight className="size-5 flex-none text-[var(--text-brand)]" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20 bg-[var(--bg-surface)]" aria-labelledby="how">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-16 md:px-10 md:py-24 xl:px-[120px]">
          <h2 id="how" className="t-h1">You lead. Quip listens.</h2>
          <ol className="grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Say it however it comes out",
                body: "No need to explain or be clear. Typos welcome.",
                stage: (
                  <div className="grid justify-items-end gap-1">
                    <p className="bubble-you !max-w-[240px] t-body-s">idk, everything feels like too much this week</p>
                    <span className="t-caption quiet">You</span>
                  </div>
                ),
              },
              {
                title: "Choose how Quip responds",
                body: "Just listen, help you reflect, or think through options. Change it any time.",
                stage: (
                  <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--border-default)] px-3 py-1.5 t-label-s">
                    <Heart className="size-4 text-[var(--text-brand)]" /> <span className="muted">Respond by:</span> <span className="text-[var(--text-brand)]">Just listen</span> <ChevronDown className="size-4 quiet" />
                  </span>
                ),
              },
              {
                title: "Leave when you’re ready",
                body: "Nothing is saved unless you choose. Help is always one tap away.",
                stage: (
                  <div className="flex flex-wrap gap-2">
                    <span className="btn btn-secondary btn-s pointer-events-none"><Bookmark /> Save chat</span>
                    <span className="btn btn-ghost btn-s pointer-events-none"><X /> Close</span>
                  </div>
                ),
              },
            ].map((s, i) => (
              <li key={s.title} className="grid content-start gap-4 rounded-[var(--quip-radius-xl)] bg-[var(--bg-canvas)] p-6">
                <div className="flex items-center gap-3">
                  <span className="grid size-8 flex-none place-items-center rounded-full bg-[var(--bg-brand)] t-label-m text-white">{i + 1}</span>
                  <h3 className="t-title-m">{s.title}</h3>
                </div>
                <p className="t-body-s muted">{s.body}</p>
                <div className="rounded-[var(--quip-radius-lg)] bg-[var(--bg-surface)] p-4" aria-hidden>{s.stage}</div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Lantern sky */}
      <section className="relative overflow-hidden" style={{ background: "linear-gradient(180deg,#1b1840 0%,#13213f 100%)" }} aria-labelledby="awake">
        <div className="stars" aria-hidden />
        <div className="relative mx-auto grid max-w-[1440px] justify-items-center gap-8 px-5 py-16 text-center md:px-10 md:py-24 xl:px-[120px]">
          <div className="grid max-w-[620px] gap-3">
            <h2 id="awake" className="t-h1 text-[var(--quip-paper-50)]">You&apos;re not the only one awake.</h2>
            <p className="t-body-l text-[var(--quip-ink-300)]">Light a lantern with one anonymous line. Others can send it a little warmth. Lanterns fade after 24 hours.</p>
          </div>
          <ul className="grid w-full grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-5 md:gap-6">
            {lanterns.map((text, i) => (
              <li key={i} className={`grid justify-items-center ${i % 2 ? "md:pt-16" : ""} ${i === 4 ? "col-span-2 md:col-span-1" : ""}`}>
                <LanternGlyph className="drift -mb-8" size={96} />
                <div className="grid w-full max-w-[230px] gap-1 rounded-[var(--quip-radius-lg)] border border-white/10 bg-white/[0.08] px-4 py-3 text-left">
                  <p className="t-body-s text-[var(--quip-paper-50)]">{text}</p>
                  <Link href="/lanterns" className="inline-flex items-center gap-2 t-label-s text-[var(--quip-lamp-400)] hover:underline">
                    <Heart className="size-4" aria-hidden /> Send warmth
                  </Link>
                </div>
              </li>
            ))}
          </ul>
          {!live.length && <p className="t-caption text-[var(--quip-ink-400)]">Examples of what people write. Real lanterns appear here once they&apos;re lit.</p>}
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/lanterns" className="btn btn-lamp btn-l"><Lamp /> Light a lantern</Link>
            <Link href="/lanterns" className="btn btn-l border-[var(--quip-ink-700)] bg-[var(--quip-night-850)] text-[var(--quip-paper-50)] hover:bg-[var(--quip-night-800)]"><ArrowRight /> Look at the sky</Link>
          </div>
          <p className="t-caption text-[var(--quip-ink-300)]">No replies, no profiles, no counts. Anything that sounds unsafe is held for a person to review.</p>
        </div>
      </section>

      {/* Team note and FAQ */}
      <section className="mx-auto grid max-w-[1440px] items-start gap-12 px-5 py-16 md:px-10 md:py-24 lg:grid-cols-[460px_1fr] lg:gap-16 xl:px-[120px]">
        <figure className="grid gap-4 rounded-[var(--quip-radius-xl)] bg-[var(--bg-lamp-subtle)] p-8">
          <blockquote className="t-quote text-ink">
            &ldquo;We built Quip for the moments when something is too heavy to carry and too small, or too late, to call anyone about. It&apos;s free because those moments shouldn&apos;t come with a price.&rdquo;
          </blockquote>
          <figcaption className="t-label-m muted">~ The small team behind Quip</figcaption>
          <div className="flex flex-wrap gap-2">
            <Link href="/help" className="btn btn-secondary btn-s"><ShieldCheck /> How we keep it safe</Link>
            <Link href="/lamp" className="btn btn-ghost btn-s"><Lamp /> Our costs</Link>
          </div>
        </figure>
        <div className="grid">
          <h2 className="t-h2 mb-2">Questions people ask</h2>
          {FAQ.map((f, i) => (
            <details key={f.q} className="group border-b border-line" open={i === 0}>
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-5 t-title-m [&::-webkit-details-marker]:hidden">
                {f.q}
                <Plus className="size-5 flex-none text-[var(--text-brand)] transition-transform duration-200 group-open:rotate-45" aria-hidden />
              </summary>
              <p className="-mt-2 pb-5 t-body-m muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Lamp */}
      <section className="px-5 py-16 md:px-10 md:py-24" style={{ background: "var(--gradient-dusk)" }}>
        <LampCard />
      </section>

      {/* Crisis band */}
      <section className="bg-[var(--bg-support-subtle)]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center md:px-10 xl:px-[120px]">
          <svg className="hidden size-6 flex-none text-[var(--text-support)] sm:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="4" /><path d="m4.93 4.93 4.24 4.24M14.83 14.83l4.24 4.24M14.83 9.17l4.24-4.24M4.93 19.07l4.24-4.24" /></svg>
          <p className="t-body-m flex-1">In danger right now? Call your local emergency number, or reach a free, confidential helpline for your region.</p>
          <Link href="/help" className="btn btn-support w-fit"><Phone /> Find a helpline</Link>
        </div>
      </section>
    </>
  );
}
