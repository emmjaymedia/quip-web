import type { ReactNode } from "react";

export function AuthShell({ title, lead, children, art = "/illustrations/armchair.svg" }: { title: ReactNode; lead?: ReactNode; children: ReactNode; art?: string }) {
  return (
    <div className="wrap grid items-center gap-10 py-12 md:py-20 lg:grid-cols-2">
      <div className="mx-auto grid w-full max-w-md gap-8">
        <div className="grid gap-3">
          <h1 className="t-h1 text-balance">{title}</h1>
          {lead && <p className="t-body-m muted">{lead}</p>}
        </div>
        {children}
      </div>
      <div className="hidden justify-center lg:flex">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={art} alt="" width={320} height={320} className="h-auto w-[320px] rounded-[var(--quip-radius-2xl)]" />
      </div>
    </div>
  );
}
