"use client";

import { Moon, Sun } from "lucide-react";

/** Flips between Day and Dusk and remembers the choice in comfort settings. */
export function ThemeToggle() {
  const toggle = () => {
    const d = document.documentElement;
    const next = d.dataset.theme === "dusk" ? "day" : "dusk";
    d.dataset.theme = next;
    try {
      const c = JSON.parse(localStorage.getItem("quip-comfort") || "{}");
      localStorage.setItem("quip-comfort", JSON.stringify({ ...c, theme: next }));
      window.dispatchEvent(new Event("quip-comfort"));
    } catch {}
  };

  // Icons swap with CSS from <html data-theme>, so the server render never mismatches.
  return (
    <button type="button" onClick={toggle} className="theme-toggle btn btn-s !min-h-11 !px-3 text-ink-2 hover:bg-[var(--bg-subtle)] hover:text-ink">
      <Moon className="theme-icon-moon" aria-hidden />
      <Sun className="theme-icon-sun" aria-hidden />
      <span className="theme-label-dusk sr-only">Switch to night mode</span>
      <span className="theme-label-day sr-only">Switch to day mode</span>
    </button>
  );
}
