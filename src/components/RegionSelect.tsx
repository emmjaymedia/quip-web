"use client";

import { useRouter } from "next/navigation";

export function RegionSelect({ regions, value }: { regions: { code: string; name: string }[]; value: string | null }) {
  const router = useRouter();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 rounded-[var(--quip-radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] py-1 pl-4 pr-2 shadow-[var(--shadow-sm)]">
        <span className="t-label-s muted">Your region:</span>
        <select className="bg-transparent py-2 t-label-m outline-none" value={value ?? ""} onChange={(e) => router.replace(e.target.value ? `/help?region=${e.target.value}` : "/help", { scroll: false })}>
          <option value="">Choose a country</option>
          {regions.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}
        </select>
      </label>
      <span className="t-caption muted">Chosen by you. We never guess your location.</span>
    </div>
  );
}
