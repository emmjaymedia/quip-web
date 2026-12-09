import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { afterSignIn } from "@/lib/afterSignIn";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const rawNext = searchParams.get("next") ?? "/me";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/me";

  const supabase = await createClient();
  if (supabase) {
    if (code) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error && data.user) return NextResponse.redirect(`${origin}${await afterSignIn(data.user.id, next)}`);
    } else if (tokenHash && type) {
      const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
      if (!error && data.user) return NextResponse.redirect(`${origin}${await afterSignIn(data.user.id, next)}`);
    }
  }
  return NextResponse.redirect(`${origin}/sign-in?error=link`);
}
