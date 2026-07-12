import type { ReactNode } from "react";

/** Charcoal card: fill #191919, 1px hairline border, radius 8px, no shadow. */
export function Card({
  children,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article";
}) {
  return (
    <Tag className={`rounded-lg border border-hairline bg-canvas-card ${className}`}>
      {children}
    </Tag>
  );
}
