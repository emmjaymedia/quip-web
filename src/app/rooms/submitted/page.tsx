import Link from "next/link";
import { Clock, LifeBuoy, MessageCircle } from "lucide-react";

export const metadata = { title: "Sent for review" };

export default async function Submitted({ searchParams }: PageProps<"/rooms/submitted">) {
  const { care } = await searchParams;
  return (
    <section className="flex min-h-[calc(100dvh-73px)] items-center justify-center px-5 py-16" style={{ background: "var(--gradient-dawn)" }}>
      <div className="grid w-full max-w-[560px] justify-items-center gap-6 text-center">
        <span className="badge !size-14 bg-[var(--bg-brand-subtle)] text-[var(--text-brand)]"><Clock className="!size-6" aria-hidden /></span>
        <h1 className="t-h1 text-balance">Sent. <em className="accent">A moderator will read it soon.</em></h1>
        <p className="t-body-l muted">Every post is read by a person before it appears, usually within a few hours. You&apos;ll see its status under Your activity in the room and in My space.</p>
        {care && (
          <div className="notice notice-support w-full text-left">
            <LifeBuoy aria-hidden />
            <div className="grid gap-3">
              <p className="t-body-m">It sounds like things might be really hard right now. You don&apos;t have to wait for replies to talk to someone.</p>
              <Link href="/help" className="btn btn-support btn-s w-fit">Reach a person now</Link>
            </div>
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/rooms" className="btn btn-primary">Back to the room</Link>
          <Link href="/talk" className="btn btn-secondary"><MessageCircle /> Talk privately while you wait</Link>
        </div>
      </div>
    </section>
  );
}
