"use server";

import { z } from "zod";
import { getProfile } from "@/lib/auth";
import { db } from "@/lib/supabase/admin";

const Report = z.object({
  type: z.enum(["thread", "reply", "lantern"]),
  id: z.uuid(),
  reason: z.enum(["risk", "harassment", "personal_info", "spam", "other"]),
  note: z.string().max(500).optional(),
});

export async function reportContent(_: unknown, form: FormData) {
  const parsed = Report.safeParse({
    type: form.get("type"),
    id: form.get("id"),
    reason: form.get("reason"),
    note: (form.get("note") as string) || undefined,
  });
  if (!parsed.success) return { ok: false, message: "Please choose a reason." };
  const admin = db();
  if (!admin) return { ok: true, message: "Thanks. Reports are saved once the database is connected." };
  const me = await getProfile();
  const { error } = await admin.from("reports").insert({
    reporter_id: me?.id ?? null,
    target_type: parsed.data.type,
    target_id: parsed.data.id,
    reason: parsed.data.reason,
    note: parsed.data.note ?? null,
  });
  if (error) return { ok: false, message: "That didn't send. Please try again." };
  return { ok: true, message: "Thank you. A moderator will look at this." };
}
