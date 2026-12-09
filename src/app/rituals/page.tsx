import Link from "next/link";
import { ArrowRight, Feather, Wind, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Rituals" };

const RITUALS = [
  { href: "/rituals/breathe", icon: Wind, title: "Breathe with me", time: "2 minutes", body: "Follow a slow, steady light: in for four, hold for four, out for four, hold for four.", tone: "bg-[var(--bg-brand-subtle)] text-[var(--text-brand)]" },
  { href: "/rituals/set-it-down", icon: Feather, title: "Set it down", time: "1 minute", body: "Write the thought that keeps circling, then watch it go. Nothing is saved, not even by us.", tone: "bg-[var(--bg-accent-subtle)] text-[var(--text-accent)]" },
  { href: "/lanterns", icon: Sparkles, title: "Light a lantern", time: "1 minute", body: "Send one line into the night sky. It drifts for a day while others send it warmth.", tone: "bg-[var(--bg-lamp-subtle)] text-[var(--text-lamp)]" },
];

export default function Rituals() {
  return (
    <div className="wrap pb-16">
      <PageHeader title={<>Small rituals for <em className="accent">heavy moments.</em></>} lead="When talking feels like too much, try one of these. Each takes a couple of minutes and asks nothing of you." />
      <ul className="grid gap-4 md:grid-cols-3 md:gap-6">
        {RITUALS.map((r) => (
          <li key={r.href}>
            <Link href={r.href} className="card card-link card-pad grid h-full content-start gap-4">
              <div className="flex items-center justify-between">
                <span className={`badge ${r.tone}`}><r.icon aria-hidden /></span>
                <span className="tag tag-neutral">{r.time}</span>
              </div>
              <h2 className="t-title-l">{r.title}</h2>
              <p className="t-body-s muted">{r.body}</p>
              <span className="mt-auto inline-flex items-center gap-2 pt-2 t-label-m text-[var(--text-brand)]">Begin <ArrowRight className="size-4" aria-hidden /></span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
