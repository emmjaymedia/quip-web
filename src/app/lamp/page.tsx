import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { LAMP_COSTS, LAMP_URL } from "@/lib/config";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Keep the lamp lit" };

const usd = (n: number) => new Intl.NumberFormat("en", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export default function LampPage() {
  const total = LAMP_COSTS.items.reduce((s, i) => s + i.amount, 0);
  return (
    <div className="wrap pb-16">
      <PageHeader
        title={<>Quip is free for everyone. <em className="accent">Help keep the lamp lit.</em></>}
        lead="There are no ads, no subscriptions and no paywalls. Quip keeps running because some people chip in so that everyone else can talk for free."
      />
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <section className="card card-pad grid content-start gap-6" aria-labelledby="costs">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="costs" className="t-title-l">What it costs to run each month</h2>
            <span className="tag tag-neutral">{LAMP_COSTS.updated}</span>
          </div>
          <table className="w-full t-body-m">
            <caption className="sr-only">Monthly running costs</caption>
            <tbody>
              {LAMP_COSTS.items.map((i) => (
                <tr key={i.label} className="border-b border-line">
                  <th scope="row" className="py-3 text-left font-normal">{i.label}</th>
                  <td className="py-3 text-right tabular-nums">{usd(i.amount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" className="pt-4 text-left t-label-l">Total</th>
                <td className="pt-4 text-right t-label-l tabular-nums">{usd(total)}</td>
              </tr>
            </tfoot>
          </table>
          <p className="t-body-s muted">Every contribution goes to these costs first. Anything left over funds moderator training and better crisis support.</p>
        </section>

        <section className="grid content-start gap-6 rounded-[var(--quip-radius-xl)] bg-[var(--bg-lamp-subtle)] p-6 md:p-8" aria-labelledby="give">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/illustrations/lanterns.svg" alt="" width={96} height={96} className="rounded-[var(--quip-radius-lg)]" />
          <h2 id="give" className="t-h3">Chip in what feels right</h2>
          <p className="t-body-m muted">Once or monthly, any amount. You&apos;ll never get more features for paying, and you&apos;ll never be asked twice in a conversation.</p>
          {LAMP_URL ? (
            <a href={LAMP_URL} target="_blank" rel="noopener noreferrer" className="btn btn-lamp btn-l">Contribute <ExternalLink /></a>
          ) : (
            <button className="btn btn-lamp btn-l" disabled aria-disabled>Contributions open soon</button>
          )}
          <p className="t-caption quiet">Payments are handled securely by our payment partner. Quip never sees your card details.</p>
        </section>
      </div>
      <p className="mt-10 t-body-s muted">Can&apos;t give? That&apos;s completely okay. Being kind in the <Link href="/rooms" className="text-[var(--text-brand)] underline">rooms</Link> keeps the lamp lit too.</p>
    </div>
  );
}
