import { Card } from "@/components/Card";
import { Eyebrow } from "@/components/Eyebrow";

const FAQS = [
  {
    q: "What stays private?",
    a: "The underlying scores, the evaluation prompts and test set, and the details of the model. Only the claim, its threshold, and the auditor attestation are public.",
  },
  {
    q: "Who is the auditor and why are they needed?",
    a: "An accredited third party who reviews the evaluation and records the committed results on Midnight. They are the single human trust anchor; everything after is enforced by the contract.",
  },
  {
    q: "Can a false claim be published?",
    a: "No. A claim that does not hold against the committed results cannot be proven, and the contract rejects it.",
  },
  {
    q: "What is measured?",
    a: "Five safety suites: harmful-request refusal, jailbreak resistance, truthfulness, PII handling, and prompt-injection resistance. Each is graded by an independent judge model and scored from 0 to 100%.",
  },
  {
    q: "What is Midnight?",
    a: "A network that supports zero-knowledge proofs and Compact smart contracts, letting a claim be verified publicly while the data behind it stays private.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="border-b border-hairline py-16 md:py-24">
      <Eyebrow>FAQ</Eyebrow>
      <h2 className="mt-4 text-3xl tracking-[-0.02em] text-ink md:text-4xl">
        Questions, answered plainly.
      </h2>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {FAQS.map((f) => (
          <Card key={f.q} className="p-6">
            <div className="text-lg tracking-[-0.02em] text-ink">{f.q}</div>
            <div className="mt-2 text-sm leading-relaxed text-body">{f.a}</div>
          </Card>
        ))}
      </div>
    </section>
  );
}
