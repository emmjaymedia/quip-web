import "server-only";
import { db } from "@/lib/supabase/admin";

/** Brand-new members meet their alias first; everyone else goes straight on. */
export async function afterSignIn(userId: string, next: string) {
  const admin = db();
  if (!admin) return next;
  const { data } = await admin.from("profiles").select("created_at").eq("id", userId).maybeSingle();
  const isNew = data && Date.now() - new Date(data.created_at).getTime() < 30 * 60 * 1000;
  return isNew ? `/welcome?next=${encodeURIComponent(next)}` : next;
}
