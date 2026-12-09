import Link from "next/link";
import { Policy } from "@/components/Policy";
export const metadata = { title: "Accessibility" };
export default function AccessibilityPage() {
  return (
    <Policy draft={false} title="Accessibility" lead="Quip should be easy to use for everyone, including on a hard night when focusing is difficult.">
      <section><h2>What&apos;s built in</h2><ul><li>Larger text, Day or Dusk appearance, and reduced motion in <Link href="/comfort" className="text-[var(--text-brand)] underline">Comfort settings</Link>.</li><li>Every page works with a keyboard and a screen reader, with visible focus and a skip link.</li><li>Leave quickly: press Esc twice, or use the button on every page.</li><li>Text and controls are designed to meet WCAG 2.2 AA contrast.</li></ul></section>
      <section><h2>Tell us what&apos;s hard</h2><p>If something gets in your way, we want to fix it. See <Link href="/contact" className="text-[var(--text-brand)] underline">Contact</Link>.</p></section>
    </Policy>
  );
}
