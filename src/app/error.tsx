"use client";
import Link from "next/link";
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="wrap reading grid gap-6 py-20">
      <h1 className="t-h1">Something went quiet on our side</h1>
      <p className="t-body-l muted">It&apos;s not you. Try again, and if it keeps happening, come back in a little while.</p>
      <div className="flex flex-wrap gap-2"><button className="btn btn-primary" onClick={reset}>Try again</button><Link href="/help" className="btn btn-support">Get help now</Link></div>
    </div>
  );
}
