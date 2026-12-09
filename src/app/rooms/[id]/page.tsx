import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, EyeOff, Trash2 } from "lucide-react";
import { getProfile } from "@/lib/auth";
import { topicLabel } from "@/lib/config";
import { db } from "@/lib/supabase/admin";
import { hideThread, deleteOwn } from "@/app/actions/rooms";
import { ReplyForm } from "@/components/ThreadForms";
import { ReportMenu } from "@/components/ReportMenu";
import { HelpBar, Notice, timeAgo } from "@/components/ui";

type Thread = { id: string; title: string; body: string; topic: string; created_at: string; respond_by: string; author_id: string | null; status: string; author: { alias: string } | null };
type Reply = { id: string; body: string; created_at: string; author_id: string | null; author: { alias: string } | null };

export async function generateMetadata() {
  return { title: "A conversation in the rooms", robots: { index: false } };
}

export default async function ThreadPage({ params, searchParams }: PageProps<"/rooms/[id]">) {
  const { id } = await params;
  const { posted } = await searchParams;
  const admin = db();
  if (!admin || !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const me = await getProfile();
  const { data } = await admin.from("threads").select("id, title, body, topic, created_at, respond_by, author_id, status, author:profiles!threads_author_id_fkey(alias)").eq("id", id).maybeSingle();
  const t = data as unknown as Thread | null;
  if (!t || (t.status !== "published" && t.author_id !== me?.id)) notFound();
  const { data: replyRows } = await admin.from("replies").select("id, body, created_at, author_id, author:profiles!replies_author_id_fkey(alias)").eq("thread_id", id).eq("status", "published").order("created_at");
  const replies = (replyRows ?? []) as unknown as Reply[];
  const mine = me && t.author_id === me.id;

  return (
    <div className="wrap reading grid gap-8 pb-16 pt-8">
      <Link href="/rooms" className="inline-flex min-h-11 w-fit items-center gap-2 t-label-m muted hover:text-ink"><ArrowLeft className="size-4" /> All rooms</Link>
      {posted && <Notice tone="success" role="status" title="Shared. That took courage.">People can now read and reply. You can delete it any time.</Notice>}
      {t.status !== "published" && <Notice tone="info" title="Waiting for a moderator">Only you can see this until it&apos;s reviewed.</Notice>}

      <article className="grid gap-5">
        <span className="tag tag-peer w-fit">{topicLabel(t.topic)}</span>
        <h1 className="t-h2 text-balance">{t.title}</h1>
        <p className="flex flex-wrap gap-x-2 t-caption quiet">
          <span>{t.author?.alias ?? "A former member"}{mine ? " (you)" : ""}</span><span aria-hidden>·</span><span>{timeAgo(t.created_at)}</span>
        </p>
        <div className="t-body-l whitespace-pre-wrap">{t.body}</div>
        <div className="flex flex-wrap items-center gap-1 border-y border-line py-2">
          {mine ? (
            <form action={deleteOwn}>
              <input type="hidden" name="type" value="thread" /><input type="hidden" name="id" value={t.id} /><input type="hidden" name="back" value="/rooms" />
              <button className="btn btn-s text-[var(--text-danger)] hover:bg-[var(--bg-danger-subtle)]"><Trash2 /> Delete my post</button>
            </form>
          ) : (
            <>
              {me && (
                <form action={hideThread}>
                  <input type="hidden" name="id" value={t.id} />
                  <button className="btn btn-s text-ink-3 hover:bg-[var(--bg-subtle)] hover:text-ink"><EyeOff /> Hide</button>
                </form>
              )}
              <ReportMenu type="thread" id={t.id} />
            </>
          )}
        </div>
      </article>

      <section aria-labelledby="replies" className="grid gap-4">
        <h2 id="replies" className="t-title-l">{t.respond_by === "nobody" ? "Sharing only" : replies.length ? `Replies (${replies.length})` : "No replies yet"}</h2>
        {t.respond_by === "nobody" && <p className="t-body-s muted">The author asked for no replies. Reading is enough.</p>}
        <ol className="grid gap-3">
          {replies.map((r) => (
            <li key={r.id} className="card p-5">
              <div className="mb-2 flex items-start justify-between gap-3">
                <p className="t-label-m">{r.author?.alias ?? "A former member"}<span className="t-caption quiet font-medium"> · {timeAgo(r.created_at)}</span></p>
                {me && r.author_id === me.id ? (
                  <form action={deleteOwn}>
                    <input type="hidden" name="type" value="reply" /><input type="hidden" name="id" value={r.id} /><input type="hidden" name="back" value={`/rooms/${t.id}`} />
                    <button className="btn btn-s !min-h-9 !px-3 text-ink-3 hover:text-[var(--text-danger)]" aria-label="Delete my reply"><Trash2 /></button>
                  </form>
                ) : (
                  <ReportMenu type="reply" id={r.id} compact />
                )}
              </div>
              <p className="t-body-m whitespace-pre-wrap">{r.body}</p>
            </li>
          ))}
        </ol>
        {t.respond_by !== "nobody" && t.status === "published" && (
          me ? <ReplyForm threadId={t.id} /> : (
            <div className="block flex flex-wrap items-center justify-between gap-3 p-5">
              <p className="t-body-s muted">Join free to reply. Your reply stays under your alias.</p>
              <Link href={`/join?next=/rooms/${t.id}`} className="btn btn-primary btn-s">Join to reply</Link>
            </div>
          )
        )}
      </section>
      <HelpBar />
    </div>
  );
}
