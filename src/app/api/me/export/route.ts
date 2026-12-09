import { NextResponse } from "next/server";
import { getProfile } from "@/lib/auth";
import { db } from "@/lib/supabase/admin";

/** Everything Quip holds about the signed-in member, as JSON. */
export async function GET() {
  const me = await getProfile();
  if (!me) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const admin = db();
  if (!admin) return NextResponse.json({ error: "Database not connected" }, { status: 503 });
  const [convos, threads, replies, lanterns, appeals] = await Promise.all([
    admin.from("conversations").select("id, mode, title, created_at, messages(role, body, created_at)").eq("user_id", me.id),
    admin.from("threads").select("id, topic, title, body, status, created_at").eq("author_id", me.id),
    admin.from("replies").select("id, thread_id, body, status, created_at").eq("author_id", me.id),
    admin.from("lanterns").select("id, body, status, created_at").eq("author_id", me.id),
    admin.from("appeals").select("id, message, status, decision_note, created_at").eq("user_id", me.id),
  ]);
  const body = {
    exported_at: new Date().toISOString(),
    account: { alias: me.alias, email: me.email, joined: me.created_at },
    conversations: convos.data ?? [],
    room_posts: threads.data ?? [],
    room_replies: replies.data ?? [],
    lanterns: lanterns.data ?? [],
    appeals: appeals.data ?? [],
  };
  return new NextResponse(JSON.stringify(body, null, 2), {
    headers: {
      "content-type": "application/json",
      "content-disposition": `attachment; filename="quip-export-${new Date().toISOString().slice(0, 10)}.json"`,
      "cache-control": "no-store",
    },
  });
}
