import type { ReactNode } from "react";

/** Geist Mono, UPPERCASE, positive tracking. Signature breeze-blue accent. */
export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`mono flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-breeze ${className}`}
    >
      <span className="h-1 w-1 rounded-full bg-breeze" aria-hidden />
      {children}
    </div>
  );
}
