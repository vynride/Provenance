const LABELS = ["Midnight Network", "Zero-knowledge proofs", "Compact smart contracts"];

export function BuiltOn() {
  return (
    <section className="border-b border-hairline py-6">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <span className="mono text-xs uppercase tracking-[0.14em] text-mute">Built on</span>
        {LABELS.map((label) => (
          <span key={label} className="mono text-xs uppercase tracking-[0.14em] text-body">
            {label}
          </span>
        ))}
      </div>
    </section>
  );
}
