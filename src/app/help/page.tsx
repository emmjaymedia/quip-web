import Link from "next/link";
import { ArrowRight, Info, MessageSquare, Phone, Search, Siren } from "lucide-react";
import { db } from "@/lib/supabase/admin";
import { RegionSelect } from "@/components/RegionSelect";

export const metadata = { title: "Safety & help" };

type Resource = { id: string; region: string; name: string; description: string | null; phone: string | null; sms: string | null; url: string | null; hours: string | null; verified_at: string | null };

const regionName = (code: string) => {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};
const tel = (n: string) => `tel:${n.replace(/[^\d+]/g, "")}`;

function Card({ icon: Icon, title, body, action }: { icon: typeof Phone; title: string; body: string; action: React.ReactNode }) {
  return (
    <div className="card grid content-start gap-4 p-6">
      <div className="flex gap-4">
        <span className="badge bg-[var(--bg-support-subtle)] text-[var(--text-support)]"><Icon aria-hidden /></span>
        <div className="grid gap-0.5"><h2 className="t-title-m">{title}</h2><p className="t-body-s muted">{body}</p></div>
      </div>
      {action}
    </div>
  );
}

export default async function HelpPage({ searchParams }: PageProps<"/help">) {
  const { region } = await searchParams;
  const admin = db();
  let all: Resource[] = [];
  if (admin) {
    const { data } = await admin.from("support_resources").select("id, region, name, description, phone, sms, url, hours, verified_at").order("sort");
    all = (data ?? []) as Resource[];
  }
  const regions = Array.from(new Set(all.map((r) => r.region).filter((r) => r !== "GLOBAL"))).sort((a, b) => regionName(a).localeCompare(regionName(b)));
  const chosen = typeof region === "string" && regions.includes(region) ? region : null;
  const local = chosen ? all.filter((r) => r.region === chosen) : [];
  const crisis = local.find((r) => r.phone);
  const text = local.find((r) => r.sms);
  const verified = local.map((r) => r.verified_at).filter(Boolean).sort().pop();

  return (
    <div>
      <section className="bg-[var(--bg-support-subtle)]">
        <div className="mx-auto grid max-w-[1200px] gap-5 px-5 py-12 md:px-10 md:py-16">
          <p className="t-overline text-[var(--text-support)]">Help is always free &middot; no account needed</p>
          <h1 className="font-serif text-[clamp(2.5rem,5vw,3.75rem)] font-light leading-[1.07] tracking-[-0.02em]">Reach a person who can help</h1>
          <p className="t-body-l muted max-w-[640px]">If you or someone else is in immediate danger, call your local emergency number now. Quip can&apos;t contact anyone for you, but these services can.</p>
          {regions.length > 0 && <RegionSelect regions={regions.map((r) => ({ code: r, name: regionName(r) }))} value={chosen} />}
        </div>
      </section>

      <section className="mx-auto grid max-w-[1200px] gap-5 px-5 py-12 md:grid-cols-2 md:px-10">
        <Card icon={Siren} title="Emergency services" body="Immediate danger to you or someone else." action={<p className="t-label-m">Call your local emergency number, such as 112, 911 or 999.</p>} />
        <Card
          icon={Phone}
          title="Crisis line (24/7)"
          body={crisis ? `${crisis.name}. ${crisis.description ?? "Free, confidential support by phone."}` : "Free, confidential support by phone, any time."}
          action={crisis?.phone ? <a href={tel(crisis.phone)} className="btn btn-support btn-s w-fit"><Phone /> Call {crisis.phone}</a> : <a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer" className="btn btn-support btn-s w-fit"><Search /> Find the line in your country</a>}
        />
        <Card
          icon={MessageSquare}
          title="Text support"
          body="If talking out loud feels like too much."
          action={text?.sms ? <a href={`sms:${text.sms.replace(/[^\d+]/g, "")}`} className="btn btn-support btn-s w-fit"><MessageSquare /> Text {text.sms}</a> : <a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer" className="btn btn-support btn-s w-fit"><MessageSquare /> Find text support</a>}
        />
        <Card icon={Search} title="Find a helpline" body="An independent directory of verified services worldwide." action={<a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer" className="btn btn-support btn-s w-fit"><ArrowRight /> Open directory</a>} />

        {local.filter((r) => r !== crisis && r !== text).map((r) => (
          <Card key={r.id} icon={Phone} title={r.name} body={r.description ?? ""} action={
            <div className="flex flex-wrap gap-2">
              {r.phone && <a href={tel(r.phone)} className="btn btn-support btn-s"><Phone /> Call {r.phone}</a>}
              {r.url && <a href={r.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-s">Website</a>}
            </div>
          } />
        ))}

        <div className="flex gap-3 rounded-[var(--quip-radius-lg)] border border-[var(--border-brand)] bg-[var(--bg-brand-subtle)] p-4 md:col-span-2">
          <Info className="mt-0.5 size-5 flex-none text-[var(--text-brand)]" aria-hidden />
          <div className="grid gap-1">
            <p className="t-label-m">Resources are reviewed</p>
            <p className="t-body-s muted">
              Every number is checked against the official source before it&apos;s listed here.{verified ? ` Last verified ${new Date(verified).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}.` : " Country lines are being added; until then, the directory above lists verified services."}
            </p>
          </div>
        </div>
        <p className="t-body-s muted md:col-span-2">Need a moment first? <Link href="/rituals/breathe" className="text-[var(--text-brand)] underline">Breathe with me</Link> can take the edge off while you decide.</p>
      </section>
    </div>
  );
}
