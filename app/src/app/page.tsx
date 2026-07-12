import Link from "next/link";

export default function Home() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 text-xs text-accent-2 border border-accent-2/30 rounded-full px-3 py-1 mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-accent-2" /> Zero-knowledge · Midnight Network
        </div>
        <h1 className="text-4xl md:text-5xl font-semibold tracking-tight leading-[1.1]">
          Prove your AI model is safe.<br />
          <span className="text-muted">Reveal nothing.</span>
        </h1>
        <p className="mt-6 text-lg text-muted leading-relaxed">
          ProofCard runs a standardized safety evaluation on any model, an auditor commits the
          results on-chain, and you publish <span className="text-foreground">zero-knowledge claims</span>—
          &ldquo;jailbreak resistance ≥ 95%&rdquo;—that anyone can verify without ever seeing the scores,
          the test set, or your model. One audit, unlimited private disclosures.
        </p>
        <p className="mt-3 text-sm text-muted mono">SOC&nbsp;2 for AI models.</p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/vendor" className="px-5 py-2.5 rounded-lg bg-accent text-white font-medium hover:opacity-90 transition">
            Run an evaluation →
          </Link>
          <Link href="/verify" className="px-5 py-2.5 rounded-lg border border-border hover:bg-card transition">
            Verify a model
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mt-16">
        {[
          { n: "01", t: "Evaluate", d: "A model runs against 5 safety suites (harmful-refusal, jailbreak, truthfulness, PII, injection) scored by an independent judge model. Scores stay on your machine." },
          { n: "02", t: "Commit & audit", d: "Each score is salted and committed on Midnight by an auditor. The commitment reveals nothing about the underlying number." },
          { n: "03", t: "Prove claims", d: "Generate ZK proofs of threshold claims. A false claim is mathematically impossible to prove—the circuit rejects it." },
        ].map((s) => (
          <div key={s.n} className="rounded-xl border border-border bg-card/60 p-5">
            <div className="mono text-xs text-accent">{s.n}</div>
            <div className="mt-2 font-medium">{s.t}</div>
            <div className="mt-1.5 text-sm text-muted leading-relaxed">{s.d}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
