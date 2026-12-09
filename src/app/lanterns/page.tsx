import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowRight, Heart } from "lucide-react";
import { getProfile } from "@/lib/auth";
import { db } from "@/lib/supabase/admin";
import { sendWarmth } from "@/app/actions/lanterns";
import { LanternForm } from "@/components/LanternForm";
import { LanternGlyph } from "@/components/Lantern";
import { ReportMenu } from "@/components/ReportMenu";

export const metadata = { title: "Lantern sky" };

type Lantern = { id: string; body: string; author_id: string | null };

export default async function LanternSky() {
  const me = await getProfile();
  const admin = db();
  let lanterns: Lantern[] = [];
  let warmed = new Set<string>();
  if (admin) {
    const { data } = await admin
      .from("lanterns")
      .select("id, body, author_id")
      .eq("status", "lit")
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(30);
    lanterns = (data ?? []) as Lantern[];
    const guestKey = (await cookies()).get("quip_wk")?.value;
    const key = me?.id ?? (guestKey ? `g:${guestKey}` : null);
    if (key && lanterns.length) {
      const { data: w } = await admin.from("warmth").select("lantern_id").eq("giver_key", key).in("lantern_id", lanterns.map((l) => l.id));
      warmed = new Set((w ?? []).map((r) => r.lantern_id));
    }
  }

  return (
    <div className="night-page relative min-h-[calc(100dvh-73px)] overflow-hidden" style={{ background: "linear-gradient(180deg,#1b1840 0%,#13213f 100%)" }}>
      <div className="stars" aria-hidden />
      <div className="relative mx-auto grid max-w-[1440px] gap-10 px-5 py-12 md:px-10 md:py-16">
        <header className="grid justify-items-center gap-3 text-center">
          <p className="t-overline text-[var(--quip-ink-300)]">Lantern sky</p>
          <h1 className="font-serif text-[clamp(2.25rem,4vw,3rem)] font-light leading-[1.12] tracking-[-0.02em] text-[var(--quip-paper-50)]">You&apos;re not the only one awake.</h1>
        </header>

        {lanterns.length === 0 ? (
          <div className="grid justify-items-center gap-3 py-10 text-center">
            <div className="flex items-end gap-6" aria-hidden>
              <LanternGlyph size={72} className="drift opacity-60" />
              <LanternGlyph size={110} className="drift" />
              <LanternGlyph size={60} className="drift opacity-50" />
            </div>
            <p className="t-title-m text-[var(--quip-paper-50)]">The sky is quiet right now</p>
            <p className="t-body-s text-[var(--quip-ink-300)]">Be the first lantern tonight.</p>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-5">
            {lanterns.map((l, i) => {
              const warm = warmed.has(l.id);
              const mine = me?.id === l.author_id;
              const lift = ["lg:pt-0", "lg:pt-20", "lg:pt-6", "lg:pt-16", "lg:pt-2"][i % 5];
              return (
                <li key={l.id} className={`lantern-in grid justify-items-center ${lift}`} style={{ animationDelay: `${Math.min(i, 10) * 90}ms` }}>
                  <LanternGlyph size={88} className="drift -mb-6" />
                  <div className="grid w-full max-w-[240px] gap-1.5 rounded-[var(--quip-radius-lg)] border border-white/10 bg-white/[0.08] px-4 py-3 backdrop-blur-sm">
                    <p className="t-body-s text-[var(--quip-paper-50)] break-words">{l.body}</p>
                    <div className="flex items-center justify-between gap-2">
                      {mine ? (
                        <span className="t-label-s text-[var(--quip-ink-300)]">Your lantern</span>
                      ) : (
                        <form action={sendWarmth}>
                          <input type="hidden" name="id" value={l.id} />
                          <button className={`inline-flex min-h-8 items-center gap-1.5 t-label-s ${warm ? "text-[var(--quip-lamp-400)]" : "text-[var(--quip-lamp-400)] hover:underline"}`} disabled={warm} aria-pressed={warm}>
                            <Heart className="size-4" fill={warm ? "currentColor" : "none"} aria-hidden /> {warm ? "Warmth sent" : "Send warmth"}
                          </button>
                        </form>
                      )}
                      {!mine && <ReportMenu type="lantern" id={l.id} compact />}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="grid gap-3">
          {me ? (
            <LanternForm />
          ) : (
            <div className="mx-auto flex w-full max-w-[720px] flex-wrap items-center justify-between gap-3 rounded-full border border-white/15 bg-white/[0.06] py-2 pl-6 pr-2">
              <p className="t-body-m text-[var(--quip-paper-50)]">Join free to light a lantern of your own.</p>
              <Link href="/join?next=/lanterns" className="btn btn-lamp btn-s"><ArrowRight /> Join to light one</Link>
            </div>
          )}
          <p className="text-center t-caption text-[var(--quip-ink-300)]">Checked for safety before it rises &middot; fades after 24 hours &middot; no replies, no profiles, no counts</p>
        </div>
      </div>
    </div>
  );
}
