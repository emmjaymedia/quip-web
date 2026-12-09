import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { AuthShell } from "@/components/AuthShell";
import { PreviewNotice } from "@/components/ui";
import { getProfile } from "@/lib/auth";
import { LIMITS } from "@/lib/config";

export const metadata = { title: "Join free" };

export default async function JoinPage({ searchParams }: PageProps<"/join">) {
  const { next } = await searchParams;
  const n = typeof next === "string" && next.startsWith("/") ? next : "/me";
  if (await getProfile()) redirect(n);
  return (
    <AuthShell
      title={<>Join Quip. <em className="accent">It&apos;s free.</em></>}
      lead={`Get a private alias, ${LIMITS.memberRepliesPerDay} replies a day, saved chats and a voice in the rooms. No password, no real name.`}
    >
      <PreviewNotice />
      <AuthForm intent="join" next={n} />
    </AuthShell>
  );
}
