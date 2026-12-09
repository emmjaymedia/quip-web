import Link from "next/link";
import { Policy } from "@/components/Policy";
export const metadata = { title: "About" };
export default function About() {
  return (
    <Policy draft={false} title="About Quip" lead="A little room to breathe, for the moments that feel too heavy to carry and too small, or too late, to call anyone about.">
      <section><h2>What Quip is</h2><p>A private listener you can talk to any hour, a kind anonymous room to ask how others see it, and a few quiet rituals for when words are too much.</p></section>
      <section><h2>What we promise</h2><ul><li>Free for everyone, with no ads and no paywalls.</li><li>Anonymous by default. No real names, no photos, no follower counts.</li><li>People, not algorithms, keep the room safe.</li><li>We show our running costs openly. <Link href="/lamp" className="text-[var(--text-brand)] underline">See them here</Link>.</li></ul></section>
      <section><h2>What Quip isn&apos;t</h2><p>Quip is not therapy or a crisis service. If you&apos;re in danger, please <Link href="/help" className="text-[var(--text-brand)] underline">find a helpline</Link>.</p></section>
    </Policy>
  );
}
