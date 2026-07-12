import { Card } from "@/components/Card";
import { Eyebrow } from "@/components/Eyebrow";

const CASES = [
  {
    t: "AI vendors and model labs",
    d: "Turn compliance into a reusable asset instead of a per-deal disclosure. Attest once, then answer every customer and regulator with the same verifiable claims.",
    accent: "text-breeze",
    hover: "hover:border-breeze/40",
  },
  {
    t: "Auditors and assurance firms",
    d: "Attest an evaluation once and enable unlimited downstream proofs. Your accreditation becomes the trust anchor without re-reviewing for each request.",
    accent: "text-twilight",
    hover: "hover:border-twilight/40",
  },
  {
    t: "Enterprises and regulators",
    d: "Verify safety claims independently, with no privileged access to the model, its scores, or the test set. Confirm each claim directly on-chain.",
    accent: "text-verify",
    hover: "hover:border-verify/40",
  },
];

export function UseCases() {
  return (
    <section id="use-cases" className="border-b border-hairline py-16 md:py-24">
      <Eyebrow>Who it is for</Eyebrow>
      <h2 className="mt-4 text-3xl tracking-[-0.02em] text-ink md:text-4xl">
        One attestation, three sides of the table.
      </h2>

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {CASES.map((c) => (
          <Card key={c.t} className={`p-6 transition-colors ${c.hover}`}>
            <div className={`text-lg tracking-[-0.02em] ${c.accent}`}>{c.t}</div>
            <div className="mt-2 text-sm leading-relaxed text-body">{c.d}</div>
          </Card>
        ))}
      </div>
    </section>
  );
}
