import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";

export const metadata = { title: "Check your email" };

export default async function CheckEmail({ searchParams }: PageProps<"/check-email">) {
  const { email } = await searchParams;
  return (
    <AuthShell title="Check your email" lead={<>We sent a link to <strong className="text-ink">{typeof email === "string" ? email : "your inbox"}</strong>. It works once and expires in an hour.</>}>
      <ul className="grid gap-3 t-body-s muted">
        <li>Can&apos;t see it? Look in spam or promotions.</li>
        <li>Open the link on this device to stay signed in here.</li>
      </ul>
      <Link href="/sign-in" className="btn btn-secondary">Send a new link</Link>
    </AuthShell>
  );
}
