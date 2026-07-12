import type { ReactNode } from "react";

/** Hex / technical / metric values in Geist Mono. */
export function MonoValue({
  children,
  className = "",
  breakAll = false,
}: {
  children: ReactNode;
  className?: string;
  breakAll?: boolean;
}) {
  return (
    <span className={`mono ${breakAll ? "break-all" : ""} ${className}`}>{children}</span>
  );
}
