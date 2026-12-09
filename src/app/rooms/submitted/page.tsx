import Link from "next/link";
import { LifeBuoy, MessageCircle, Wind } from "lucide-react";

export const metadata = { title: "Thank you for sharing" };

/** Only reached when a post mentions someone being in danger and is held for a person to read. */
export default function Submitted() {
  return (
    <section className="flex min-h-[calc(100dvh-73px)] items-center justify-center px-5 py-16" style={{ background: "var(--gradient-dawn)" }}>
      <div className="grid w-full max-w-[560px] justify-items-center gap-6 text-center">
        <span className="badge !size-14 bg-[var(--bg-support-subtle)] text-[var(--text-support)]"><LifeBuoy className="!size-6" aria-hidden /></span>
        <h1 className="t-h1 text-balance">Thank you for trusting us with this.</h1>
        <p className="t-body-l muted">Because your post mentions someone being in danger, a moderator will read it before it goes up. It sounds like things might be really hard right now, and you don&apos;t have to wait for replies to talk to someone.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/help" className="btn btn-support"><LifeBuoy /> Reach a person now</Link>
          <Link href="/talk" className="btn btn-secondary"><MessageCircle /> Talk privately</Link>
          <Link href="/rituals/breathe" className="btn btn-ghost"><Wind /> Breathe with me</Link>
        </div>
      </div>
    </section>
  );
}
