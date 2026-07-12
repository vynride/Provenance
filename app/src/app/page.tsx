import { ButtonLink } from "@/components/Button";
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

export default function Home() {
  return (
    <div className="mx-auto max-w-[1200px] px-6">
      {/* Hero */}
      <section className="border-b border-hairline py-20 md:py-28">
        <div className="max-w-3xl">
          <Eyebrow>Zero-knowledge attestation · Midnight Network</Eyebrow>
          <h1 className="mt-6 text-5xl leading-[1.02] tracking-[-0.04em] text-ink md:text-7xl">
            Prove your model meets safety standards.
            <br />
            <span className="text-twilight">Without disclosing the results.</span>
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-body">
            ProofCard evaluates a model against a standardized safety suite, records cryptographic
            commitments to the results on Midnight, and lets you publish{" "}
            <span className="text-breeze">verifiable claims</span> (for example, jailbreak
            resistance ≥ 95%) that customers and regulators can confirm independently. Your scores,
            test set, and model remain private.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/vendor" variant="primary">
              Start an evaluation
            </ButtonLink>
            <ButtonLink href="/verify" variant="outline">
              Verify a model card
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 md:py-24">
        <Eyebrow>How it works</Eyebrow>
        <h2 className="mt-4 text-3xl tracking-[-0.02em] text-ink md:text-4xl">
          From evaluation to verifiable claim.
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
