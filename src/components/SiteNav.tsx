import Link from "next/link";
import { Accessibility, LifeBuoy } from "lucide-react";
import { getProfile } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { DesktopLinks, MobileMenu } from "@/components/NavLinks";
import { ThemeToggle } from "@/components/ThemeToggle";

export async function SiteNav() {
  const me = await getProfile();
  return (
    <header className="sticky top-0 z-40 border-b border-line text-[var(--text-primary)] bg-[color-mix(in_srgb,var(--bg-canvas)_90%,transparent)] backdrop-blur-md">
      <nav className="mx-auto flex h-[73px] max-w-[1440px] items-center justify-between gap-4 px-5 md:px-10 xl:px-20" aria-label="Main">
        <Logo />
        <DesktopLinks />
        <div className="flex items-center gap-2 lg:gap-3">
          <div className="hidden items-center gap-2 sm:flex">
            <ThemeToggle />
            <Link href="/comfort" className="nav-circle" aria-label="Comfort and accessibility settings">
              <Accessibility />
            </Link>
          </div>
          <Link href="/help" className="inline-flex min-h-9 items-center gap-2 rounded-full bg-[var(--bg-support-subtle)] px-3 t-label-m text-[var(--text-support)] transition-colors hover:brightness-95">
            <LifeBuoy className="size-5" aria-hidden />
            <span className="hidden sm:inline">Get help now</span>
            <span className="sm:hidden">Help</span>
          </Link>
          {me ? (
            <Link href="/me" className="hidden items-center gap-2 rounded-full py-1 pl-1 pr-4 hover:bg-[var(--bg-subtle)] lg:inline-flex" aria-label={`My space, signed in as ${me.alias}`}>
              <span className="avatar bg-[var(--bg-peer-subtle)] text-[var(--text-peer)]">{me.alias.slice(0, 1)}</span>
              <span className="t-label-m">My space</span>
            </Link>
          ) : (
            <>
              <Link href="/sign-in" className="btn btn-secondary btn-s hidden lg:inline-flex">
                Sign in
              </Link>
              <Link href="/join" className="btn btn-primary btn-s hidden lg:inline-flex">
                Join Quip
              </Link>
            </>
          )}
          <MobileMenu member={!!me} />
        </div>
      </nav>
    </header>
  );
}
