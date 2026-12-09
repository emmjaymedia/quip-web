"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireMember } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/supabase/admin";

export async function deleteConversation(form: FormData) {
  const me = await requireMember("/me");
  const id = String(form.get("id") ?? "");
  const admin = db();
  if (admin && z.uuid().safeParse(id).success) await admin.from("conversations").delete().eq("id", id).eq("user_id", me.id);
  revalidatePath("/me");
}

export type AppealState = null | { ok?: boolean; error?: string };

export async function submitAppeal(_: AppealState, form: FormData): Promise<AppealState> {
  const me = await requireMember("/me");
  const message = String(form.get("message") ?? "").trim();
  const actionId = String(form.get("action_id") ?? "");
  if (message.length < 10) return { error: "Tell us a little more (at least 10 characters)." };
  if (message.length > 1000) return { error: "Please keep it under 1,000 characters." };
  const admin = db();
  if (!admin) return { error: "Appeals switch on once the database is connected." };
  const { data: action } = z.uuid().safeParse(actionId).success
    ? await admin.from("moderation_actions").select("id").eq("id", actionId).eq("subject_id", me.id).maybeSingle()
    : { data: null };
  const { error } = await admin.from("appeals").insert({ user_id: me.id, action_id: action?.id ?? null, message });
  if (error) return { error: "That didn't send. Please try again." };
  revalidatePath("/me");
  return { ok: true };
}

export async function deleteAccount(_: unknown, form: FormData) {
  const me = await requireMember("/me");
  if (String(form.get("confirm") ?? "").trim().toUpperCase() !== "DELETE") return { error: "Type DELETE to confirm." };
  const admin = db();
  if (!admin) return { error: "Account deletion switches on once the database is connected." };
  // Posts stay readable as "A former member" (author set null); chats, lanterns and usage are deleted.
  await admin.from("conversations").delete().eq("user_id", me.id);
  await admin.from("lanterns").delete().eq("author_id", me.id);
  const { error } = await admin.auth.admin.deleteUser(me.id);
  if (error) return { error: "We couldn't delete your account. Please try again." };
  const supabase = await createClient();
  await supabase?.auth.signOut();
  redirect("/?deleted=1");
}
