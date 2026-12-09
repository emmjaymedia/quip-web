import "server-only";
import { assessRisk } from "@/lib/screening";

export type Verdict = { status: "published" | "pending"; reason: string | null };

/**
 * Decides whether new community content goes live straight away.
 *
 * Today: everything publishes instantly, except content that sounds like someone may be
 * in immediate danger, which is held so a person sees it first (and the author is shown help).
 *
 * Later: call the AI guideline check here (e.g. a moderation model scoring against the
 * community rules) and return { status: "pending", reason: "<rule>" } for likely violations.
 * Every caller already handles "pending", so nothing else needs to change.
 */
export async function vetContent(_kind: "thread" | "reply" | "lantern", text: string): Promise<Verdict> {
  if (assessRisk(text) === "urgent") return { status: "pending", reason: "risk" };
  return { status: "published", reason: null };
}
