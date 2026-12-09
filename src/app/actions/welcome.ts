"use server";

import { revalidatePath } from "next/cache";
import { requireMember } from "@/lib/auth";
import { db } from "@/lib/supabase/admin";

/** New members can draw a different alias during their first day. */
export async function redrawAlias(): Promise<{ alias?: string; error?: string }> {
  const me = await requireMember("/welcome");
  if (Date.now() - new Date(me.created_at).getTime() > 24 * 3600 * 1000) return { error: "Aliases are settled after your first day." };
  const admin = db();
  if (!admin) return { error: "Not available right now." };
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: alias } = await admin.rpc("new_alias");
    if (!alias) break;
    const { error } = await admin.from("profiles").update({ alias }).eq("id", me.id);
    if (!error) {
      revalidatePath("/", "layout");
      return { alias };
    }
  }
  return { error: "Couldn't draw a new one. Try again." };
}
