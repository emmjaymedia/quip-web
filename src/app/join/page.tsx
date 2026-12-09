import { redirect } from "next/navigation";
import { Info } from "lucide-react";
import { AuthForm } from "@/components/AuthForm";
import { AuthShell } from "@/components/AuthShell";
import { PreviewNotice } from "@/components/ui";
import { getProfile } from "@/lib/auth";

export const metadata = { title: "Join Quip" };

export default async function JoinPage({ searchParams }: PageProps<"/join">) {
  const { next } = await searchParams;
  const n = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/me";
  if (await getProfile()) redirect(n);
  return (
    <AuthShell step="Step 1 of 2" title="Join Quip" lead="We'll email you a sign-in link. No password to remember.">
      <PreviewNotice />
      <AuthForm intent="join" next={n} />
      <div className="flex gap-3 rounded-[var(--quip-radius-lg)] border border-[var(--border-brand)] bg-[var(--bg-brand-subtle)] p-4">
        <Info className="mt-0.5 size-5 flex-none text-[var(--text-brand)]" aria-hidden />
        <div className="grid gap-1">
          <p className="t-label-m">Why we ask your age</p>
          <p className="t-body-s muted">Quip is designed for adults. If you&apos;re under 18, we&apos;ll point you to services built for you.</p>
        </div>
      </div>
    </AuthShell>
  );
}
