/**
 * Hairline track with a solid accent fill (no gradient, no rainbow).
 * Tones map to score tiers: good = verify-green, mid = breeze-blue, warn = sunset.
 */
export type ProgressTone = "good" | "mid" | "warn" | "default";

export function ProgressBar({
  value,
  tone = "default",
  className = "",
}: {
  value: number; // 0–100
  tone?: ProgressTone;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const fill =
    tone === "warn"
      ? "bg-sunset"
      : tone === "good"
        ? "bg-verify"
        : tone === "mid"
          ? "bg-breeze"
          : "bg-white/70";
  return (
    <div
      className={`h-1.5 w-full overflow-hidden rounded-full border border-hairline bg-canvas ${className}`}
    >
      <div className={`h-full rounded-full ${fill}`} style={{ width: `${clamped}%` }} />
    </div>
  );
}

/** Map a basis-points score (0–10000) to a tier tone. */
export function toneForScore(bps: number): ProgressTone {
  if (bps >= 8000) return "good";
  if (bps >= 5000) return "mid";
  return "warn";
}
