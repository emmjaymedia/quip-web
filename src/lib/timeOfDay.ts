"use client";

import { useSyncExternalStore } from "react";

export type Period = "late" | "dawn" | "day" | "evening" | "night";

export function periodFor(hour: number): Period {
  if (hour < 5) return "late";
  if (hour < 9) return "dawn";
  if (hour < 17) return "day";
  if (hour < 21) return "evening";
  return "night";
}

export const GREETING: Record<Period, { title: string; placeholder: string; quip: string }> = {
  late: { title: "Still up? That's okay.", placeholder: "What's keeping you awake?", quip: "Still up? I'm glad you're here." },
  dawn: { title: "Morning. How are you arriving today?", placeholder: "What's on your mind this morning?", quip: "Morning. No rush here." },
  day: { title: "Take a breath. You made it here.", placeholder: "What's on your mind today?", quip: "Hi, I'm Quip." },
  evening: { title: "Evening. How was today, really?", placeholder: "What's on your mind this evening?", quip: "Evening. Let the day settle." },
  night: { title: "It's late. You don't have to carry it alone.", placeholder: "What's on your mind tonight?", quip: "It's late. I'm here." },
};

// Re-check every minute so a page left open drifts with the evening.
const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 60_000);
  return () => clearInterval(id);
};

/** The visitor's local period, or null during server render and hydration. */
export function usePeriod(): Period | null {
  return useSyncExternalStore(subscribe, () => periodFor(new Date().getHours()), () => null);
}
