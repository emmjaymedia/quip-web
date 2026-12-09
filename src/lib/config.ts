export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const LAMP_URL = process.env.NEXT_PUBLIC_LAMP_URL ?? "";

/**
 * True once all Supabase env vars are set (server-side check: the service role key is
 * never sent to the browser). Without them the app runs in preview mode.
 */
export const hasSupabase = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY);

export const LIMITS = {
  guestReplies: 2,
  memberRepliesPerDay: 10,
  messageMax: 2000,
  threadTitleMax: 120,
  threadBodyMax: 4000,
  replyMax: 2000,
  lanternMax: 140,
  lanternsPerDay: 1,
} as const;

export type Mode = "listen" | "think" | "calm";
export const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: "listen", label: "Just listen", hint: "No advice. Room to say it." },
  { id: "think", label: "Help me think", hint: "Gentle questions to untangle it." },
  { id: "calm", label: "Calm me down", hint: "Slow down, one step at a time." },
];

export const TOPICS = [
  { id: "everyday", label: "Everyday weight" },
  { id: "relationships", label: "Relationships" },
  { id: "work", label: "Work and study" },
  { id: "family", label: "Family" },
  { id: "loneliness", label: "Loneliness" },
  { id: "anxiety", label: "Worry and anxiety" },
  { id: "grief", label: "Grief and loss" },
  { id: "wins", label: "Small wins" },
] as const;
export type TopicId = (typeof TOPICS)[number]["id"];
export const topicLabel = (id: string) => TOPICS.find((t) => t.id === id)?.label ?? "Everyday weight";

/**
 * Monthly running costs shown on /lamp. These are planning estimates in USD:
 * replace them with real figures each month so the page stays honest.
 */
export const LAMP_COSTS = {
  updated: "Planning estimate",
  items: [
    { label: "Hosting and bandwidth", amount: 20 },
    { label: "Database and sign-in", amount: 25 },
    { label: "Email delivery", amount: 15 },
    { label: "Moderation tools", amount: 40 },
  ],
};
