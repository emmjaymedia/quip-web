import Link from "next/link";
import { ExternalLink, Phone, MessageSquare, Wind } from "lucide-react";
import { db } from "@/lib/supabase/admin";

export const metadata = { title: "Get help now" };

type Resource = { id: string; region: string; name: string; description: string | null; phone: string | null; sms: string | null; url: string | null; hours: string | null };

const FALLBACK: Resource[] = [
  { id: "fah", region: "GLOBAL", name: "Find A Helpline", description: "Free, confidential helplines in your country, searchable by topic.", phone: null, sms: null, url: "https://findahelpline.com", hours: null },
  { id: "bw", region: "GLOBAL", name: "Befrienders Worldwide", description: "Emotional support centres around the world.", phone: null, sms: null, url: "https://befrienders.org", hours: null },
];

const regionName = (code: string) => {
  if (code === "GLOBAL") return "Anywhere";
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};

export default async function HelpPage({ searchParams }: PageProps<"/help">) {
  const { region } = await searchParams;
  const admin = db();
  let all: Resource[] = FALLBACK;
  if (admin) {
    const { data } = await admin.from("support_resources").select("id, region, name, description, phone, sms, url, hours").order("sort");
    if (data?.length) all = data as Resource[];
  }
  const regions = Array.from(new Set(all.map((r) => r.region).filter((r) => r !== "GLOBAL"))).sort((a, b) => regionName(a).localeCompare(regionName(b)));
  const chosen = typeof region === "string" && regions.includes(region) ? region : null;
  const local = chosen ? all.filter((r) => r.region === chosen) : [];
  const global = all.filter((r) => r.region === "GLOBAL");

  return (
    <div className="pb-16">
      <section className="border-b border-[var(--border-support)] bg-[var(--bg-support-subtle)]">
        <div className="wrap reading grid gap-5 py-12 md:py-16">
          <h1 className="t-h1 text-balance">If you&apos;re in danger right now, call your local emergency number.</h1>
          <p className="t-body-l">
            For example 112 across the EU and many other countries, 911 in the US and Canada, 999 in the UK, or 000 in Australia. If you can&apos;t speak, many services accept a text.
          </p>
          <p className="t-body-m muted">Quip is peer support, not a crisis service. The people below are trained to help, free and confidential.</p>
        </div>
      </section>

      <div className="wrap reading grid gap-10 pt-10">
        {regions.length > 0 && (
          <form className="grid gap-3 sm:flex sm:items-end" action="/help">
            <label className="field flex-1">
              <span>Where are you?</span>
              <select name="region" className="select" defaultValue={chosen ?? ""}>
                <option value="">Choose a country</option>
                {regions.map((r) => <option key={r} value={r}>{regionName(r)}</option>)}
              </select>
            </label>
            <button className="btn btn-support">Show support</button>
          </form>
        )}

        {chosen && (
          <section aria-labelledby="local" className="grid gap-4">
            <h2 id="local" className="t-title-l">In {regionName(chosen)}</h2>
            <ResourceList items={local} />
          </section>
        )}

        <section aria-labelledby="anywhere" className="grid gap-4">
          <h2 id="anywhere" className="t-title-l">{chosen ? "Anywhere in the world" : "Find a helpline near you"}</h2>
          <ResourceList items={global} />
        </section>

        <section className="block grid gap-3 p-6">
          <h2 className="t-title-m">Need a moment first?</h2>
          <p className="t-body-s muted">Slowing your breathing can take the edge off while you decide what to do next.</p>
          <Link href="/rituals/breathe" className="btn btn-secondary w-fit"><Wind /> Breathe with me</Link>
        </section>
      </div>
    </div>
  );
}

function ResourceList({ items }: { items: Resource[] }) {
  return (
    <ul className="grid gap-3">
      {items.map((r) => (
        <li key={r.id} className="card grid gap-3 p-5">
          <div className="grid gap-1">
            <h3 className="t-title-m">{r.name}</h3>
            {r.description && <p className="t-body-s muted">{r.description}</p>}
            {r.hours && <p className="t-caption quiet">{r.hours}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            {r.phone && <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="btn btn-support btn-s"><Phone /> Call {r.phone}</a>}
            {r.sms && <a href={`sms:${r.sms.replace(/[^\d+]/g, "")}`} className="btn btn-secondary btn-s"><MessageSquare /> Text {r.sms}</a>}
            {r.url && <a href={r.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-s"><ExternalLink /> Visit website</a>}
          </div>
        </li>
      ))}
    </ul>
  );
}
