import Link from "next/link";
import { requireModerator } from "@/lib/auth";
import { db } from "@/lib/supabase/admin";
import { decideAppeal, dismissReport, moderate, setSuspended } from "@/app/actions/console";
import { EmptyState, timeAgo } from "@/components/ui";

export const metadata = { title: "Moderation console", robots: { index: false } };

const TABS = [
  ["reports", "Reports"],
  ["held", "Waiting for review"],
  ["appeals", "Appeals"],
  ["audit", "Audit log"],
] as const;
const REASON: Record<string, string> = { risk: "Someone may be at risk", harassment: "Harassment", personal_info: "Personal details", spam: "Spam", other: "Other" };
const TABLE = { thread: "threads", reply: "replies", lantern: "lanterns" } as const;

type Item = { id: string; type: keyof typeof TABLE; text: string; status: string; author_id: string | null; alias: string | null; authorStatus: string | null };

async function loadTargets(refs: { type: string; id: string }[]) {
  const admin = db()!;
  const out = new Map<string, Item>();
  for (const type of Object.keys(TABLE) as (keyof typeof TABLE)[]) {
    const ids = refs.filter((r) => r.type === type).map((r) => r.id);
    if (!ids.length) continue;
    const author = `author:profiles!${TABLE[type]}_author_id_fkey(alias, status)`;
    const cols = type === "thread" ? `id, title, body, status, author_id, ${author}` : `id, body, status, author_id, ${author}`;
    const { data } = await admin.from(TABLE[type]).select(cols).in("id", ids);
    for (const r of (data ?? []) as unknown as { id: string; title?: string; body: string; status: string; author_id: string | null; author: { alias: string; status: string } | null }[]) {
      out.set(r.id, { id: r.id, type, text: r.title ? `${r.title}\n\n${r.body}` : r.body, status: r.status, author_id: r.author_id, alias: r.author?.alias ?? null, authorStatus: r.author?.status ?? null });
    }
  }
  return out;
}

function ItemCard({ item, reportId }: { item: Item; reportId?: string }) {
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2 t-caption quiet">
        <span className="tag tag-neutral">{item.type}</span>
        <span>{item.alias ?? "Former member"}</span>
        <span>· now {item.status}</span>
        {item.type === "thread" && <Link className="underline" href={`/rooms/${item.id}`}>open</Link>}
      </div>
      <p className="block max-h-48 overflow-auto whitespace-pre-wrap p-4 t-body-s">{item.text}</p>
      <div className="flex flex-wrap gap-2">
        {(["approve", "hide", "remove"] as const).map((op) => (
          <form key={op} action={moderate}>
            <input type="hidden" name="type" value={item.type} />
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="op" value={op} />
            {reportId && <input type="hidden" name="report_id" value={reportId} />}
            <button className={`btn btn-s ${op === "approve" ? "btn-secondary" : op === "hide" ? "btn-secondary" : "btn-danger"}`}>
              {op === "approve" ? "Publish" : op === "hide" ? "Hide" : "Remove"}
            </button>
          </form>
        ))}
        {item.author_id && (
          <form action={setSuspended}>
            <input type="hidden" name="subject_id" value={item.author_id} />
            <input type="hidden" name="on" value={item.authorStatus === "suspended" ? "0" : "1"} />
            <button className="btn btn-ghost btn-s">{item.authorStatus === "suspended" ? "Restore author" : "Suspend author"}</button>
          </form>
        )}
      </div>
    </div>
  );
}

export default async function ConsolePage({ searchParams }: PageProps<"/console">) {
  const me = await requireModerator();
  const { tab: raw } = await searchParams;
  const tab = TABS.some(([t]) => t === raw) ? (raw as string) : "reports";
  const admin = db()!;

  const { count: openReports } = await admin.from("reports").select("id", { count: "exact", head: true }).eq("status", "open");

  let body: React.ReactNode = null;

  if (tab === "reports") {
    const { data } = await admin.from("reports").select("id, target_type, target_id, reason, note, created_at").eq("status", "open").order("reason", { ascending: false }).order("created_at").limit(30);
    const reports = (data ?? []).sort((a, b) => Number(b.reason === "risk") - Number(a.reason === "risk"));
    const targets = await loadTargets(reports.map((r) => ({ type: r.target_type, id: r.target_id })));
    body = reports.length === 0 ? <EmptyState title="No open reports" body="The rooms are calm. Check back soon." /> : (
      <ul className="grid gap-4">
        {reports.map((r) => {
          const item = targets.get(r.target_id);
          return (
            <li key={r.id} className={`card grid gap-4 p-5 ${r.reason === "risk" ? "border-[var(--border-support)]" : ""}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`tag ${r.reason === "risk" ? "tag-support" : "tag-warning"}`}>{REASON[r.reason]}</span>
                <span className="t-caption quiet">{timeAgo(r.created_at)}</span>
              </div>
              {r.note && <p className="t-body-s"><span className="t-label-m">Reporter note:</span> {r.note}</p>}
              {item ? <ItemCard item={item} reportId={r.id} /> : <p className="t-body-s muted">Content no longer exists.</p>}
              <form action={dismissReport}><input type="hidden" name="report_id" value={r.id} /><button className="btn btn-ghost btn-s">Dismiss report</button></form>
            </li>
          );
        })}
      </ul>
    );
  }

  if (tab === "held") {
    const [t, r, l] = await Promise.all([
      admin.from("threads").select("id").eq("status", "pending").limit(30),
      admin.from("replies").select("id").eq("status", "pending").limit(30),
      admin.from("lanterns").select("id").eq("status", "pending").limit(30),
    ]);
    const refs = [...(t.data ?? []).map((x) => ({ type: "thread", id: x.id })), ...(r.data ?? []).map((x) => ({ type: "reply", id: x.id })), ...(l.data ?? []).map((x) => ({ type: "lantern", id: x.id }))];
    const items = [...(await loadTargets(refs)).values()];
    body = items.length === 0 ? <EmptyState title="Nothing waiting" body="Posts that mention someone being in danger wait here for a person to read first." /> : (
      <ul className="grid gap-4">{items.map((i) => <li key={i.id} className="card p-5"><ItemCard item={i} /></li>)}</ul>
    );
  }

  if (tab === "appeals") {
    const { data } = await admin.from("appeals").select("id, user_id, message, created_at, user:profiles!appeals_user_id_fkey(alias)").eq("status", "open").order("created_at").limit(30);
    const appeals = (data ?? []) as unknown as { id: string; user_id: string; message: string; created_at: string; user: { alias: string } | null }[];
    body = appeals.length === 0 ? <EmptyState title="No open appeals" body="Appeals from members land here. You can't review your own." /> : (
      <ul className="grid gap-4">
        {appeals.map((a) => (
          <li key={a.id} className="card grid gap-3 p-5">
            <p className="t-caption quiet">{a.user?.alias ?? "Member"} · {timeAgo(a.created_at)}</p>
            <p className="t-body-m whitespace-pre-wrap">{a.message}</p>
            {a.user_id === me.id ? <p className="t-caption quiet">Your own appeal. Another moderator must decide.</p> : (
              <form action={decideAppeal} className="grid gap-2">
                <input type="hidden" name="appeal_id" value={a.id} />
                <label className="field"><span>Note to member</span><input name="note" className="input" maxLength={500} /></label>
                <div className="flex gap-2">
                  <button name="decision" value="overturned" className="btn btn-secondary btn-s">Overturn</button>
                  <button name="decision" value="upheld" className="btn btn-ghost btn-s">Uphold</button>
                </div>
              </form>
            )}
          </li>
        ))}
      </ul>
    );
  }

  if (tab === "audit") {
    const { data } = await admin.from("moderation_actions").select("id, action, target_type, note, created_at, actor:profiles!moderation_actions_actor_id_fkey(alias)").order("created_at", { ascending: false }).limit(100);
    const rows = (data ?? []) as unknown as { id: string; action: string; target_type: string; note: string | null; created_at: string; actor: { alias: string } | null }[];
    body = (
      <div className="card overflow-x-auto">
        <table className="w-full t-body-s">
          <thead><tr className="border-b border-line text-left t-label-s quiet"><th className="p-3">When</th><th className="p-3">Who</th><th className="p-3">Action</th><th className="p-3">Note</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-line last:border-0">
                <td className="whitespace-nowrap p-3">{timeAgo(r.created_at)}</td>
                <td className="p-3">{r.actor?.alias ?? "System"}</td>
                <td className="p-3">{r.action.replace(/_/g, " ")}</td>
                <td className="p-3 muted">{r.note ?? ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="wrap pb-16">
      <header className="flex flex-wrap items-end justify-between gap-4 pb-6 pt-12">
        <div>
          <h1 className="t-h2">Moderation console</h1>
          <p className="t-body-s muted">Signed in as {me.alias} ({me.role}). Risk reports come first.</p>
        </div>
      </header>
      <nav aria-label="Console sections" className="mb-8 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map(([id, label]) => (
          <Link key={id} href={`/console?tab=${id}`} aria-current={tab === id ? "page" : undefined}
            className={`-mb-px inline-flex min-h-11 items-center gap-2 whitespace-nowrap border-b-2 px-4 t-label-m ${tab === id ? "border-[var(--bg-brand)] text-ink" : "border-transparent text-ink-2 hover:text-ink"}`}>
            {label}
            {id === "reports" && (openReports ?? 0) > 0 && <span className="tag tag-warning !px-2 !py-0">{openReports}</span>}
          </Link>
        ))}
      </nav>
      {body}
    </div>
  );
}
