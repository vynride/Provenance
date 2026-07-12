import { Card } from "./Card";

export type StatTone = "ink" | "breeze" | "twilight" | "verify" | "sunset";

const TONE: Record<StatTone, string> = {
  ink: "text-ink",
  breeze: "text-breeze",
  twilight: "text-twilight",
  verify: "text-verify",
  sunset: "text-sunset",
};

/** A metric tile: large mono counter over a mono uppercase label. */
export function StatCard({
  value,
  label,
  tone = "ink",
}: {
  value: React.ReactNode;
  label: string;
  tone?: StatTone;
}) {
  return (
    <Card className="p-5">
      <div className={`mono text-3xl tracking-[-0.02em] ${TONE[tone]}`}>{value}</div>
      <div className="mono mt-2 text-xs uppercase tracking-[0.14em] text-mute">{label}</div>
    </Card>
  );
}
