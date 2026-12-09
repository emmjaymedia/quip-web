import Link from "next/link";
import { PenLine } from "lucide-react";
import { getProfile } from "@/lib/auth";
import { TOPICS, topicLabel } from "@/lib/config";
import { db } from "@/lib/supabase/admin";
import { EmptyState, Notice, PageHeader, PreviewNotice, timeAgo } from "@/components/ui";

export const metadata = { title: "Rooms" };

type Row = { id: string; title: string; body: string; topic: string; created_at: string; respond_by: string; author: { alias: string } | null; replies: { count: number }[] };

export default async function RoomsPage({ searchParams }: PageProps<"/rooms">) {
  const { topic, hidden } = await searchParams;
  const active = typeof topic === "string" && TOPICS.some((t) => t.id === topic) ? topic : null;
  const me = await getProfile();
  const admin = db();
  let rows: Row[] = [];
  if (admin) {
    let q = admin
      .from("threads")
      .select("id, title, body, topic, created_at, respond_by, author:profiles!threads_author_id_fkey(alias), replies(count)")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(40);
    if (active) q = q.eq("topic", active);
    if (me) {
      const { data: hiddenRows } = await admin.from("hidden_threads").select("thread_id").eq("user_id", me.id);
      const ids = (hiddenRows ?? []).map((h) => h.thread_id);
      if (ids.length) q = q.not("id", "in", `(${ids.join(",")})`);
    }
    const { data } = await q;
    rows = (data ?? []) as unknown as Row[];
  }

  return (
    <div className="wrap pb-16">
      <PageHeader
        title={<>Rooms. <em className="accent">You&apos;re not the only one.</em></>}
        lead="Share what you're carrying under your alias, or sit with what others have shared. Be gentle; everyone here is having a day."
      >
        <div className="flex flex-wrap gap-2">
          <Link href={me ? "/rooms/new" : "/join?next=/rooms/new"} className="btn btn-primary">
            <PenLine /> Share something
          </Link>
          <Link href="/rules" className="btn btn-ghost">Room rules</Link>
        </div>
      </PageHeader>

      <div className="grid gap-6">
        <PreviewNotice />
        {hidden && <Notice tone="success" role="status" title="Hidden from your feed">You won&apos;t see that post again.</Notice>}

        <nav aria-label="Topics" className="-mx-4 overflow-x-auto px-4">
          <ul className="flex gap-2 pb-1">
            <li><Link href="/rooms" className={`chip ${!active ? "is-active" : ""}`} aria-current={!active ? "page" : undefined}>All</Link></li>
            {TOPICS.map((t) => (
              <li key={t.id}>
                <Link href={`/rooms?topic=${t.id}`} className={`chip whitespace-nowrap ${active === t.id ? "is-active" : ""}`} aria-current={active === t.id ? "page" : undefined}>
                  {t.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {rows.length === 0 ? (
          <EmptyState
            art="/illustrations/armchair.svg"
            title={active ? `Nothing in ${topicLabel(active)} yet` : "The rooms are quiet right now"}
            body="Be the first to share. It can be one sentence."
            action={<Link href={me ? "/rooms/new" : "/join?next=/rooms/new"} className="btn btn-secondary">Share something</Link>}
          />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {rows.map((t) => {
              const count = t.replies?.[0]?.count ?? 0;
              return (
                <li key={t.id}>
                  <Link href={`/rooms/${t.id}`} className="card card-link card-pad grid h-full content-start gap-3">
                    <span className="tag tag-peer w-fit">{topicLabel(t.topic)}</span>
                    <h2 className="t-title-l line-clamp-2">{t.title}</h2>
                    <p className="t-body-s muted line-clamp-3">{t.body}</p>
                    <p className="mt-auto flex flex-wrap gap-x-2 pt-2 t-caption quiet">
                      <span>{t.author?.alias ?? "A former member"}</span>
                      <span aria-hidden>·</span>
                      <span>{timeAgo(t.created_at)}</span>
                      <span aria-hidden>·</span>
                      <span>{t.respond_by === "nobody" ? "Sharing only" : count === 1 ? "1 reply" : `${count} replies`}</span>
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
