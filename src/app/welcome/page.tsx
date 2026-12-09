import { requireMember } from "@/lib/auth";
import { AliasReveal } from "@/components/AliasReveal";

const isFirstDay = (createdAt: string) => Date.now() - new Date(createdAt).getTime() < 24 * 3600 * 1000;

export const metadata = { title: "Welcome to Quip", robots: { index: false } };

export default async function Welcome({ searchParams }: PageProps<"/welcome">) {
  const me = await requireMember("/welcome");
  const { next } = await searchParams;
  const n = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/me";
  return (
    <section className="relative flex min-h-[calc(100dvh-4rem)] items-center justify-center overflow-hidden px-4 py-16" style={{ background: "var(--gradient-dawn)" }}>
      <AliasReveal initialAlias={me.alias} next={n === "/welcome" ? "/me" : n} canRedraw={isFirstDay(me.created_at)} />
    </section>
  );
}
