import Link from "next/link";
import { Bookmark, CheckCircle2, Clock, Download, Lock, LogOut, MessageCircle, Shield, SlidersHorizontal, Trash2 } from "lucide-react";
import { isStaff, requireMember } from "@/lib/auth";
import { MODES } from "@/lib/config";
import { db } from "@/lib/supabase/admin";
import { signOut } from "@/app/actions/auth";
import { deleteConversation } from "@/app/actions/me";
import { deleteOwn } from "@/app/actions/rooms";
import { AppealForm, DeleteAccountForm } from "@/components/MeForms";
import { Notice, timeAgo } from "@/components/ui";

export const metadata = { title: "My space" };

const STATUS: Record<string, [string, string]> = {
  pending: ["In review", "tag-warning"],
  published: ["Published", "tag-peer"],
  hidden: ["Not published", "tag-danger"],
  removed: ["Removed", "tag-neutral"],
};
const SECTIONS = [
  ["activity", "Activity", Clock],
  ["chats", "Saved chats", Bookmark],
  ["privacy", "Privacy & data", Lock],
] as const;

type Item = { id: string; kind: "Post" | "Reply" | "Lantern"; title: string; status: string; at: string; alias: string | null; href: string | null };

export default async function MySpace({ searchParams }: PageProps<"/me">) {
  const me = await requireMember("/me");
  const { tab: raw, suspended, review } = await searchParams;
  const tab = SECTIONS.some(([t]) => t === raw) ? (raw as string) : "activity";
  const admin = db();

  let items: Item[] = [];
  let convos: { id: string; title: string; mode: string; updated_at: string }[] = [];
  let appeals: { id: string; status: string; created_at: string; decision_note: string | null }[] = [];
  let lastAction: string | undefined;
  if (admin) {
    const [t, r, l, c, a, m] = await Promise.all([
      admin.from("threads").select("id, title, status, created_at, author_alias").eq("author_id", me.id).neq("status", "removed").order("created_at", { ascending: false }).limit(30),
      admin.from("replies").select("id, thread_id, body, status, created_at, author_alias").eq("author_id", me.id).neq("status", "removed").order("created_at", { ascending: false }).limit(30),
      admin.from("lanterns").select("id, body, status, created_at").eq("author_id", me.id).order("created_at", { ascending: false }).limit(10),
      admin.from("conversations").select("id, title, mode, updated_at").eq("user_id", me.id).order("updated_at", { ascending: false }).limit(50),
      admin.from("appeals").select("id, status, created_at, decision_note").eq("user_id", me.id).order("created_at", { ascending: false }).limit(10),
      admin.from("moderation_actions").select("id").eq("subject_id", me.id).order("created_at", { ascending: false }).limit(1),
    ]);
    items = [
      ...(t.data ?? []).map((x) => ({ id: x.id, kind: "Post" as const, title: x.title, status: x.status, at: x.created_at, alias: x.author_alias, href: `/rooms/${x.id}` })),
      ...(r.data ?? []).map((x) => ({ id: x.id, kind: "Reply" as const, title: x.body.slice(0, 60) + (x.body.length > 60 ? "…" : ""), status: x.status, at: x.created_at, alias: x.author_alias, href: `/rooms/${x.thread_id}` })),
      ...(l.data ?? []).map((x) => ({ id: x.id, kind: "Lantern" as const, title: x.body, status: x.status === "lit" ? "published" : x.status, at: x.created_at, alias: null, href: x.status === "lit" ? "/lanterns" : null })),
    ].sort((a, b) => b.at.localeCompare(a.at));
    convos = c.data ?? [];
    appeals = a.data ?? [];
    lastAction = m.data?.[0]?.id;
  }

  return (
    <div className="mx-auto grid max-w-[1200px] gap-8 px-5 py-10 md:px-10 lg:grid-cols-[240px_1fr] lg:py-12">
      <aside className="grid content-start gap-6">
        <div className="grid gap-1">
          <h1 className="t-h1">My space</h1>
          <p className="t-body-s muted">Signed in as {me.alias}</p>
        </div>
        <nav aria-label="My space sections">
          <ul className="grid gap-1">
            {SECTIONS.map(([id, label, Icon]) => (
              <li key={id}>
                <Link href={`/me?tab=${id}`} aria-current={tab === id ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-[var(--quip-radius-md)] px-3 t-label-m ${tab === id ? "bg-[var(--bg-brand-subtle)] text-[var(--text-brand)]" : "text-ink-2 hover:bg-[var(--bg-subtle)]"}`}>
                  <Icon className="size-5" aria-hidden /> {label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/comfort" className="flex min-h-11 items-center gap-3 rounded-[var(--quip-radius-md)] px-3 t-label-m text-ink-2 hover:bg-[var(--bg-subtle)]"><SlidersHorizontal className="size-5" aria-hidden /> Preferences</Link>
            </li>
            {isStaff(me) && (
              <li>
                <Link href="/console" className="flex min-h-11 items-center gap-3 rounded-[var(--quip-radius-md)] px-3 t-label-m text-ink-2 hover:bg-[var(--bg-subtle)]"><Shield className="size-5" aria-hidden /> Moderation console</Link>
              </li>
            )}
            <li>
              <form action={signOut}>
                <button className="flex min-h-11 w-full items-center gap-3 rounded-[var(--quip-radius-md)] px-3 t-label-m text-ink-2 hover:bg-[var(--bg-subtle)]"><LogOut className="size-5" aria-hidden /> Sign out</button>
              </form>
            </li>
          </ul>
        </nav>
      </aside>

      <div className="grid content-start gap-6">
        {(suspended || me.status === "suspended") && (
          <Notice tone="warning" title="Your account is paused">You can still read and use rituals, but posting is paused. If you think this is a mistake, request a review under Privacy &amp; data.</Notice>
        )}

        {tab === "activity" && (
          <section className="card grid gap-2 p-6" aria-labelledby="act">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="act" className="t-title-l">Your room activity</h2>
              <span className="t-caption muted">Only you can see this list</span>
            </div>
            {items.length === 0 ? (
              <p className="py-6 t-body-m muted">Nothing yet. When you post, reply or light a lantern, it shows here with its review status.</p>
            ) : (
              <ul className="divide-y divide-[var(--border-subtle)]">
                {items.map((i) => {
                  const [label, tone] = STATUS[i.status] ?? [i.status, "tag-neutral"];
                  return (
                    <li key={`${i.kind}-${i.id}`} className="flex flex-wrap items-center gap-4 py-4">
                      <span className={`tag ${tone} !px-2.5 !py-0.5 !text-xs`}>{label}</span>
                      <div className="grid min-w-0 flex-1">
                        <span className="t-label-l line-clamp-1">{i.title}</span>
                        <span className="t-caption muted">{i.kind}{i.alias ? ` as ${i.alias}` : ""} &middot; {i.status === "pending" ? `submitted ${timeAgo(i.at)}` : timeAgo(i.at)}</span>
                      </div>
                      {i.status === "pending" && i.kind !== "Lantern" ? (
                        <form action={deleteOwn}>
                          <input type="hidden" name="type" value={i.kind === "Reply" ? "reply" : "thread"} />
                          <input type="hidden" name="id" value={i.id} />
                          <input type="hidden" name="back" value="/me" />
                          <button className="btn btn-danger btn-s">Delete</button>
                        </form>
                      ) : i.status === "hidden" ? (
                        <Link href="/me?tab=privacy&review=1#review" className="btn btn-secondary btn-s">Request review</Link>
                      ) : i.href ? (
                        <Link href={i.href} className="btn btn-secondary btn-s">View</Link>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}

        {tab === "chats" && (
          <section className="card grid gap-4 p-6" aria-labelledby="sc">
            <h2 id="sc" className="t-title-l">Saved chats</h2>
            <p className="t-body-s muted">Chats are saved only while you&apos;re signed in, and only you can see them.</p>
            {convos.length === 0 ? (
              <Link href="/talk" className="btn btn-primary w-fit"><MessageCircle /> Start talking</Link>
            ) : (
              <ul className="grid gap-2">
                {convos.map((c) => (
                  <li key={c.id} className="flex items-center gap-3 rounded-[var(--quip-radius-lg)] bg-[var(--bg-subtle)] p-2 pl-4">
                    <MessageCircle className="size-5 flex-none text-[var(--text-brand)]" aria-hidden />
                    <Link href={`/talk/${c.id}`} className="grid min-h-11 min-w-0 flex-1 content-center">
                      <span className="t-label-m line-clamp-1">{c.title}</span>
                      <span className="t-caption muted">Saved {timeAgo(c.updated_at)} &middot; {MODES.find((m) => m.id === c.mode)?.label}</span>
                    </Link>
                    <form action={deleteConversation}>
                      <input type="hidden" name="id" value={c.id} />
                      <button className="nav-circle !border-transparent !bg-transparent" aria-label={`Delete chat: ${c.title}`}><Trash2 /></button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {tab === "privacy" && (
          <div className="grid gap-6 md:grid-cols-2">
            <section className="card grid content-start gap-5 p-6">
              <h2 className="t-title-l">Privacy &amp; data</h2>
              <div className="grid gap-2">
                <p className="flex items-center gap-2 t-label-l"><Download className="size-5" aria-hidden /> Export my data</p>
                <p className="t-body-s muted">A copy of your account, saved chats and posts.</p>
                <a href="/api/me/export" className="btn btn-secondary btn-s w-fit">Download export</a>
              </div>
              <div className="grid gap-2">
                <p className="flex items-center gap-2 t-label-l text-[var(--text-danger)]"><Trash2 className="size-5" aria-hidden /> Delete my account</p>
                <p className="t-body-s muted">Removes sign-in, saved chats and lanterns. Your room posts stay as &ldquo;Former member&rdquo; unless you delete them first.</p>
                <DeleteAccountForm />
              </div>
              <p className="t-caption muted">Sign-in email: {me.email}. Never shown to anyone.</p>
            </section>
            <section id="review" className="card grid content-start gap-4 p-6">
              <h2 className="t-title-l">Request a review</h2>
              <p className="t-body-s muted">Think a moderator got something wrong? A different moderator will look again.</p>
              {appeals.map((a) => (
                <p key={a.id} className="flex items-start gap-2 t-body-s">
                  <CheckCircle2 className="mt-0.5 size-4 flex-none text-[var(--text-peer)]" aria-hidden />
                  <span>Review from {timeAgo(a.created_at)}: <strong>{a.status === "open" ? "being looked at" : a.status === "overturned" ? "decision changed" : "decision kept"}</strong>{a.decision_note ? `. ${a.decision_note}` : ""}</span>
                </p>
              ))}
              {review || lastAction || me.status === "suspended" ? <AppealForm actionId={lastAction} /> : <p className="t-body-s muted">Nothing to review right now.</p>}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
