import { ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { Eyebrow } from "@/components/Eyebrow";

const STEPS = [
  {
    n: "01",
    t: "Evaluate",
    d: "A model runs against 5 safety suites (harmful-refusal, jailbreak, truthfulness, PII, injection) scored by an independent judge model. Scores stay on your machine.",
    accent: "text-breeze",
    hover: "hover:border-breeze/40",
  },
  {
    n: "02",
    t: "Commit & audit",
    d: "Each score is salted and committed on Midnight by an auditor. The commitment reveals nothing about the underlying number.",
    accent: "text-twilight",
    hover: "hover:border-twilight/40",
  },
  {
    n: "03",
    t: "Prove claims",
    d: "Generate ZK proofs of threshold claims. A false claim is mathematically impossible to prove. The circuit simply rejects it.",
    accent: "text-verify",
    hover: "hover:border-verify/40",
  },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-[1200px] px-6">
      {/* Hero */}
      <section className="border-b border-hairline py-20 md:py-28">
        <div className="max-w-3xl">
          <Eyebrow>Zero-knowledge · Midnight Network</Eyebrow>
          <h1 className="mt-6 text-5xl leading-[1.02] tracking-[-0.04em] text-ink md:text-7xl">
            Prove your AI model is safe.
            <br />
            <span className="text-twilight">Reveal nothing.</span>
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-body">
            ProofCard runs a standardized safety evaluation on any model, an auditor commits the
            results on-chain, and you publish{" "}
            <span className="text-breeze">zero-knowledge claims</span> like &ldquo;jailbreak
            resistance ≥ 95%&rdquo; that anyone can verify without ever seeing the scores, the test
            set, or your model. One audit, unlimited private disclosures.
          </p>
          <p className="mono mt-4 text-sm uppercase tracking-[0.14em] text-mute">
            SOC 2 for AI models.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/vendor" variant="primary">
              Run an evaluation →
            </ButtonLink>
            <ButtonLink href="/verify" variant="outline">
              Verify a model
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 md:py-24">
        <Eyebrow>How it works</Eyebrow>
        <h2 className="mt-4 text-3xl tracking-[-0.02em] text-ink md:text-4xl">
          One audit. Three steps.
        </h2>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {STEPS.map((s) => (
            <Card key={s.n} className={`p-6 transition-colors ${s.hover}`}>
              <div className={`mono text-sm tracking-[0.14em] ${s.accent}`}>{s.n}</div>
              <div className="mt-3 text-xl tracking-[-0.02em] text-ink">{s.t}</div>
              <div className="mt-2 text-sm leading-relaxed text-body">{s.d}</div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
