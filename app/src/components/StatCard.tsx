import { Card } from "./Card";

/** A metric tile: large mono counter over a mono uppercase label. */
export function StatCard({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <Card className="p-5">
      <div className="mono text-3xl tracking-[-0.02em] text-ink">{value}</div>
      <div className="mono mt-2 text-xs uppercase tracking-[0.14em] text-mute">{label}</div>
    </Card>
  );
}
