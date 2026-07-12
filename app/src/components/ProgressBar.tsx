/**
 * Hairline track with a muted-white (or accent) fill — no rainbow.
 * `tone`: "default" = muted white, "warn" = sunset (failure/low state).
 */
export function ProgressBar({
  value,
  tone = "default",
  className = "",
}: {
  value: number; // 0–100
  tone?: "default" | "warn";
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const fill = tone === "warn" ? "bg-sunset" : "bg-white/70";
  return (
    <div
      className={`h-1 w-full overflow-hidden rounded-full border border-hairline bg-canvas ${className}`}
    >
      <div className={`h-full rounded-full ${fill}`} style={{ width: `${clamped}%` }} />
    </div>
  );
}
