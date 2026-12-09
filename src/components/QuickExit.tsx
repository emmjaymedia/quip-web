"use client";

import { useEffect } from "react";
import { LogOut } from "lucide-react";

const SAFE_URL = "https://www.google.com/search?q=weather+today";

function leave() {
  try {
    sessionStorage.clear();
  } catch {}
  window.location.replace(SAFE_URL);
}

/** Leave-quickly control: button plus Esc pressed twice within a second. */
export function QuickExit() {
  useEffect(() => {
    let last = 0;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const now = Date.now();
      if (now - last < 1000) leave();
      last = now;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <button
      onClick={leave}
      className="btn btn-s fixed bottom-4 right-4 z-30 !min-h-11 max-sm:!px-3 border-[var(--border-default)] bg-[var(--bg-surface)] text-ink-2 shadow-[var(--shadow-md)] hover:text-ink"
      aria-label="Leave this site quickly"
    >
      <LogOut /> <span className="hidden sm:inline">Leave quickly</span>
    </button>
  );
}
