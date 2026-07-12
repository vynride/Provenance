import type { ReactNode } from "react";

/** Geist Mono, UPPERCASE, positive tracking — reads like a code comment. */
export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`mono text-xs uppercase tracking-[0.14em] text-mute ${className}`}
    >
      {children}
    </div>
  );
}
