import Link from "next/link";
import { Logo } from "@/components/Logo";

const cols = [
  { title: "Product", links: [["/talk", "Talk privately"], ["/rooms", "The room"], ["/#how-it-works", "How it works"]] },
  { title: "Trust", links: [["/help", "Safety & help"], ["/rules", "Community rules"], ["/privacy", "Privacy"]] },
  { title: "Company", links: [["/about", "About"], ["/contact", "Contact"], ["/accessibility", "Accessibility"]] },
] as const;

export function Footer() {
  return (
    <footer className="mt-auto bg-[var(--bg-subtle)]">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-5 py-12 md:flex-row md:justify-between md:px-10 xl:px-20">
        <div className="grid max-w-xs content-start gap-3">
          <Logo />
          <p className="t-body-s muted">Quip offers reflection and peer support. It is not therapy or a crisis service.</p>
        </div>
        <div className="grid grid-cols-2 gap-x-16 gap-y-8 sm:grid-cols-3">
          {cols.map((c) => (
            <div key={c.title} className="grid content-start gap-3">
              <h2 className="t-overline quiet">{c.title}</h2>
              <ul className="grid gap-2">
                {c.links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="t-body-s text-ink hover:text-[var(--text-brand)]">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}
