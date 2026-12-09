"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { SITE_URL } from "@/lib/config";
import { afterSignIn } from "@/lib/afterSignIn";
import { createClient } from "@/lib/supabase/server";

const safeNext = (n: unknown) => (typeof n === "string" && n.startsWith("/") && !n.startsWith("//") ? n : "/me");

export async function sendMagicLink(_: unknown, form: FormData) {
  const intent = form.get("intent") === "join" ? "join" : "sign-in";
  const email = z.email().safeParse(String(form.get("email") ?? "").trim());
  if (!email.success) return { error: "Please enter a valid email address." };
  if (intent === "join") {
    if (form.get("adult") !== "on") redirect("/under-18");
    if (form.get("rules") !== "on") return { error: "Please agree to the community rules to join." };
  }
  const supabase = await createClient();
  if (!supabase) return { error: "Sign-in isn't switched on yet. The database still needs connecting." };
  const next = safeNext(form.get("next"));
  const { error } = await supabase.auth.signInWithOtp({
    email: email.data,
    options: {
      emailRedirectTo: `${SITE_URL}/auth/callback?next=${encodeURIComponent(next)}`,
      shouldCreateUser: intent === "join",
    },
  });
  if (error) {
    if (/signups? not allowed|user not found/i.test(error.message)) return { error: "We couldn't find that account. Try joining instead." };
    if (/rate/i.test(error.message)) return { error: "Too many sign-in emails were sent recently. Please wait a few minutes, then try again. Check your inbox: an earlier link may still work." };
    return { error: "We couldn't send the link. Please try again." };
  }
  redirect(`/check-email?email=${encodeURIComponent(email.data)}&next=${encodeURIComponent(next)}`);
}

export async function verifyCode(_: unknown, form: FormData) {
  const email = z.email().safeParse(String(form.get("email") ?? "").trim());
  const token = String(form.get("code") ?? "").replace(/\D/g, "");
  if (!email.success) return { error: "Something went wrong. Please request a new email." };
  if (token.length < 6) return { error: "Enter the code from your email." };
  const supabase = await createClient();
  if (!supabase) return { error: "Sign-in isn't switched on yet." };
  const { data, error } = await supabase.auth.verifyOtp({ email: email.data, token, type: "email" });
  if (error || !data.user) return { error: "That code didn't work. It may have expired, so check for a newer email or request a fresh one." };
  redirect(await afterSignIn(data.user.id, safeNext(form.get("next"))));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase?.auth.signOut();
  redirect("/");
}
