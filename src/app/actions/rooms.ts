"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveMember, requireMember } from "@/lib/auth";
import { LIMITS, TOPICS } from "@/lib/config";
import { assessRisk, findPii, piiLabel } from "@/lib/screening";
import { db } from "@/lib/supabase/admin";

export type FormState = null | { error?: string; fields?: Record<string, string> };

const piiMessage = (hits: ReturnType<typeof findPii>) =>
  `To keep you anonymous, please take out ${hits.map((h) => piiLabel[h]).join(" and ")} before posting.`;

const Thread = z.object({
  topic: z.enum(TOPICS.map((t) => t.id) as [string, ...string[]]),
  title: z.string().trim().min(3, "Give it a short title (at least 3 characters).").max(LIMITS.threadTitleMax),
  body: z.string().trim().min(10, "Say a little more (at least 10 characters).").max(LIMITS.threadBodyMax),
  respond_by: z.enum(["anyone", "nobody"]),
});

export async function createThread(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireActiveMember("/rooms/new");
  const raw = { topic: String(form.get("topic") ?? ""), title: String(form.get("title") ?? ""), body: String(form.get("body") ?? ""), respond_by: String(form.get("respond_by") ?? "anyone") };
  const parsed = Thread.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the form.", fields: raw };
  const pii = findPii(`${parsed.data.title}\n${parsed.data.body}`);
  if (pii.length) return { error: piiMessage(pii), fields: raw };

  const admin = db();
  if (!admin) return { error: "Posting switches on once the database is connected.", fields: raw };
  const risk = assessRisk(`${parsed.data.title}\n${parsed.data.body}`);
  const held = risk === "urgent";
  const { data, error } = await admin
    .from("threads")
    .insert({ ...parsed.data, author_id: me.id, status: held ? "pending" : "published", flag_reason: held ? "risk" : null })
    .select("id")
    .single();
  if (error || !data) return { error: "That didn't post. Please try again.", fields: raw };
  revalidatePath("/rooms");
  redirect(held ? "/rooms/submitted?held=1" : `/rooms/${data.id}?posted=1`);
}

export async function createReply(_: FormState, form: FormData): Promise<FormState> {
  const threadId = String(form.get("thread_id") ?? "");
  const me = await requireActiveMember(`/rooms/${threadId}`);
  const body = String(form.get("body") ?? "").trim();
  if (body.length < 2) return { error: "Write a little more before sending.", fields: { body } };
  if (body.length > LIMITS.replyMax) return { error: "That's a bit long. Try trimming it.", fields: { body } };
  const pii = findPii(body);
  if (pii.length) return { error: piiMessage(pii), fields: { body } };
  const admin = db();
  if (!admin) return { error: "Replying switches on once the database is connected.", fields: { body } };
  const { data: thread } = await admin.from("threads").select("id, status, respond_by").eq("id", threadId).maybeSingle();
  if (!thread || thread.status !== "published") return { error: "This conversation is closed." };
  if (thread.respond_by === "nobody") return { error: "The author asked for no replies on this one." };
  const held = assessRisk(body) === "urgent";
  const { error } = await admin.from("replies").insert({ thread_id: threadId, author_id: me.id, body, status: held ? "pending" : "published" });
  if (error) return { error: "That didn't send. Please try again.", fields: { body } };
  revalidatePath(`/rooms/${threadId}`);
  return held ? { error: "Thanks. Your reply is with a moderator first because it mentions safety." } : null;
}

export async function hideThread(form: FormData) {
  const me = await requireMember("/rooms");
  const id = String(form.get("id") ?? "");
  const admin = db();
  if (admin && z.uuid().safeParse(id).success) {
    await admin.from("hidden_threads").upsert({ user_id: me.id, thread_id: id });
  }
  revalidatePath("/rooms");
  redirect("/rooms?hidden=1");
}

export async function deleteOwn(form: FormData) {
  const me = await requireMember("/me");
  const type = form.get("type") === "reply" ? "replies" : "threads";
  const id = String(form.get("id") ?? "");
  const back = String(form.get("back") ?? "/me");
  const admin = db();
  if (admin && z.uuid().safeParse(id).success) {
    await admin.from(type).update({ status: "removed" }).eq("id", id).eq("author_id", me.id);
  }
  revalidatePath("/rooms");
  revalidatePath("/me");
  redirect(back.startsWith("/") ? back : "/me");
}
