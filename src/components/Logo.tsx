import Link from "next/link";

export function Mark({ size = 32 }: { size?: number }) {
  return (
    <span className="mark" style={{ width: size, height: size }} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/illustrations/mark.svg" alt="" width={size * 0.62} height={size * 0.62} style={{ width: size * 0.62, height: size * 0.62 }} />
    </span>
  );
}

export function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2" aria-label="Quip home">
      <Mark />
      <span className="font-serif text-[1.375rem] leading-none tracking-[-0.01em]">quip</span>
    </Link>
  );
}
