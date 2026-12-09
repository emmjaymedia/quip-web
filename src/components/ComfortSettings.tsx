"use client";

import { useSyncExternalStore } from "react";

type Comfort = { theme: "system" | "day" | "dusk"; text: "md" | "lg" | "xl"; motion: "full" | "reduce" };
const DEFAULTS: Comfort = { theme: "system", text: "md", motion: "full" };

function apply(c: Comfort) {
  const d = document.documentElement;
  const h = new Date().getHours();
  const night = matchMedia("(prefers-color-scheme: dark)").matches || h >= 20 || h < 6;
  d.dataset.theme = c.theme === "system" ? (night ? "dusk" : "day") : c.theme;
  if (c.text === "md") delete d.dataset.text; else d.dataset.text = c.text;
  if (c.motion === "reduce") d.dataset.motion = "reduce"; else delete d.dataset.motion;
}

const read = () => { try { return localStorage.getItem("quip-comfort") || "{}"; } catch { return "{}"; } };
const subscribe = (cb: () => void) => {
  window.addEventListener("quip-comfort", cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener("quip-comfort", cb); window.removeEventListener("storage", cb); };
};

const GROUPS = [
  { key: "theme", label: "Appearance", options: [["system", "Automatic"], ["day", "Day"], ["dusk", "Dusk"]] },
  { key: "text", label: "Text size", options: [["md", "Default"], ["lg", "Larger"], ["xl", "Largest"]] },
  { key: "motion", label: "Motion", options: [["full", "Gentle motion"], ["reduce", "Reduce motion"]] },
] as const;

export function ComfortSettings() {
  const raw = useSyncExternalStore(subscribe, read, () => "{}");
  let c = DEFAULTS;
  try { c = { ...DEFAULTS, ...JSON.parse(raw) }; } catch {}
  const update = (patch: Partial<Comfort>) => {
    const next = { ...c, ...patch };
    apply(next);
    try { localStorage.setItem("quip-comfort", JSON.stringify(next)); } catch {}
    window.dispatchEvent(new Event("quip-comfort"));
  };
  return (
    <div className="grid gap-8">
      {GROUPS.map((g) => (
        <fieldset key={g.key} className="grid gap-3">
          <legend className="t-title-m mb-3">{g.label}</legend>
          <div role="radiogroup" className="flex flex-wrap gap-2">
            {g.options.map(([v, l]) => (
              <button key={v} type="button" role="radio" aria-checked={c[g.key] === v} className="chip" onClick={() => update({ [g.key]: v } as Partial<Comfort>)}>{l}</button>
            ))}
          </div>
        </fieldset>
      ))}
      <p className="-mt-4 t-body-s muted">Automatic follows your device, and switches to Dusk after 8pm.</p>
      <div className="block grid gap-2 p-5">
        <h2 className="t-title-m">Leave quickly</h2>
        <p className="t-body-s muted">Press Esc twice, or use the Leave quickly button at the bottom of every page. It opens a weather search and replaces this page in your history.</p>
      </div>
    </div>
  );
}
