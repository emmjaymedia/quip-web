import Link from "next/link";
import { Policy } from "@/components/Policy";
export const metadata = { title: "Contact" };
export default function Contact() {
  return (
    <Policy draft={false} title="Contact" lead="We're a small team, and we read what you send.">
      <section><h2>About a post, reply or lantern</h2><p>Use <strong>Report</strong> on it. Reports go straight to a moderator, and anything about someone&apos;s safety goes to the front of the queue.</p></section>
      <section><h2>About a moderation decision</h2><p>Ask for a review from <Link href="/me?tab=account" className="text-[var(--text-brand)] underline">My space</Link>. A different moderator will look at it.</p></section>
      <section><h2>Everything else</h2><p>A contact address for the team is coming before public launch.</p></section>
      <section><h2>If you&apos;re in danger</h2><p>Please don&apos;t wait for us. <Link href="/help" className="text-[var(--text-brand)] underline">Find a helpline near you</Link> or call your local emergency number.</p></section>
    </Policy>
  );
}
