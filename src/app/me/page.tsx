import Link from "next/link";
import { Download, LogOut, MessageCircle, Shield, Trash2 } from "lucide-react";
import { isStaff, requireMember } from "@/lib/auth";
import { topicLabel } from "@/lib/config";
import { db } from "@/lib/supabase/admin";
import { signOut } from "@/app/actions/auth";
import { deleteConversation } from "@/app/actions/me";
import { AppealForm, DeleteAccountForm } from "@/components/MeForms";
import { EmptyState, Notice, timeAgo } from "@/components/ui";

export const metadata = { title: "My space" };

const STATUS: Record<string, string> = { published: "Live", pending: "With a moderator", hidden: "Hidden by a moderator", removed: "Removed" };
const TABS = [
  ["chats", "Saved chats"],
  ["posts", "My posts"],
  ["account", "Account"],
] as const;

export default async function MySpace({ searchParams }: PageProps<"/me">) {
  const me = await requireMember("/me");
  const { tab: rawTab, suspended } = await searchParams;
  const tab = TABS.some(([t]) => t === rawTab) ? (rawTab as string) : "chats";
  const admin = db();

  const [convos, threads, actions, appeals] = admin
    ? await Promise.all([
        admin.from("conversations").select("id, title, mode, updated_at").eq("user_id", me.id).order("updated_at", { ascending: false }).limit(50),
        admin.from("threads").select("id, title, topic, status, created_at").eq("author_id", me.id).neq("status", "removed").order("created_at", { ascending: false }).limit(50),
        admin.from("moderation_actions").select("id, action, note, created_at").eq("subject_id", me.id).order("created_at", { ascending: false }).limit(10),
        admin.from("appeals").select("id, status, created_at, decision_note").eq("user_id", me.id).order("created_at", { ascending: false }).limit(10),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }, { data: [] }];

  return (
    <div className="wrap reading pb-16">
      <header className="flex flex-wrap items-center justify-between gap-4 pb-8 pt-12">
        <div className="flex items-center gap-4">
          <span className="avatar !size-14 bg-[var(--bg-peer-subtle)] text-xl text-[var(--text-peer)]">{me.alias.slice(0, 1)}</span>
          <div>
            <h1 className="t-h2">{me.alias}</h1>
            <p className="t-body-s muted">Your alias. Only you know it&apos;s you.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {isStaff(me) && <Link href="/console" className="btn btn-secondary btn-s"><Shield /> Console</Link>}
          <form action={signOut}><button className="btn btn-ghost btn-s"><LogOut /> Sign out</button></form>
        </div>
      </header>

      {(suspended || me.status === "suspended") && (
        <div className="mb-6">
          <Notice tone="warning" title="Your account is paused">You can still read and use rituals, but posting is paused. If you think this is a mistake, appeal below in Account.</Notice>
        </div>
      )}

      <nav aria-label="My space sections" className="mb-8 flex gap-1 border-b border-line">
        {TABS.map(([id, label]) => (
          <Link key={id} href={`/me?tab=${id}`} aria-current={tab === id ? "page" : undefined}
            className={`-mb-px inline-flex min-h-11 items-center border-b-2 px-4 t-label-m ${tab === id ? "border-[var(--bg-brand)] text-ink" : "border-transparent text-ink-2 hover:text-ink"}`}>
            {label}
          </Link>
        ))}
      </nav>

      {tab === "chats" && (
        (convos.data ?? []).length === 0 ? (
          <EmptyState art="/illustrations/armchair.svg" title="No saved chats yet" body="When you talk to Quip while signed in, your chats are saved here, privately." action={<Link href="/talk" className="btn btn-primary"><MessageCircle /> Start talking</Link>} />
        ) : (
          <ul className="grid gap-2">
            {(convos.data ?? []).map((c) => (
              <li key={c.id} className="card flex items-center justify-between gap-3 p-2 pl-5">
                <Link href={`/talk/${c.id}`} className="grid min-h-12 flex-1 content-center">
                  <span className="t-title-m line-clamp-1">{c.title}</span>
                  <span className="t-caption quiet">{timeAgo(c.updated_at)}</span>
                </Link>
                <form action={deleteConversation}>
                  <input type="hidden" name="id" value={c.id} />
                  <button className="btn btn-s !min-h-11 !px-3 text-ink-3 hover:text-[var(--text-danger)]" aria-label={`Delete chat: ${c.title}`}><Trash2 /></button>
                </form>
              </li>
            ))}
          </ul>
        )
      )}

      {tab === "posts" && (
        (threads.data ?? []).length === 0 ? (
          <EmptyState title="You haven't shared in the rooms" body="Whenever you're ready. It can be one sentence." action={<Link href="/rooms/new" className="btn btn-secondary">Share something</Link>} />
        ) : (
          <ul className="grid gap-2">
            {(threads.data ?? []).map((t) => (
              <li key={t.id}>
                <Link href={`/rooms/${t.id}`} className="card card-link flex flex-wrap items-center justify-between gap-3 p-5">
                  <span className="grid gap-1">
                    <span className="t-title-m">{t.title}</span>
                    <span className="t-caption quiet">{topicLabel(t.topic)} · {timeAgo(t.created_at)}</span>
                  </span>
                  <span className={`tag ${t.status === "published" ? "tag-peer" : "tag-warning"}`}>{STATUS[t.status]}</span>
                </Link>
              </li>
            ))}
          </ul>
        )
      )}

      {tab === "account" && (
        <div className="grid gap-10">
          <section className="grid gap-3">
            <h2 className="t-title-l">Sign-in email</h2>
            <p className="t-body-m">{me.email}</p>
            <p className="t-body-s muted">Never shown to anyone else.</p>
          </section>

          <section className="grid gap-3">
            <h2 className="t-title-l">Your data</h2>
            <p className="t-body-s muted">Download everything Quip holds about you as a file.</p>
            <a href="/api/me/export" className="btn btn-secondary w-fit"><Download /> Download my data</a>
          </section>

          <section className="grid gap-4">
            <h2 className="t-title-l">Moderation and appeals</h2>
            {(actions.data ?? []).length === 0 ? (
              <p className="t-body-s muted">No moderation actions on your account.</p>
            ) : (
              <ul className="grid gap-2">
                {(actions.data ?? []).map((a) => (
                  <li key={a.id} className="block p-4 t-body-s">
                    <span className="t-label-m">{a.action.replace(/_/g, " ")}</span> · {timeAgo(a.created_at)}
                    {a.note && <p className="muted mt-1">{a.note}</p>}
                  </li>
                ))}
              </ul>
            )}
            {(appeals.data ?? []).map((a) => (
              <p key={a.id} className="t-body-s">Appeal from {timeAgo(a.created_at)}: <strong>{a.status === "open" ? "being reviewed" : a.status}</strong>{a.decision_note ? `. ${a.decision_note}` : ""}</p>
            ))}
            <AppealForm actionId={actions.data?.[0]?.id} />
          </section>

          <section className="grid gap-3">
            <h2 className="t-title-l">Delete account</h2>
            <DeleteAccountForm />
          </section>
        </div>
      )}
    </div>
  );
}
