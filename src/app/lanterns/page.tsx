import Link from "next/link";
import { cookies } from "next/headers";
import { Heart } from "lucide-react";
import { getProfile } from "@/lib/auth";
import { hasSupabase } from "@/lib/config";
import { db } from "@/lib/supabase/admin";
import { sendWarmth } from "@/app/actions/lanterns";
import { LanternForm } from "@/components/LanternForm";
import { ReportMenu } from "@/components/ReportMenu";

export const metadata = { title: "Lantern sky" };

type Lantern = { id: string; body: string; created_at: string; author_id: string | null };

// Deterministic, gentle variety per lantern.
const seeded = (id: string, n: number) => parseInt(id.replace(/-/g, "").slice(0, 6), 16) % n;

export default async function LanternSky() {
  const me = await getProfile();
  const admin = db();
  let lanterns: Lantern[] = [];
  let warmed = new Set<string>();
  if (admin) {
    const { data } = await admin
      .from("lanterns")
      .select("id, body, created_at, author_id")
      .eq("status", "lit")
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(36);
    lanterns = (data ?? []) as Lantern[];
    const guestKey = (await cookies()).get("quip_wk")?.value;
    const key = me?.id ?? (guestKey ? `g:${guestKey}` : null);
    if (key && lanterns.length) {
      const { data: w } = await admin.from("warmth").select("lantern_id").eq("giver_key", key).in("lantern_id", lanterns.map((l) => l.id));
      warmed = new Set((w ?? []).map((r) => r.lantern_id));
    }
  }

  return (
    <div className="night relative min-h-[calc(100dvh-4rem)] overflow-hidden">
      <div className="stars" aria-hidden />
      <div className="wrap relative grid gap-10 py-12 md:py-16">
        <header className="grid max-w-2xl gap-4">
          <h1 className="t-display-m text-balance text-[var(--quip-paper-50)]">
            The lantern sky. <em className="accent">Nobody here is alone.</em>
          </h1>
          <p className="t-body-l text-[var(--text-on-night-muted)]">
            Each lantern is one line from someone tonight. They glow for a day, then fade. If one speaks to you, send it warmth. There are no counts and no replies.
          </p>
        </header>

        <div className="max-w-2xl">
          {me ? (
            <LanternForm />
          ) : (
            <div className="glass flex flex-wrap items-center justify-between gap-4 p-6">
              <p className="t-body-m text-[var(--quip-paper-50)]">Join free to light a lantern of your own.</p>
              <Link href="/join?next=/lanterns" className="btn btn-lamp">Join to light one</Link>
            </div>
          )}
        </div>

        {lanterns.length === 0 ? (
          <div className="grid justify-items-center gap-4 py-12 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/illustrations/lanterns.svg" alt="" width={200} height={200} className="drift rounded-[var(--quip-radius-xl)] opacity-90" />
            <p className="t-title-m text-[var(--quip-paper-50)]">{hasSupabase ? "The sky is clear right now" : "The sky lights up once the database is connected"}</p>
            <p className="t-body-s text-[var(--text-on-night-muted)]">Be the first lantern tonight.</p>
          </div>
        ) : (
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {lanterns.map((l, i) => {
              const hue = seeded(l.id, 3);
              const delay = (seeded(l.id, 40) / 10).toFixed(1);
              const warm = warmed.has(l.id);
              const mine = me?.id === l.author_id;
              return (
                <li key={l.id} className={`drift grid gap-4 ${i % 2 ? "sm:translate-y-8" : ""}`} style={{ animationDelay: `-${delay}s`, animationDuration: `${7 + hue}s` }}>
                  <div className="lantern-in grid gap-4" style={{ animationDelay: `${Math.min(i, 8) * 90}ms` }}>
                  <div
                    className="relative rounded-[28px_28px_20px_20px] p-6 shadow-[0_0_48px_rgb(252_212_92/0.28)]"
                    style={{ background: ["linear-gradient(170deg,#fff2c7,#fcd45c 70%,#ee8556)", "linear-gradient(170deg,#fff2c7,#fcd45c 60%,#f9b38d)", "linear-gradient(170deg,#fff8e0,#ffe694 65%,#ee8556)"][hue] }}
                  >
                    <p className="font-serif text-lg leading-snug text-[var(--quip-ink-900)]">{l.body}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-1">
                    {mine ? (
                      <span className="t-caption text-[var(--text-on-night-muted)]">Your lantern</span>
                    ) : (
                      <form action={sendWarmth}>
                        <input type="hidden" name="id" value={l.id} />
                        <button className={`btn btn-s ${warm ? "text-[var(--quip-lamp-400)]" : "text-[var(--quip-paper-50)] hover:bg-white/10"}`} disabled={warm} aria-pressed={warm}>
                          <Heart fill={warm ? "currentColor" : "none"} /> {warm ? "Warmth sent" : "Send warmth"}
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
      </div>
    </div>
  );
}
