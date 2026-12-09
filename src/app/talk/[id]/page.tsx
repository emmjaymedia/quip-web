import { notFound } from "next/navigation";
import { requireMember } from "@/lib/auth";
import { peekAllowance } from "@/lib/allowance";
import { db } from "@/lib/supabase/admin";
import { Chat, type Msg } from "@/components/Chat";
import type { Mode } from "@/lib/config";

export const metadata = { title: "Your conversation" };

export default async function SavedChat({ params }: PageProps<"/talk/[id]">) {
  const { id } = await params;
  const me = await requireMember(`/talk/${id}`);
  const admin = db();
  if (!admin || !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data: convo } = await admin.from("conversations").select("id, mode").eq("id", id).eq("user_id", me.id).maybeSingle();
  if (!convo) notFound();
  const { data: rows } = await admin.from("messages").select("role, body").eq("conversation_id", id).order("created_at");
  const allowance = await peekAllowance(me.id);
  return (
    <Chat
      member
      conversationId={convo.id}
      initialMode={convo.mode as Mode}
      initial={(rows ?? []) as Msg[]}
      remaining={allowance.remaining}
      limit={allowance.limit}
    />
  );
}
