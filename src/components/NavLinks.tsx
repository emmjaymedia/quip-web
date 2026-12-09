"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LifeBuoy, Menu, X } from "lucide-react";

export const NAV = [
  { href: "/talk", label: "Talk" },
  { href: "/rooms", label: "Rooms" },
  { href: "/rituals", label: "Rituals" },
  { href: "/lanterns", label: "Lantern sky" },
];

const isActive = (path: string, href: string) => path === href || path.startsWith(href + "/");

export function DesktopLinks() {
  const path = usePathname();
  return (
    <ul className="hidden items-center gap-1 lg:flex">
      {NAV.map((n) => {
        const active = isActive(path, n.href);
        return (
          <li key={n.href}>
            <Link
              href={n.href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-full px-4 t-label-m transition-colors ${
                active ? "bg-[var(--bg-brand-subtle)] text-[var(--text-brand)]" : "text-ink-2 hover:bg-[var(--bg-subtle)] hover:text-ink"
              }`}
            >
              {n.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function MobileMenu({ member }: { member: boolean }) {
  const path = usePathname();
  // Remember which page the menu was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const setOpen = (v: boolean) => setOpenOn(v ? path : null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button className="btn btn-secondary btn-s !min-h-11 !px-3" aria-expanded={open} aria-controls="menu-sheet" onClick={() => setOpen(true)} aria-label="Open menu">
        <Menu />
      </button>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu" id="menu-sheet">
          <button className="absolute inset-0 bg-black/40" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="anim-in absolute inset-x-0 top-0 rounded-b-[var(--quip-radius-2xl)] bg-[var(--bg-surface)] p-4 pb-6 shadow-[var(--shadow-lg)]">
            <div className="flex justify-end">
              <button className="btn btn-secondary btn-s !min-h-11 !px-3" onClick={() => setOpen(false)} aria-label="Close menu" autoFocus>
                <X />
              </button>
            </div>
            <ul className="mt-2 grid gap-1">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={isActive(path, n.href) ? "page" : undefined}
                    className={`flex min-h-12 items-center rounded-[var(--quip-radius-md)] px-4 t-title-m ${
                      isActive(path, n.href) ? "bg-[var(--bg-brand-subtle)] text-[var(--text-brand)]" : "hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/lamp" className="flex min-h-12 items-center rounded-[var(--quip-radius-md)] px-4 t-title-m hover:bg-[var(--bg-subtle)]">
                  Keep the lamp lit
                </Link>
              </li>
              <li>
                <Link href="/comfort" className="flex min-h-12 items-center rounded-[var(--quip-radius-md)] px-4 t-title-m hover:bg-[var(--bg-subtle)]">
                  Comfort settings
                </Link>
              </li>
            </ul>
            <div className="mt-4 grid gap-2">
              <Link href={member ? "/me" : "/join"} className="btn btn-primary">
                {member ? "My space" : "Join free"}
              </Link>
              <Link href="/help" className="btn btn-support">
                <LifeBuoy /> Get help now
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
