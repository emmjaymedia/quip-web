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
  threadTitleMax: 100,
  threadBodyMax: 2000,
  replyMax: 2000,
  lanternMax: 80,
  lanternsPerDay: 1,
} as const;

export type Mode = "listen" | "think" | "calm";
export const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: "listen", label: "Just listen", hint: "No advice. Room to say it." },
  { id: "think", label: "Help me reflect", hint: "Gentle questions to see it more clearly." },
  { id: "calm", label: "Think through options", hint: "Look at what you could do next." },
];

export const WANTS = [
  { id: "listening", label: "Just listening", tag: "Wants listening", hint: "I want to be heard, not fixed.", tone: "tag-brand" },
  { id: "perspectives", label: "Perspectives", tag: "Wants perspectives", hint: "How have others seen this?", tone: "tag-peer" },
  { id: "ideas", label: "Practical ideas", tag: "Wants practical ideas", hint: "What worked for you?", tone: "tag-accent" },
] as const;
export type WantId = (typeof WANTS)[number]["id"];
export const wantOf = (id: string) => WANTS.find((w) => w.id === id) ?? WANTS[1];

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
 * Monthly running costs shown on /lamp and the landing page. During testing these are the
 * placeholder figures from the design; replace them with real numbers before launch.
 */
export const LAMP_COSTS = {
  updated: "Updated 1 Dec 2026",
  coveredPercent: 75,
  items: [
    { label: "AI listener (model usage)", amount: 96 },
    { label: "Hosting, database & backups", amount: 42 },
    { label: "Safety & moderation tools", amount: 28 },
    { label: "Email & domain", amount: 14 },
  ],
};

export const coverageLabel = (p: number) =>
  p >= 100 ? "This month\u2019s costs, fully covered" : p >= 60 ? "This month\u2019s costs, mostly covered" : "This month\u2019s costs, partly covered";
