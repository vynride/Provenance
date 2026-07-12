import { Card } from "@/components/Card";
import { Eyebrow } from "@/components/Eyebrow";

const STEPS = [
  {
    n: "01",
    t: "Evaluate",
    d: "The model is assessed across five safety suites: harmful-request refusal, jailbreak resistance, truthfulness, PII handling, and prompt-injection resistance. An independent judge model grades each response, and results stay local.",
    accent: "text-breeze",
    hover: "hover:border-breeze/40",
  },
  {
    n: "02",
    t: "Attest",
    d: "An auditor reviews the results and records a cryptographic commitment to each score on Midnight. Commitments disclose nothing about the underlying values.",
    accent: "text-twilight",
    hover: "hover:border-twilight/40",
  },
  {
    n: "03",
    t: "Publish claims",
    d: "Publish zero-knowledge claims against the committed results. Only claims that hold can be proven; the contract rejects any that do not.",
    accent: "text-verify",
    hover: "hover:border-verify/40",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="border-b border-hairline py-16 md:py-24">
      <Eyebrow>How it works</Eyebrow>
      <h2 className="mt-4 text-3xl tracking-[-0.02em] text-ink md:text-4xl">
        From evaluation to verifiable claim.
      </h2>
      <p className="mt-4 max-w-2xl leading-relaxed text-body">
        Three steps take a model from a private evaluation to a claim anyone can check on-chain.
      </p>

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
  );
}
