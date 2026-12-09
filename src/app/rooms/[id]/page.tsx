import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, EyeOff, Heart, Trash2 } from "lucide-react";
import { getProfile } from "@/lib/auth";
import { db } from "@/lib/supabase/admin";
import { deleteOwn, hideThread, toggleHelpful, toggleSupport } from "@/app/actions/rooms";
import { ReplyBox } from "@/components/RoomForms";
import { ReportMenu } from "@/components/ReportMenu";
import { AliasAvatar, AnonymityNote, Byline, NeedSomeone, RoomRules, WantsTag } from "@/components/Room";
import { Notice, timeAgo } from "@/components/ui";

export const metadata = { title: "A conversation in the room", robots: { index: false } };

type Thread = { id: string; title: string; body: string; wants: string; created_at: string; author_id: string | null; author_alias: string | null; status: string };
type Reply = { id: string; body: string; created_at: string; author_id: string | null; author_alias: string | null };

export default async function ThreadPage({ params, searchParams }: PageProps<"/rooms/[id]">) {
  const { id } = await params;
  const { posted } = await searchParams;
  const me = await getProfile();
  if (!me) redirect(`/join?next=/rooms/${id}`);
  const admin = db();
  if (!admin || !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await admin.from("threads").select("id, title, body, wants, created_at, author_id, author_alias, status").eq("id", id).maybeSingle();
  const t = data as Thread | null;
  if (!t || (t.status !== "published" && t.author_id !== me.id)) notFound();
  const [{ data: replyRows }, { data: sup }, { data: helpful }, { data: myAlias }] = await Promise.all([
    admin.from("replies").select("id, body, created_at, author_id, author_alias").eq("thread_id", id).eq("status", "published").order("created_at"),
    admin.from("thread_support").select("thread_id").eq("thread_id", id).eq("user_id", me.id).maybeSingle(),
    admin.from("reply_helpful").select("reply_id").eq("user_id", me.id),
    admin.from("thread_aliases").select("alias").eq("thread_id", id).eq("user_id", me.id).maybeSingle(),
  ]);
  const replies = (replyRows ?? []) as Reply[];
  const helpfulSet = new Set((helpful ?? []).map((h) => h.reply_id));
  const mine = t.author_id === me.id;

  return (
    <div className="mx-auto grid max-w-[1200px] gap-8 px-5 py-10 md:px-10 lg:grid-cols-[1fr_340px] lg:py-12">
      <div className="grid content-start gap-6">
        <Link href="/rooms" className="inline-flex min-h-11 w-fit items-center gap-2 t-label-m text-[var(--text-brand)]"><ArrowLeft className="size-4" /> Back to the room</Link>
        {posted && t.status === "published" && <Notice tone="success" role="status" title="Posted. That took courage.">Your post is live in the room. You can delete it any time.</Notice>}
        {t.status === "pending" && <Notice tone="info" title="Waiting for a moderator">Because this mentions someone&apos;s safety, only you can see it until a person has read it.</Notice>}
        {t.status === "hidden" && <Notice tone="warning" title="Not published">A moderator didn&apos;t publish this post. You can ask for a review from My space.</Notice>}

        <article className="card grid gap-4 p-6 md:p-8">
          <div className="flex items-start justify-between gap-3">
            <Byline alias={t.author_alias} when={t.created_at} prefix={mine ? "You posted" : "Posted"} />
            <WantsTag wants={t.wants} />
          </div>
          <h1 className="t-h2 text-balance">{t.title}</h1>
          <div className="t-body-l whitespace-pre-wrap break-words">{t.body}</div>
          <div className="flex flex-wrap items-center gap-1 t-label-s muted">
            {mine ? (
              <form action={deleteOwn}>
                <input type="hidden" name="type" value="thread" /><input type="hidden" name="id" value={t.id} /><input type="hidden" name="back" value="/rooms" />
                <button className="btn btn-s text-[var(--text-danger)] hover:bg-[var(--bg-danger-subtle)]"><Trash2 /> Delete my post</button>
              </form>
            ) : (
              <>
                <form action={toggleSupport}>
                  <input type="hidden" name="id" value={t.id} />
                  <button className={`btn btn-s ${sup ? "text-[var(--text-accent)]" : "text-ink-2 hover:bg-[var(--bg-subtle)]"}`} aria-pressed={!!sup}><Heart fill={sup ? "currentColor" : "none"} /> {sup ? "Support sent" : "Send support"}</button>
                </form>
                <form action={hideThread}>
                  <input type="hidden" name="id" value={t.id} />
                  <button className="btn btn-s text-ink-2 hover:bg-[var(--bg-subtle)]"><EyeOff /> Hide thread</button>
                </form>
                <ReportMenu type="thread" id={t.id} />
              </>
            )}
          </div>
        </article>

        {t.status === "published" && (
          <section aria-labelledby="replies" className="grid gap-4">
            <h2 id="replies" className="t-h3">{replies.length === 0 ? "No replies yet" : replies.length === 1 ? "1 reply" : `${replies.length} replies`}</h2>
            {replies.length > 0 && (
              <ol className="card grid gap-0 divide-y divide-[var(--border-subtle)] px-6">
                {replies.map((r) => {
                  const own = r.author_id === me.id;
                  const isHelp = helpfulSet.has(r.id);
                  return (
                    <li key={r.id} className="flex gap-3 py-5">
                      <AliasAvatar alias={r.author_alias} size={32} />
                      <div className="grid flex-1 gap-2">
                        <p className="t-label-m">{r.author_alias ?? "Former member"}{own ? " (you)" : ""} <span className="t-caption quiet font-medium">· {timeAgo(r.created_at)}</span></p>
                        <p className="t-body-m whitespace-pre-wrap break-words">{r.body}</p>
                        <div className="flex flex-wrap items-center gap-1 t-label-s">
                          {own ? (
                            <form action={deleteOwn}>
                              <input type="hidden" name="type" value="reply" /><input type="hidden" name="id" value={r.id} /><input type="hidden" name="back" value={`/rooms/${t.id}`} />
                              <button className="btn btn-s !min-h-9 text-ink-3 hover:text-[var(--text-danger)]"><Trash2 /> Delete</button>
                            </form>
                          ) : (
                            <>
                              <form action={toggleHelpful}>
                                <input type="hidden" name="id" value={r.id} /><input type="hidden" name="thread_id" value={t.id} />
                                <button className={`btn btn-s !min-h-9 ${isHelp ? "text-[var(--text-accent)]" : "text-ink-3 hover:text-ink"}`} aria-pressed={isHelp}><Heart fill={isHelp ? "currentColor" : "none"} /> Helpful</button>
                              </form>
                              <ReportMenu type="reply" id={r.id} compact />
                            </>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
            <ReplyBox threadId={t.id} alias={myAlias?.alias ?? null} />
          </section>
        )}
      </div>
      <aside className="grid content-start gap-5">
        <AnonymityNote />
        <RoomRules />
        <NeedSomeone />
      </aside>
    </div>
  );
}
