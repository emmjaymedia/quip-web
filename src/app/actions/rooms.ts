"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveMember, requireMember } from "@/lib/auth";
import { LIMITS } from "@/lib/config";
import { findPii, piiLabel } from "@/lib/screening";
import { vetContent } from "@/lib/moderation";
import { db } from "@/lib/supabase/admin";

export type FormState = null | { error?: string; ok?: boolean; fields?: Record<string, string> };

const piiMessage = (hits: ReturnType<typeof findPii>) =>
  `To keep you anonymous, please take out ${hits.map((h) => piiLabel[h]).join(" and ")} before posting.`;

const Thread = z.object({
  wants: z.enum(["listening", "perspectives", "ideas"], { error: "Choose what kind of response would help." }),
  title: z.string().trim().min(3, "Give it a short title (at least 3 characters).").max(LIMITS.threadTitleMax),
  body: z.string().trim().min(10, "Say a little more (at least 10 characters).").max(LIMITS.threadBodyMax),
});

export async function createThread(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireActiveMember("/rooms/new");
  const raw = { wants: String(form.get("wants") ?? ""), title: String(form.get("title") ?? ""), body: String(form.get("body") ?? "") };
  const parsed = Thread.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the form.", fields: raw };
  const pii = findPii(`${parsed.data.title}\n${parsed.data.body}`);
  if (pii.length) return { error: piiMessage(pii), fields: raw };

  const admin = db();
  if (!admin) return { error: "Posting switches on once the database is connected.", fields: raw };
  const verdict = await vetContent("thread", `${parsed.data.title}\n${parsed.data.body}`);
  const { data, error } = await admin
    .from("threads")
    .insert({ ...parsed.data, author_id: me.id, status: verdict.status, flag_reason: verdict.reason })
    .select("id")
    .single();
  if (error || !data) return { error: "That didn't send. Please try again.", fields: raw };
  const { data: alias } = await admin.rpc("thread_alias", { p_thread: data.id, p_user: me.id });
  if (alias) await admin.from("threads").update({ author_alias: alias }).eq("id", data.id);
  revalidatePath("/rooms");
  redirect(verdict.status === "published" ? `/rooms/${data.id}?posted=1` : `/rooms/submitted?id=${data.id}&care=1`);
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
  const { data: thread } = await admin.from("threads").select("id, status").eq("id", threadId).maybeSingle();
  if (!thread || thread.status !== "published") return { error: "This conversation is closed." };
  const { data: alias } = await admin.rpc("thread_alias", { p_thread: threadId, p_user: me.id });
  const verdict = await vetContent("reply", body);
  const held = verdict.status === "pending";
  const { error } = await admin.from("replies").insert({ thread_id: threadId, author_id: me.id, author_alias: alias, body, status: verdict.status });
  if (error) return { error: "That didn't send. Please try again.", fields: { body } };
  revalidatePath(`/rooms/${threadId}`);
  return held ? { ok: true, error: "Thanks. Your reply is with a moderator first because it mentions safety." } : { ok: true };
}

async function toggle(table: "thread_support" | "reply_helpful", key: "thread_id" | "reply_id", id: string, userId: string) {
  const admin = db();
  if (!admin || !z.uuid().safeParse(id).success) return;
  const { data } = await admin.from(table).select(key).eq(key, id).eq("user_id", userId).maybeSingle();
  if (data) await admin.from(table).delete().eq(key, id).eq("user_id", userId);
  else await admin.from(table).insert({ [key]: id, user_id: userId });
}

export async function toggleSupport(form: FormData) {
  const id = String(form.get("id") ?? "");
  const me = await requireMember(`/rooms/${id}`);
  await toggle("thread_support", "thread_id", id, me.id);
  revalidatePath("/rooms");
  revalidatePath(`/rooms/${id}`);
}

export async function toggleHelpful(form: FormData) {
  const id = String(form.get("id") ?? "");
  const thread = String(form.get("thread_id") ?? "");
  const me = await requireMember(`/rooms/${thread}`);
  await toggle("reply_helpful", "reply_id", id, me.id);
  revalidatePath(`/rooms/${thread}`);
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
