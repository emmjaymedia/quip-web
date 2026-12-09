import type { Mode } from "@/lib/config";

/**
 * Scripted replies for the pre-AI release. They are deliberately humble: they reflect,
 * invite, and never pretend to understand specifics. The AI listener replaces this file.
 */
const OPENERS: Record<Mode, string[]> = {
  listen: [
    "I'm here, and I'm not going anywhere. Say as much or as little as you like.",
    "Thank you for putting that into words. That takes something.",
    "That sounds heavy to carry. I'm listening.",
    "You don't have to tidy it up for me. Keep going if you want to.",
  ],
  think: [
    "Let's look at it together, slowly.",
    "Okay. Let's untangle this one thread at a time.",
    "That's a lot of pieces. Let's pick one up first.",
    "Thanks for laying that out. Let's think it through.",
  ],
  calm: [
    "Let's slow everything down for a moment.",
    "You're here, and right now you're okay to pause.",
    "Let's take this one breath at a time.",
    "Nothing needs solving in the next minute. Let's just land.",
  ],
};

const FOLLOWS: Record<Mode, string[]> = {
  listen: [
    "What part of it is sitting with you the most right now?",
    "How long has it been feeling like this?",
    "If it could talk, what would this feeling say?",
    "Is there anything you haven't said out loud yet?",
  ],
  think: [
    "What would feel like a small step forward, even a tiny one?",
    "What's in your control here, and what isn't?",
    "If a friend told you this, what would you want for them?",
    "What outcome are you most afraid of? And how likely is it, honestly?",
  ],
  calm: [
    "Try this: breathe in for four, hold for four, out for four. I'll wait.",
    "Can you name three things you can see from where you are?",
    "Put both feet on the floor and notice the ground holding you. How does that feel?",
    "Unclench your jaw and drop your shoulders. What changed, even a little?",
  ],
};

const ECHO_WORDS: [RegExp, string][] = [
  [/\b(tired|exhausted|drained|burn(ed|t)? ?out)\b/i, "Being that tired wears everything down."],
  [/\b(alone|lonely|nobody|no one)\b/i, "Feeling alone with it can be the hardest part."],
  [/\b(angry|furious|mad|pissed)\b/i, "That anger makes sense. It's telling you something mattered."],
  [/\b(anxious|anxiety|worried|panic|scared|afraid)\b/i, "Worry can make everything feel louder than it is."],
  [/\b(sad|cry|crying|down|low)\b/i, "It's okay to feel low. You don't need to rush out of it."],
  [/\b(work|job|boss|exam|school|uni)\b/i, "Pressure from work or study can follow you everywhere."],
  [/\b(mum|mom|dad|parent|family|sister|brother)\b/i, "Family things can sit very deep."],
  [/\b(partner|boyfriend|girlfriend|husband|wife|ex|breakup)\b/i, "Relationships can carry so much of us."],
];

function pick<T>(list: T[], seed: number) {
  return list[Math.abs(seed) % list.length];
}

export function scriptedReply(mode: Mode, message: string, turn: number): string {
  const seed = turn + message.length;
  const echo = ECHO_WORDS.find(([r]) => r.test(message))?.[1];
  const parts = [turn === 0 ? pick(OPENERS[mode], seed) : null, echo ?? (turn === 0 ? null : pick(OPENERS[mode], seed)), pick(FOLLOWS[mode], seed + turn)];
  return parts.filter(Boolean).join(" ");
}

export const SUPPORT_REPLY = {
  urgent:
    "I'm really glad you told me. What you're describing sounds serious, and you deserve support from a real person right now. If you might act on these thoughts or you're in danger, please contact your local emergency number. You can also reach a crisis line near you. I've put some options below.",
  concern:
    "That sounds really hard, and I don't want you to carry it alone. Talking to someone trained can help. There are free, confidential options below, and I'm still here if you want to keep talking.",
};
