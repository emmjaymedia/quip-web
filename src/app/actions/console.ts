"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireModerator } from "@/lib/auth";
import { db } from "@/lib/supabase/admin";

const TABLE = { thread: "threads", reply: "replies", lantern: "lanterns" } as const;
type Target = keyof typeof TABLE;

const Op = z.object({
  type: z.enum(["thread", "reply", "lantern"]),
  id: z.uuid(),
  op: z.enum(["approve", "hide", "remove"]),
  report_id: z.uuid().optional(),
  note: z.string().max(500).optional(),
});

/** Approve, hide or remove a piece of content; resolves the linked report and writes the audit log. */
export async function moderate(form: FormData) {
  const mod = await requireModerator();
  const p = Op.safeParse({
    type: form.get("type"),
    id: form.get("id"),
    op: form.get("op"),
    report_id: form.get("report_id") || undefined,
    note: (form.get("note") as string) || undefined,
  });
  const admin = db();
  if (!p.success || !admin) return;
  const { type, id, op, report_id, note } = p.data;
  const status = op === "approve" ? (type === "lantern" ? "lit" : "published") : op === "hide" ? "hidden" : type === "lantern" ? "hidden" : "removed";
  const patch: Record<string, string> = { status };
  // A lantern's 24 hours start when it rises, not when it was written.
  if (type === "lantern" && op === "approve") patch.expires_at = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
  const { data: row } = await admin.from(TABLE[type as Target]).update(patch).eq("id", id).select("author_id").maybeSingle();
  await admin.from("moderation_actions").insert({ actor_id: mod.id, subject_id: row?.author_id ?? null, target_type: type, target_id: id, action: `${op}_${type}`, note: note ?? null });
  if (report_id) await admin.from("reports").update({ status: op === "approve" ? "dismissed" : "actioned", resolved_by: mod.id, resolved_at: new Date().toISOString() }).eq("id", report_id);
  revalidatePath("/console");
}

export async function dismissReport(form: FormData) {
  const mod = await requireModerator();
  const id = String(form.get("report_id") ?? "");
  const admin = db();
  if (!admin || !z.uuid().safeParse(id).success) return;
  await admin.from("reports").update({ status: "dismissed", resolved_by: mod.id, resolved_at: new Date().toISOString() }).eq("id", id);
  await admin.from("moderation_actions").insert({ actor_id: mod.id, target_type: "report", target_id: id, action: "dismiss_report" });
  revalidatePath("/console");
}

export async function setSuspended(form: FormData) {
  const mod = await requireModerator();
  const subject = String(form.get("subject_id") ?? "");
  const on = form.get("on") === "1";
  const admin = db();
  if (!admin || !z.uuid().safeParse(subject).success || subject === mod.id) return;
  await admin.from("profiles").update({ status: on ? "suspended" : "active" }).eq("id", subject);
  await admin.from("moderation_actions").insert({ actor_id: mod.id, subject_id: subject, target_type: "profile", target_id: subject, action: on ? "suspend_account" : "restore_account", note: (form.get("note") as string) || null });
  revalidatePath("/console");
}

export async function decideAppeal(form: FormData) {
  const mod = await requireModerator();
  const id = String(form.get("appeal_id") ?? "");
  const decision = form.get("decision") === "overturned" ? "overturned" : "upheld";
  const note = String(form.get("note") ?? "").slice(0, 500) || null;
  const admin = db();
  if (!admin || !z.uuid().safeParse(id).success) return;
  const { data: appeal } = await admin.from("appeals").select("user_id").eq("id", id).maybeSingle();
  if (!appeal || appeal.user_id === mod.id) return; // nobody reviews their own appeal
  await admin.from("appeals").update({ status: decision, decision_note: note, decided_by: mod.id, decided_at: new Date().toISOString() }).eq("id", id);
  if (decision === "overturned") await admin.from("profiles").update({ status: "active" }).eq("id", appeal.user_id);
  await admin.from("moderation_actions").insert({ actor_id: mod.id, subject_id: appeal.user_id, target_type: "appeal", target_id: id, action: `appeal_${decision}`, note });
  revalidatePath("/console");
}
