import Link from "next/link";
import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, LifeBuoy, type LucideIcon } from "lucide-react";
import { hasSupabase } from "@/lib/config";

type Tone = "info" | "support" | "success" | "warning" | "danger";
const ICONS: Record<Tone, LucideIcon> = { info: Info, support: LifeBuoy, success: CheckCircle2, warning: AlertTriangle, danger: AlertTriangle };

export function Notice({ tone = "info", title, children, role }: { tone?: Tone; title?: string; children?: ReactNode; role?: "status" | "alert" }) {
  const Icon = ICONS[tone];
  return (
    <div className={`notice notice-${tone}`} role={role}>
      <Icon aria-hidden />
      <div className="grid gap-1">
        {title && <p className="t-label-l">{title}</p>}
        {children && <div className="t-body-s muted">{children}</div>}
      </div>
    </div>
  );
}

export function PreviewNotice() {
  if (hasSupabase) return null;
  return (
    <Notice tone="warning" title="Preview mode">
      Accounts and saving switch on once the database is connected. Everything else on this page works.
    </Notice>
  );
}

export function PageHeader({ title, lead, children }: { title: ReactNode; lead?: ReactNode; children?: ReactNode }) {
  return (
    <header className="grid gap-4 pb-8 pt-12 md:pt-16">
      <h1 className="t-h1 text-balance">{title}</h1>
      {lead && <p className="t-body-l muted max-w-[60ch] text-pretty">{lead}</p>}
      {children}
    </header>
  );
}

export function HelpBar() {
  return (
    <div className="flex flex-col gap-3 rounded-[var(--quip-radius-lg)] border border-[var(--border-support)] bg-[var(--bg-support-subtle)] p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-center gap-3 t-body-s">
        <LifeBuoy className="size-5 flex-none text-[var(--text-support)]" aria-hidden />
        <span>If you might be in danger, contact your local emergency number or a crisis line now.</span>
      </p>
      <Link href="/help" className="btn btn-support btn-s">
        Find help near you
      </Link>
    </div>
  );
}

export function EmptyState({ art, title, body, action }: { art?: string; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="grid justify-items-center gap-4 rounded-[var(--quip-radius-xl)] border border-dashed border-[var(--border-default)] px-6 py-12 text-center">
      {art && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={art} alt="" width={120} height={120} className="opacity-90" />
      )}
      <h2 className="t-title-l">{title}</h2>
      <p className="t-body-s muted max-w-sm">{body}</p>
      {action}
    </div>
  );
}

export function timeAgo(iso: string) {
  const s = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d} d ago`;
  return new Date(iso).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" });
}
