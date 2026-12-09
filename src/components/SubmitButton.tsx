"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";

export function SubmitButton({ children, pending, className = "btn btn-primary", ...rest }: { children: ReactNode; pending?: string; className?: string; name?: string; value?: string; disabled?: boolean }) {
  const { pending: busy } = useFormStatus();
  return (
    <button type="submit" className={className} aria-disabled={busy || rest.disabled} disabled={busy || rest.disabled} {...rest}>
      {busy ? (pending ?? "One moment…") : children}
    </button>
  );
}
