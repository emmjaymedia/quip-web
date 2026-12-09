import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";
export default function NotFound() {
  return (
    <AuthShell title="This page has drifted off" lead="It may have been removed, or the link isn't quite right.">
      <div className="flex flex-wrap gap-2"><Link href="/" className="btn btn-primary">Go home</Link><Link href="/talk" className="btn btn-secondary">Talk to Quip</Link></div>
    </AuthShell>
  );
}
