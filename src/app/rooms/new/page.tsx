import Link from "next/link";
import { requireActiveMember } from "@/lib/auth";
import { NewThreadForm } from "@/components/ThreadForms";
import { PageHeader, PreviewNotice } from "@/components/ui";

export const metadata = { title: "Share something" };

export default async function NewThread() {
  const me = await requireActiveMember("/rooms/new");
  return (
    <div className="wrap reading pb-16">
      <PageHeader title="Share something" lead={<>You&apos;ll post as <strong className="text-ink">{me.alias}</strong>. Nobody can see who you really are.</>} />
      <div className="grid gap-6">
        <PreviewNotice />
        <NewThreadForm />
        <p className="t-caption quiet">Posts that mention someone being in danger go to a moderator first. <Link href="/rules" className="underline">Room rules</Link></p>
      </div>
    </div>
  );
}
