"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LifeBuoy, Menu, X } from "lucide-react";

export const NAV = [
  { href: "/talk", label: "Talk privately" },
  { href: "/rooms", label: "The room" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/help", label: "Safety" },
];

const MORE = [
  { href: "/rituals", label: "Quiet rituals" },
  { href: "/lanterns", label: "Lantern sky" },
  { href: "/lamp", label: "Keep the lamp lit" },
  { href: "/comfort", label: "Comfort settings" },
];

const isActive = (path: string, href: string) => !href.includes("#") && (path === href || path.startsWith(href + "/"));

export function DesktopLinks() {
  const path = usePathname();
  return (
    <ul className="hidden items-center gap-8 lg:flex">
      {NAV.map((n) => {
        const active = isActive(path, n.href);
        return (
          <li key={n.href}>
            <Link
              href={n.href}
              aria-current={active ? "page" : undefined}
              className={`relative inline-flex min-h-11 items-center t-label-m transition-colors after:absolute after:inset-x-0 after:bottom-2 after:h-0.5 after:rounded-full after:transition-opacity ${
                active ? "text-ink after:bg-[var(--bg-brand)] after:opacity-100" : "text-ink-2 after:opacity-0 hover:text-ink"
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

  const item = (href: string, label: string) => (
    <li key={href}>
      <Link
        href={href}
        onClick={() => setOpen(false)}
        aria-current={isActive(path, href) ? "page" : undefined}
        className={`flex min-h-12 items-center rounded-[var(--quip-radius-md)] px-4 t-title-m ${isActive(path, href) ? "bg-[var(--bg-brand-subtle)] text-[var(--text-brand)]" : "hover:bg-[var(--bg-subtle)]"}`}
      >
        {label}
      </Link>
    </li>
  );

  return (
    <div className="lg:hidden">
      <button className="nav-circle" aria-expanded={open} aria-controls="menu-sheet" onClick={() => setOpen(true)} aria-label="Open menu">
        <Menu />
      </button>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu" id="menu-sheet">
          <button className="absolute inset-0 bg-black/40" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="anim-in absolute inset-x-0 top-0 max-h-dvh overflow-y-auto rounded-b-[var(--quip-radius-2xl)] bg-[var(--bg-surface)] p-4 pb-6 shadow-[var(--shadow-lg)]">
            <div className="flex justify-end">
              <button className="nav-circle" onClick={() => setOpen(false)} aria-label="Close menu" autoFocus>
                <X />
              </button>
            </div>
            <ul className="mt-2 grid gap-1">{NAV.map((n) => item(n.href, n.label))}</ul>
            <hr className="divider my-3" />
            <ul className="grid gap-1">{MORE.map((n) => item(n.href, n.label))}</ul>
            <div className="mt-4 grid gap-2">
              <Link href={member ? "/me" : "/join"} className="btn btn-primary" onClick={() => setOpen(false)}>
                {member ? "My space" : "Join Quip"}
              </Link>
              {!member && (
                <Link href="/sign-in" className="btn btn-secondary" onClick={() => setOpen(false)}>
                  Sign in
                </Link>
              )}
              <Link href="/help" className="btn btn-support" onClick={() => setOpen(false)}>
                <LifeBuoy /> Get help now
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
