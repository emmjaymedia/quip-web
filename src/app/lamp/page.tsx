import { Share } from "lucide-react";
import { LAMP_COSTS, LAMP_URL } from "@/lib/config";
import { LampCard } from "@/components/LampCard";
import { GiveCard, ShareButtons } from "@/components/LampActions";

export const metadata = { title: "Keep the lamp lit" };

const usd = (n: number) => new Intl.NumberFormat("en", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export default function LampPage() {
  const total = LAMP_COSTS.items.reduce((s, i) => s + i.amount, 0);
  return (
    <div style={{ background: "var(--gradient-dawn)" }}>
      <div className="mx-auto grid max-w-[720px] gap-10 px-5 py-12 md:py-20">
        <LampCard cta="#give" />

        <div className="grid gap-5 t-body-l muted">
          <p>Quip has no ads, no investors chasing growth, and nothing to sell you. It exists because a hard moment deserves somewhere quieter than a feed.</p>
          <p>But it isn&apos;t free to run. The AI listener, the servers, and the tools our moderators use all cost money every night. Here is exactly where it goes.</p>
        </div>

        <section className="card overflow-hidden" aria-labelledby="costs">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-6 py-5">
            <h2 id="costs" className="t-title-m">This month&apos;s running costs</h2>
            <span className="t-caption muted">{LAMP_COSTS.updated}</span>
          </div>
          <table className="w-full">
            <caption className="sr-only">Monthly running costs</caption>
            <tbody>
              {LAMP_COSTS.items.map((i) => (
                <tr key={i.label} className="border-b border-line">
                  <th scope="row" className="px-6 py-5 text-left t-body-m font-normal muted">{i.label}</th>
                  <td className="px-6 py-5 text-right t-body-m tabular-nums">{usd(i.amount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" className="px-6 py-5 text-left t-label-l">Total</th>
                <td className="px-6 py-5 text-right t-label-l tabular-nums">{usd(total)}</td>
              </tr>
            </tfoot>
          </table>
        </section>

        <section id="give" className="grid scroll-mt-24 gap-6" aria-labelledby="ways">
          <h2 id="ways" className="t-h2">Ways to help</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <GiveCard url={LAMP_URL} />
            <div className="card grid content-start gap-4 p-6">
              <div className="flex items-center gap-4">
                <span className="badge bg-[var(--bg-brand-subtle)] text-[var(--text-brand)]"><Share aria-hidden /></span>
                <h3 className="t-title-l">Share with one person</h3>
              </div>
              <p className="t-body-m muted">Word of mouth is how most people find Quip. Send it to someone who might need it tonight.</p>
              <ShareButtons />
            </div>
          </div>
          <p className="t-quote text-[1.75rem] muted">~ The small team behind Quip</p>
        </section>
      </div>
    </div>
  );
}
