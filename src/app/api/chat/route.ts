import { NextResponse } from "next/server";
import { z } from "zod";
import { getProfile } from "@/lib/auth";
import { reserveReply } from "@/lib/allowance";
import { LIMITS } from "@/lib/config";
import { assessRisk } from "@/lib/screening";
import { SUPPORT_REPLY, scriptedReply } from "@/lib/scripts";
import { db } from "@/lib/supabase/admin";

const Body = z.object({
  conversationId: z.uuid().nullish(),
  mode: z.enum(["listen", "think", "calm"]),
  message: z.string().trim().min(1).max(LIMITS.messageMax),
  turn: z.number().int().min(0).max(500),
});

async function save(userId: string, conversationId: string | null | undefined, mode: string, rows: { role: string; body: string }[]) {
  const admin = db();
  if (!admin) return conversationId ?? null;
  let id = conversationId ?? null;
  if (id) {
    const { data } = await admin.from("conversations").select("id").eq("id", id).eq("user_id", userId).maybeSingle();
    if (!data) id = null;
  }
  if (!id) {
    const title = rows[0].body.replace(/\s+/g, " ").slice(0, 60) + (rows[0].body.length > 60 ? "…" : "");
    const { data } = await admin.from("conversations").insert({ user_id: userId, mode, title }).select("id").single();
    id = data?.id ?? null;
  } else {
    await admin.from("conversations").update({ updated_at: new Date().toISOString(), mode }).eq("id", id);
  }
  if (id) await admin.from("messages").insert(rows.map((r) => ({ ...r, conversation_id: id })));
  return id;
}

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { mode, message, turn, conversationId } = parsed.data;
  const me = await getProfile();
  if (me?.status === "suspended") return NextResponse.json({ error: "suspended" }, { status: 403 });

  const risk = assessRisk(message);
  if (risk !== "none") {
    // Support replies never spend the allowance.
    const reply = SUPPORT_REPLY[risk];
    const id = me ? await save(me.id, conversationId, mode, [{ role: "you", body: message }, { role: "support", body: reply }]) : null;
    return NextResponse.json({ kind: "support", risk, reply, conversationId: id });
  }

  const allowance = await reserveReply(me?.id ?? null);
  if (!allowance.ok) {
    return NextResponse.json({ kind: "gate", member: allowance.member, remaining: 0, limit: allowance.limit });
  }

  const reply = scriptedReply(mode, message, turn);
  const id = me ? await save(me.id, conversationId, mode, [{ role: "you", body: message }, { role: "quip", body: reply }]) : null;
  return NextResponse.json({ kind: "reply", reply, remaining: allowance.remaining, limit: allowance.limit, member: allowance.member, conversationId: id });
}
