import Link from "next/link";
import { ShareButtons } from "@/components/LampActions";

export const metadata = { title: "Thank you" };

export default function Thanks() {
  return (
    <section className="night-page relative flex min-h-[calc(100dvh-73px)] items-center justify-center overflow-hidden px-5 py-16" style={{ background: "linear-gradient(180deg,#1b1840 0%,#13213f 100%)" }}>
      <div className="stars" aria-hidden />
      <div className="relative grid max-w-[760px] justify-items-center gap-6 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/illustrations/lanterns.svg" alt="" width={240} height={240} className="drift" />
        <h1 className="font-serif text-[clamp(2.5rem,5vw,3.75rem)] font-light leading-[1.07] tracking-[-0.02em] text-[var(--quip-paper-50)]">
          Thank you for keeping
          <br />
          the <em className="accent-lamp">lamp lit</em>.
        </h1>
        <p className="t-body-l max-w-[600px] text-[var(--quip-ink-300)]">
          Your gift helps keep Quip free for the next person at 2am. Your receipt comes from our payment provider; nothing about it is linked to your chats or the room.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <ShareButtons variant="hero" />
          <Link href="/" className="btn btn-l bg-[var(--quip-paper-50)] text-[var(--quip-ink-900)] hover:bg-white">Back to Quip</Link>
        </div>
      </div>
    </section>
  );
}
