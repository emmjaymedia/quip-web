import type { ReactNode } from "react";
import { Notice } from "@/components/ui";

export function Policy({ title, lead, children, draft = true }: { title: string; lead: string; children: ReactNode; draft?: boolean }) {
  return (
    <div className="wrap reading pb-16">
      <header className="grid gap-4 pb-8 pt-12 md:pt-16">
        <h1 className="t-h1">{title}</h1>
        <p className="t-body-l muted">{lead}</p>
      </header>
      {draft && <div className="mb-10">
        <Notice tone="info" title="Plain-language summary">
          This is the short version of our commitments. The full legal text is being finalised and will be published here before public launch.
        </Notice>
      </div>}
      <div className="grid gap-8 [&_h2]:t-title-l [&_li]:t-body-m [&_p]:t-body-m [&_section]:grid [&_section]:gap-3 [&_ul]:grid [&_ul]:list-disc [&_ul]:gap-2 [&_ul]:pl-6">{children}</div>
    </div>
  );
}
