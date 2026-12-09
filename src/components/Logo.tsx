import Link from "next/link";

export function Mark({ size = 36 }: { size?: number }) {
  const g = Math.round(size * 0.72);
  return (
    <span className="grid flex-none place-items-center rounded-[10px] bg-[var(--quip-dusk-600)]" style={{ width: size, height: size, borderRadius: size * 0.28 }} aria-hidden>
      <svg width={g} height={g} viewBox="0 0 64 64" fill="none">
        <path d="M20 53C18 53 17 52 17 50V26a15 15 0 0 1 30 0v24c0 2-1 3-3 3H20Z" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
        <circle cx="32" cy="42" r="4.5" fill="#FCD45C" />
      </svg>
    </span>
  );
}

export function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-3" aria-label="Quip home">
      <Mark />
      <span className="font-serif text-[1.75rem] leading-none tracking-[-0.02em]">
        quip<span className="text-[var(--quip-ember-500)]">.</span>
      </span>
    </Link>
  );
}
