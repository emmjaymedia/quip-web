import Link from "next/link";
import { Logo } from "@/components/Logo";

const cols = [
  { title: "Quip", links: [["/talk", "Talk to Quip"], ["/rooms", "Rooms"], ["/rituals", "Rituals"], ["/lanterns", "Lantern sky"]] },
  { title: "Care", links: [["/help", "Get help now"], ["/rules", "Community rules"], ["/comfort", "Comfort settings"]] },
  { title: "Trust", links: [["/lamp", "Keep the lamp lit"], ["/privacy", "Privacy"], ["/terms", "Terms"]] },
] as const;

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-[var(--bg-surface)]">
      <div className="wrap grid gap-10 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="grid content-start gap-4">
          <Logo />
          <p className="t-body-s muted max-w-xs">
            A quiet place to say what&apos;s heavy. Free for everyone, no ads, kept going by people who chip in.
          </p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h2 className="t-label-m quiet mb-3">{c.title}</h2>
            <ul className="grid gap-1">
              {c.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="inline-flex min-h-9 items-center t-body-s muted hover:text-ink">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="wrap flex flex-col gap-2 border-t border-line py-6 t-caption quiet md:flex-row md:justify-between">
        <p>Quip is peer support, not a medical or emergency service.</p>
        <p>Press Esc twice to leave quickly.</p>
      </div>
    </footer>
  );
}
