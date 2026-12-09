import Link from "next/link";
import { ArrowRight, Heart, MessageCircle, PenLine, Users } from "lucide-react";
import { getProfile } from "@/lib/auth";
import { WANTS } from "@/lib/config";
import { db } from "@/lib/supabase/admin";
import { toggleSupport } from "@/app/actions/rooms";
import { Byline, NeedSomeone, RoomRules, WantsTag, YourActivity } from "@/components/Room";
import { EmptyState, Notice, PreviewNotice } from "@/components/ui";

export const metadata = { title: "The room" };

const PAGE = 20;
type Row = { id: string; title: string; body: string; wants: string; created_at: string; author_alias: string | null; replies: { count: number }[] };

export default async function RoomsPage({ searchParams }: PageProps<"/rooms">) {
  const sp = await searchParams;
  const active = typeof sp.wants === "string" && WANTS.some((w) => w.id === sp.wants) ? sp.wants : null;
  const sort = sp.sort === "quiet" ? "quiet" : "new";
  const limit = Math.min(200, Math.max(PAGE, Number(sp.n) || PAGE));
  const me = await getProfile();
  const admin = db();

  let rows: Row[] = [];
  let supported = new Set<string>();
  let mine: { id: string; title: string; status: string }[] = [];
  if (admin && me) {
    let q = admin
      .from("threads")
      .select("id, title, body, wants, created_at, author_alias, replies(count)")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(limit + 1);
    if (active) q = q.eq("wants", active);
    const { data: hiddenRows } = await admin.from("hidden_threads").select("thread_id").eq("user_id", me.id);
    const ids = (hiddenRows ?? []).map((h) => h.thread_id);
    if (ids.length) q = q.not("id", "in", `(${ids.join(",")})`);
    const [{ data }, { data: sup }, { data: own }] = await Promise.all([
      q,
      admin.from("thread_support").select("thread_id").eq("user_id", me.id),
      admin.from("threads").select("id, title, status").eq("author_id", me.id).neq("status", "removed").order("created_at", { ascending: false }).limit(3),
    ]);
    rows = (data ?? []) as unknown as Row[];
    if (sort === "quiet") rows = [...rows].sort((a, b) => (a.replies?.[0]?.count ?? 0) - (b.replies?.[0]?.count ?? 0));
    supported = new Set((sup ?? []).map((s) => s.thread_id));
    mine = own ?? [];
  }
  const more = rows.length > limit;
  rows = rows.slice(0, limit);
  const qs = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams();
    const merged: Record<string, string | null> = { wants: active, sort: sort === "quiet" ? "quiet" : null, ...patch };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, v));
    const s = p.toString();
    return s ? `/rooms?${s}` : "/rooms";
  };

  return (
    <div className="mx-auto grid max-w-[1200px] gap-8 px-5 py-10 md:px-10 lg:grid-cols-[1fr_340px] lg:py-12">
      <div className="grid content-start gap-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="grid max-w-[560px] gap-2">
            <h1 className="t-h1">The room</h1>
            <p className="t-body-m muted">Anonymous perspectives from people who&apos;ve been there. Every post is read by a moderator before it appears.</p>
          </div>
          <Link href={me ? "/rooms/new" : "/join?next=/rooms/new"} className="btn btn-primary"><PenLine /> Write a post</Link>
        </header>

        <PreviewNotice />
        {sp.hidden && <Notice tone="success" role="status" title="Hidden from your feed">You won&apos;t see that thread again.</Notice>}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Filter by what people want" className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            <ul className="flex gap-2">
              <li><Link href={qs({ wants: null, n: null })} className={`chip ${!active ? "is-active" : ""}`} aria-current={!active ? "page" : undefined}>All</Link></li>
              {WANTS.map((w) => (
                <li key={w.id}>
                  <Link href={qs({ wants: w.id, n: null })} className={`chip whitespace-nowrap ${active === w.id ? "is-active" : ""}`} aria-current={active === w.id ? "page" : undefined}>{w.tag}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex gap-1 t-label-m">
            <Link href={qs({ sort: null })} className={`rounded-full px-3 py-2 ${sort === "new" ? "text-ink" : "muted hover:text-ink"}`} aria-current={sort === "new" ? "true" : undefined}>Newest first</Link>
            <Link href={qs({ sort: "quiet" })} className={`rounded-full px-3 py-2 ${sort === "quiet" ? "text-ink" : "muted hover:text-ink"}`} aria-current={sort === "quiet" ? "true" : undefined}>Fewest replies</Link>
          </div>
        </div>

        {!me ? (
          <div className="relative">
            <div className="grid gap-4 opacity-60 blur-[6px]" aria-hidden>
              {[0, 1, 2].map((i) => (
                <div key={i} className="card grid gap-3 p-6">
                  <div className="flex items-center gap-3"><span className="size-9 rounded-full bg-[var(--bg-muted)]" /><span className="h-3 w-24 rounded bg-[var(--bg-muted)]" /></div>
                  <span className="h-5 w-2/3 rounded bg-[var(--bg-muted)]" />
                  <span className="h-3 w-full rounded bg-[var(--bg-subtle)]" /><span className="h-3 w-4/5 rounded bg-[var(--bg-subtle)]" />
                </div>
              ))}
            </div>
            <div className="absolute inset-x-0 top-10 mx-auto grid w-[min(440px,92%)] gap-4 rounded-[var(--quip-radius-xl)] bg-[var(--bg-surface)] p-7 shadow-[var(--shadow-lg)]">
              <Users className="size-6 text-[var(--text-peer)]" aria-hidden />
              <h2 className="t-h3">The room is for members</h2>
              <p className="t-body-s muted">To keep it safe and kind, only signed-in members can read and reply. Joining is free and takes a minute. You&apos;ll get a new alias in every thread.</p>
              <div className="flex flex-wrap gap-2">
                <Link href="/join?next=/rooms" className="btn btn-primary"><ArrowRight /> Join free</Link>
                <Link href="/sign-in?next=/rooms" className="btn btn-secondary">Sign in</Link>
              </div>
              <p className="t-body-s muted">Just want to talk now? <Link href="/talk" className="text-[var(--text-brand)] underline">Talk privately, no account</Link></p>
            </div>
            <div className="h-24" />
          </div>
        ) : rows.length === 0 ? (
          <EmptyState art="/illustrations/armchair.svg" title="Nothing here yet" body="Be the first to share. It can be one sentence, and a moderator will read it before it appears." action={<Link href="/rooms/new" className="btn btn-secondary">Write a post</Link>} />
        ) : (
          <ul className="grid gap-4">
            {rows.map((t) => {
              const count = t.replies?.[0]?.count ?? 0;
              const isSup = supported.has(t.id);
              return (
                <li key={t.id} className="card card-link relative grid gap-3 p-6">
                  <div className="flex items-start justify-between gap-3">
                    <Byline alias={t.author_alias} when={t.created_at} />
                    <WantsTag wants={t.wants} />
                  </div>
                  <h2 className="t-title-l">
                    <Link href={`/rooms/${t.id}`} className="after:absolute after:inset-0 after:content-['']">{t.title}</Link>
                  </h2>
                  <p className="t-body-m muted line-clamp-3">{t.body}</p>
                  <div className="relative z-10 flex flex-wrap items-center gap-5 pt-1 t-label-s muted">
                    <span className="inline-flex items-center gap-2"><MessageCircle className="size-4" aria-hidden /> {count === 0 ? "No replies yet · be the first" : count === 1 ? "1 reply" : `${count} replies`}</span>
                    <form action={toggleSupport}>
                      <input type="hidden" name="id" value={t.id} />
                      <button className={`inline-flex min-h-9 items-center gap-2 ${isSup ? "text-[var(--text-accent)]" : "hover:text-ink"}`} aria-pressed={isSup}>
                        <Heart className="size-4" fill={isSup ? "currentColor" : "none"} aria-hidden /> {isSup ? "Support sent" : "Send support"}
                      </button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {more && (
          <div className="flex justify-center">
            <Link href={qs({ n: String(limit + PAGE) })} className="btn btn-secondary" scroll={false}>Show older posts</Link>
          </div>
        )}
      </div>

      <aside className="grid content-start gap-5">
        <YourActivity items={mine} />
        <RoomRules />
        <NeedSomeone />
      </aside>
    </div>
  );
}
