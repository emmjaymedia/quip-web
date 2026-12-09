import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { LIMITS } from "@/lib/config";
import { db } from "@/lib/supabase/admin";

const COOKIE = "quip_g";
const secret = () => process.env.QUIP_COOKIE_SECRET || "quip-preview-secret-change-me";
const today = () => new Date().toISOString().slice(0, 10);

function sign(v: string) {
  return createHmac("sha256", secret()).update(v).digest("base64url");
}

async function readGuest(): Promise<number> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return 0;
  const [day, count, sig] = raw.split(".");
  if (!day || !count || !sig) return 0;
  const expected = sign(`${day}.${count}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return LIMITS.guestReplies; // tampered: treat as used
  return day === today() ? Number(count) || 0 : 0;
}

async function writeGuest(count: number) {
  const v = `${today()}.${count}`;
  (await cookies()).set(COOKIE, `${v}.${sign(v)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
}

export type Allowance = { ok: boolean; remaining: number; limit: number; member: boolean };

/** Spends one reply if available. Guests: signed cookie. Members: atomic DB counter. */
export async function reserveReply(userId: string | null): Promise<Allowance> {
  if (!userId) {
    const used = await readGuest();
    if (used >= LIMITS.guestReplies) return { ok: false, remaining: 0, limit: LIMITS.guestReplies, member: false };
    await writeGuest(used + 1);
    return { ok: true, remaining: LIMITS.guestReplies - used - 1, limit: LIMITS.guestReplies, member: false };
  }
  const admin = db();
  if (!admin) return { ok: true, remaining: LIMITS.memberRepliesPerDay, limit: LIMITS.memberRepliesPerDay, member: true };
  const { data, error } = await admin.rpc("reserve_reply", { p_user: userId, p_limit: LIMITS.memberRepliesPerDay });
  if (error) throw error;
  const used = Number(data ?? 0);
  const ok = used > 0;
  return {
    ok,
    remaining: ok ? LIMITS.memberRepliesPerDay - used : 0,
    limit: LIMITS.memberRepliesPerDay,
    member: true,
  };
}

export async function peekAllowance(userId: string | null): Promise<Allowance> {
  if (!userId) {
    const used = await readGuest();
    return { ok: used < LIMITS.guestReplies, remaining: Math.max(0, LIMITS.guestReplies - used), limit: LIMITS.guestReplies, member: false };
  }
  const admin = db();
  if (!admin) return { ok: true, remaining: LIMITS.memberRepliesPerDay, limit: LIMITS.memberRepliesPerDay, member: true };
  const { data } = await admin.from("reply_usage").select("count").eq("user_id", userId).eq("day", today()).maybeSingle();
  const used = data?.count ?? 0;
  return { ok: used < LIMITS.memberRepliesPerDay, remaining: Math.max(0, LIMITS.memberRepliesPerDay - used), limit: LIMITS.memberRepliesPerDay, member: true };
}
