"use server";

import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getProfile, requireActiveMember } from "@/lib/auth";
import { LIMITS } from "@/lib/config";
import { findPii, piiLabel } from "@/lib/screening";
import { vetContent } from "@/lib/moderation";
import { db } from "@/lib/supabase/admin";

export type LanternState = null | { ok?: boolean; error?: string; held?: boolean; body?: string };

export async function lightLantern(_: LanternState, form: FormData): Promise<LanternState> {
  const me = await requireActiveMember("/lanterns");
  const body = String(form.get("body") ?? "").replace(/\s+/g, " ").trim();
  if (body.length < 2) return { error: "Write a few words first.", body };
  if (body.length > LIMITS.lanternMax) return { error: `Keep it to ${LIMITS.lanternMax} characters.`, body };
  const pii = findPii(body);
  if (pii.length) return { error: `Lanterns are anonymous, so please take out ${pii.map((p) => piiLabel[p]).join(" and ")}.`, body };
  const admin = db();
  if (!admin) return { error: "Lanterns switch on once the database is connected.", body };
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { count } = await admin.from("lanterns").select("id", { count: "exact", head: true }).eq("author_id", me.id).gte("created_at", since);
  if ((count ?? 0) >= LIMITS.lanternsPerDay) return { error: "You've lit your lantern for today. Come back tomorrow.", body };
  const verdict = await vetContent("lantern", body);
  const held = verdict.status === "pending";
  const { error } = await admin.from("lanterns").insert({ author_id: me.id, body, status: held ? "pending" : "lit" });
  if (error) return { error: "That didn't light. Please try again.", body };
  revalidatePath("/lanterns");
  return { ok: true, held };
}

export async function sendWarmth(form: FormData) {
  const id = String(form.get("id") ?? "");
  if (!z.uuid().safeParse(id).success) return;
  const admin = db();
  if (!admin) return;
  const me = await getProfile();
  let key = me?.id;
  if (!key) {
    const jar = await cookies();
    key = jar.get("quip_wk")?.value;
    if (!key) {
      key = randomUUID();
      jar.set("quip_wk", key, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
    }
    key = `g:${key}`;
  }
  await admin.from("warmth").upsert({ lantern_id: id, giver_key: key }, { ignoreDuplicates: true });
  revalidatePath("/lanterns");
}
