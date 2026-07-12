import type { ReactNode } from "react";

export type StatusTone = "proven" | "rejected" | "neutral";

/**
 * Semantic status kept in the white-on-canvas hierarchy.
 *  - proven: restrained desaturated green check, mostly white text
 *  - rejected: the single sunset accent for false-claim / failure
 *  - neutral: muted, informational
 */
export function StatusPill({
  tone,
  children,
  className = "",
}: {
  tone: StatusTone;
  children: ReactNode;
  className?: string;
}) {
  const byTone =
    tone === "proven"
      ? "border-verify/40 text-verify"
      : tone === "rejected"
        ? "border-sunset/40 text-sunset"
        : "border-hairline text-mute";
  const dot =
    tone === "proven" ? "bg-verify" : tone === "rejected" ? "bg-sunset" : "bg-mute";
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${byTone} ${className}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} aria-hidden />
      {children}
    </span>
  );
}
