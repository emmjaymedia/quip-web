import type { Metadata } from "next";
import { getProfile } from "@/lib/auth";
import { peekAllowance } from "@/lib/allowance";
import { Chat } from "@/components/Chat";

export const metadata: Metadata = { title: "Talk to Quip" };

export default async function TalkPage({ searchParams }: PageProps<"/talk">) {
  const { q } = await searchParams;
  const me = await getProfile();
  const allowance = await peekAllowance(me?.id ?? null);
  const prefill = typeof q === "string" ? q.slice(0, 500) : undefined;
  return <Chat member={!!me} remaining={allowance.remaining} limit={allowance.limit} prefill={prefill} />;
}
