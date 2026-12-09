import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";

export const metadata = { title: "Quip is for adults" };

export default function UnderEighteen() {
  return (
    <AuthShell
      title="Quip is for adults, for now"
      lead="We're not able to offer accounts to anyone under 18 yet. That's about keeping you safe, not about you."
    >
      <p className="t-body-m">
        If you want to talk to someone, there are free services made for young people in most countries. You can find one near you in under a minute.
      </p>
      <div className="flex flex-wrap gap-2">
        <Link href="/help" className="btn btn-support">Find support near you</Link>
        <Link href="/rituals/breathe" className="btn btn-secondary">Breathe with me</Link>
      </div>
    </AuthShell>
  );
}
