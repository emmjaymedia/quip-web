import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";
import { CodeForm } from "@/components/CodeForm";

export const metadata = { title: "Check your email" };

export default async function CheckEmail({ searchParams }: PageProps<"/check-email">) {
  const { email, next } = await searchParams;
  const addr = typeof email === "string" ? email : "";
  const n = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/me";
  return (
    <AuthShell
      step="Step 2 of 2" title="Check your email"
      lead={<>We sent a sign-in email to <strong className="text-ink">{addr || "your inbox"}</strong>. Tap the button in it, or type the code here. Both work once and expire in an hour.</>}
      art="/illustrations/lanterns.svg"
    >
      {addr && <CodeForm email={addr} next={n} />}
      <div className="grid gap-2 t-body-s muted">
        <p>Can&apos;t see it? Look in spam or promotions.</p>
        <p><Link href={`/sign-in?next=${encodeURIComponent(n)}`} className="text-[var(--text-brand)] underline">Send a new email</Link></p>
      </div>
    </AuthShell>
  );
}
