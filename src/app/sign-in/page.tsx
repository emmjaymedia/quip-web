import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { AuthShell } from "@/components/AuthShell";
import { Notice, PreviewNotice } from "@/components/ui";
import { getProfile } from "@/lib/auth";

export const metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const { next, error } = await searchParams;
  const n = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/me";
  if (await getProfile()) redirect(n);
  return (
    <AuthShell title="Welcome back" lead="We'll email you a link and a code. Use either one.">
      <PreviewNotice />
      {error === "link" && (
        <Notice tone="warning" title="That link didn't work">
          Sign-in links work once and expire after an hour. Request a fresh one below.
        </Notice>
      )}
      <AuthForm intent="sign-in" next={n} />
    </AuthShell>
  );
}
