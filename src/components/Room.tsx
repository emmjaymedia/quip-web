import Link from "next/link";
import { Check, EyeOff, LifeBuoy } from "lucide-react";
import { wantOf } from "@/lib/config";
import { timeAgo } from "@/components/ui";

const TONES = [
  "bg-[var(--bg-peer-subtle)] text-[var(--text-peer)]",
  "bg-[var(--bg-brand-subtle)] text-[var(--text-brand)]",
  "bg-[var(--bg-accent-subtle)] text-[var(--text-accent)]",
];

/** Round initial for a thread alias; colour is stable per name. */
export function AliasAvatar({ alias, size = 36 }: { alias: string | null; size?: number }) {
  const name = alias ?? "Former member";
  const last = name.split(" ").filter((w) => /[a-z]/i.test(w)).pop() ?? name;
  const tone = TONES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];
  return (
    <span className={`grid flex-none place-items-center rounded-full t-label-s ${tone}`} style={{ width: size, height: size }} aria-hidden>
      {last.slice(0, 1).toUpperCase()}
    </span>
  );
}

export function WantsTag({ wants }: { wants: string }) {
  const w = wantOf(wants);
  return <span className={`tag ${w.tone} !px-2.5 !py-0.5 !text-xs`}>{w.tag}</span>;
}

export function Byline({ alias, when, prefix }: { alias: string | null; when: string; prefix?: string }) {
  return (
    <div className="flex items-center gap-3">
      <AliasAvatar alias={alias} />
      <div className="grid">
        <span className="t-label-m">{alias ?? "Former member"}</span>
        <span className="t-caption quiet">{prefix ? `${prefix} ` : ""}{timeAgo(when)}</span>
      </div>
    </div>
  );
}

const RULES = [
  "Be kind. Share experience, not verdicts.",
  "Keep it anonymous: no names, handles, places.",
  "No advice that could cause harm.",
  "Worried about someone? Report it, we’ll look.",
];

export function RoomRules() {
  return (
    <section className="card grid gap-4 p-5" aria-labelledby="rules30">
      <h2 id="rules30" className="t-title-m">The room in 30 seconds</h2>
      <ul className="grid gap-3">
        {RULES.map((r) => (
          <li key={r} className="flex gap-3 t-body-s muted">
            <Check className="mt-0.5 size-4 flex-none text-[var(--text-peer)]" aria-hidden /> {r}
          </li>
        ))}
      </ul>
      <Link href="/rules" className="t-label-m text-[var(--text-brand)] hover:underline">Read the full rules</Link>
    </section>
  );
}

export function NeedSomeone() {
  return (
    <section className="grid gap-3 rounded-[var(--quip-radius-xl)] border border-[var(--border-support)] bg-[var(--bg-support-subtle)] p-5">
      <h2 className="t-title-m">Need someone now?</h2>
      <p className="t-body-s muted">The room isn&apos;t monitored live. For urgent help, reach a person directly.</p>
      <Link href="/help" className="btn btn-support btn-s w-fit"><LifeBuoy /> Get help now</Link>
    </section>
  );
}

export function AnonymityNote() {
  return (
    <section className="grid gap-3 rounded-[var(--quip-radius-xl)] border border-[var(--border-brand)] bg-[var(--bg-brand-subtle)] p-5">
      <EyeOff className="size-5 text-[var(--text-brand)]" aria-hidden />
      <h2 className="t-title-m">How anonymity works here</h2>
      <p className="t-body-s muted">
        You get a new alias in every thread, so your posts can&apos;t be linked together. Other members never see your email. A small, audited staff team can see account links only to enforce the rules.
      </p>
    </section>
  );
}

export function YourActivity({ items }: { items: { id: string; title: string; status: string }[] }) {
  if (!items.length) return null;
  const label: Record<string, [string, string]> = {
    pending: ["In review", "tag-warning"],
    published: ["Published", "tag-peer"],
    hidden: ["Not published", "tag-danger"],
    removed: ["Removed", "tag-neutral"],
  };
  return (
    <section className="card grid gap-3 p-5" aria-labelledby="activity">
      <h2 id="activity" className="t-title-m">Your activity</h2>
      <ul className="grid gap-2">
        {items.map((t) => (
          <li key={t.id}>
            <Link href={`/rooms/${t.id}`} className="flex items-center gap-2 t-body-s hover:underline">
              <span className={`tag ${label[t.status]?.[1] ?? "tag-neutral"} !px-2 !py-0.5 !text-xs`}>{label[t.status]?.[0] ?? t.status}</span>
              <span className="line-clamp-1 muted">&ldquo;{t.title}&rdquo;</span>
            </Link>
          </li>
        ))}
      </ul>
      {items.some((i) => i.status === "pending") && <p className="t-caption quiet">Held for a moderator because it mentions safety.</p>}
    </section>
  );
}
