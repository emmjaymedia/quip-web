import Link from "next/link";
import { LifeBuoy } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";

export const metadata = { title: "Thank you for sharing" };

export default async function Submitted({ searchParams }: PageProps<"/rooms/submitted">) {
  const { held } = await searchParams;
  return held ? (
    <AuthShell title="Thank you for trusting us with this" lead="A moderator will read your post before it goes up, because it sounds like you might be going through something really hard right now.">
      <div className="notice notice-support">
        <LifeBuoy aria-hidden />
        <div className="grid gap-3">
          <p className="t-body-m">If you&apos;re in danger or might act on thoughts of harming yourself, please reach out to someone now.</p>
          <Link href="/help" className="btn btn-support w-fit">Find a crisis line</Link>
        </div>
      </div>
      <Link href="/talk" className="btn btn-secondary">Talk to Quip while you wait</Link>
    </AuthShell>
  ) : (
    <AuthShell title="Shared. That took courage." lead="Your post is in the rooms. We'll keep it gentle.">
      <Link href="/rooms" className="btn btn-primary">Back to the rooms</Link>
    </AuthShell>
  );
}
