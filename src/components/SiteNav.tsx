import Link from "next/link";
import { LifeBuoy } from "lucide-react";
import { getProfile } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { DesktopLinks, MobileMenu } from "@/components/NavLinks";
import { ThemeToggle } from "@/components/ThemeToggle";

export async function SiteNav() {
  const me = await getProfile();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-[color-mix(in_srgb,var(--bg-canvas)_88%,transparent)] backdrop-blur-md">
      <nav className="wrap flex h-16 items-center justify-between gap-4" aria-label="Main">
        <div className="flex items-center gap-6">
          <Logo />
          <DesktopLinks />
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <Link href="/help" className="btn btn-s hidden !min-h-11 text-[var(--text-support)] hover:bg-[var(--bg-support-subtle)] sm:inline-flex">
            <LifeBuoy /> Help now
          </Link>
          {me ? (
            <Link href="/me" className="hidden items-center gap-2 rounded-full py-1 pl-1 pr-4 hover:bg-[var(--bg-subtle)] lg:inline-flex" aria-label={`My space, signed in as ${me.alias}`}>
              <span className="avatar bg-[var(--bg-peer-subtle)] text-[var(--text-peer)]">{me.alias.slice(0, 1)}</span>
              <span className="t-label-m">My space</span>
            </Link>
          ) : (
            <>
              <Link href="/sign-in" className="btn btn-ghost btn-s hidden !min-h-11 lg:inline-flex">
                Sign in
              </Link>
              <Link href="/join" className="btn btn-primary btn-s hidden !min-h-11 lg:inline-flex">
                Join free
              </Link>
            </>
          )}
          <MobileMenu member={!!me} />
        </div>
      </nav>
    </header>
  );
}
