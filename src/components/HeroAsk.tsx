"use client";

import { ArrowUp } from "lucide-react";
import { GREETING, usePeriod } from "@/lib/timeOfDay";

/** The landing page's "what's on your mind" box, greeting the visitor for their time of day. */
export function HeroAsk() {
  const period = usePeriod();
  const g = period ? GREETING[period] : null;
  return (
    <form action="/talk" className="grid max-w-xl gap-3">
      <label htmlFor="q" className="min-h-7 t-title-m transition-opacity duration-700" style={{ opacity: g ? 1 : 0 }}>
        {g?.title ?? "What's on your mind?"}
      </label>
      <div className="flex items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] p-2 pl-5 shadow-[var(--shadow-md)] transition-[border-color,box-shadow] duration-200 focus-within:border-[var(--border-focus)] focus-within:shadow-[var(--shadow-lg)]">
        <input id="q" name="q" maxLength={500} autoComplete="off" placeholder={g?.placeholder ?? "What's on your mind?"} className="min-w-0 flex-1 bg-transparent py-2 t-body-m outline-none placeholder:text-ink-3" />
        <button className="btn btn-primary !min-h-11 !px-4" aria-label="Start talking">
          <ArrowUp />
        </button>
      </div>
    </form>
  );
}
