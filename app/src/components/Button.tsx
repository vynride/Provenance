import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";
import Link from "next/link";

export type ButtonVariant = "primary" | "outline";

/**
 * Every interactive control is a pill.
 *  - primary: white fill + near-black text (ONE most-important CTA per view)
 *  - outline: transparent fill + 1px translucent-white border + white text
 */
export function buttonClasses(variant: ButtonVariant = "outline", extra = ""): string {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-normal transition-colors disabled:opacity-50 disabled:pointer-events-none";
  const byVariant =
    variant === "primary"
      ? "bg-ink text-canvas border border-ink hover:bg-white/90"
      : "bg-transparent text-ink border border-white/25 hover:border-breeze/70 hover:text-breeze hover:bg-breeze/5";
  return `${base} ${byVariant} ${extra}`;
}

type NativeButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({
  variant = "outline",
  className = "",
  children,
  ...rest
}: { variant?: ButtonVariant } & NativeButtonProps & { children: ReactNode }) {
  return (
    <button className={buttonClasses(variant, className)} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "outline",
  className = "",
  children,
  ...rest
}: { variant?: ButtonVariant } & ComponentProps<typeof Link> & { children: ReactNode }) {
  return (
    <Link className={buttonClasses(variant, className)} {...rest}>
      {children}
    </Link>
  );
}
