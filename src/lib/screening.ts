/**
 * Lightweight, rules-based screening. This is a first line only: it is tuned to
 * over-trigger support, never to diagnose. A model-based check replaces it in the AI phase.
 */
export type Risk = "none" | "concern" | "urgent";

const URGENT = [
  /\b(kill|end|hurt|harm)\s+(myself|my\s*self|my\s+life)\b/i,
  /\bsuicid(e|al)\b/i,
  /\b(want|going|plan(ning)?)\s+to\s+die\b/i,
  /\bend\s+it\s+all\b/i,
  /\bno\s+reason\s+to\s+(live|go\s+on)\b/i,
  /\b(overdose|od)\s+(on|tonight)\b/i,
  /\bcut(ting)?\s+myself\b/i,
  /\bself[-\s]?harm\b/i,
  /\b(he|she|they|someone)\s+(is\s+)?(hitting|hurting|abusing)\s+me\b/i,
  /\bnot\s+safe\s+(at\s+home|right\s+now)\b/i,
];

const CONCERN = [
  /\bhopeless\b/i,
  /\bcan'?t\s+(go\s+on|take\s+(it|this)\s+anymore|cope)\b/i,
  /\bwish\s+i\s+(wasn'?t|weren'?t)\s+(here|alive|born)\b/i,
  /\bbetter\s+off\s+without\s+me\b/i,
  /\bpanic\s+attack\b/i,
  /\bhaven'?t\s+(eaten|slept)\s+in\s+days\b/i,
];

export function assessRisk(text: string): Risk {
  if (URGENT.some((r) => r.test(text))) return "urgent";
  if (CONCERN.some((r) => r.test(text))) return "concern";
  return "none";
}

export type PiiHit = "email" | "phone" | "link" | "handle" | "address";

const PII: [PiiHit, RegExp][] = [
  ["email", /[\w.+-]+@[\w-]+\.[\w.-]+/],
  ["phone", /(?:\+?\d[\s().-]?){8,}\d/],
  ["link", /\b(?:https?:\/\/|www\.)\S+/i],
  ["handle", /(^|\s)@[a-z0-9_.]{3,}/i],
  ["address", /\b\d{1,5}\s+\w+(\s\w+)?\s+(street|st|road|rd|avenue|ave|lane|ln|close|drive|dr)\b/i],
];

export function findPii(text: string): PiiHit[] {
  return PII.filter(([, r]) => r.test(text)).map(([k]) => k);
}

export const piiLabel: Record<PiiHit, string> = {
  email: "an email address",
  phone: "a phone number",
  link: "a link",
  handle: "a social handle",
  address: "a street address",
};
