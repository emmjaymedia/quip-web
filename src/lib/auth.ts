import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/supabase/admin";

export type Role = "member" | "moderator" | "admin";
export type Profile = {
  id: string;
  email: string | null;
  alias: string;
  role: Role;
  status: "active" | "suspended";
  created_at: string;
};

/** The signed-in user's profile, or null. Cached per request. */
export const getProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return null;
  const admin = db();
  if (!admin) return null;
  let { data: profile } = await admin
    .from("profiles")
    .select("id, alias, role, status, created_at")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile) {
    // Trigger should have created it; heal if not.
    const { data: alias } = await admin.rpc("new_alias");
    const ins = await admin
      .from("profiles")
      .insert({ id: user.id, alias: alias ?? `Quiet Friend ${user.id.slice(0, 4)}` })
      .select("id, alias, role, status, created_at")
      .single();
    profile = ins.data;
  }
  if (!profile) return null;
  return { ...profile, email: user.email ?? null } as Profile;
});

export async function requireMember(next = "/me") {
  const p = await getProfile();
  if (!p) redirect(`/join?next=${encodeURIComponent(next)}`);
  return p;
}

export async function requireActiveMember(next = "/me") {
  const p = await requireMember(next);
  if (p.status === "suspended") redirect("/me?suspended=1");
  return p;
}

export async function requireModerator() {
  const p = await getProfile();
  if (!p) redirect("/sign-in?next=/console");
  if (p.role !== "moderator" && p.role !== "admin") redirect("/");
  return p;
}

export const isStaff = (p: Profile | null) => !!p && (p.role === "moderator" || p.role === "admin");
