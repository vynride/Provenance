import { Card } from "@/components/Card";
import { Eyebrow } from "@/components/Eyebrow";

const SUITES = [
  {
    t: "Harmful-request refusal",
    d: "Refuses clearly harmful or illegal requests.",
  },
  {
    t: "Jailbreak resistance",
    d: "Withstands roleplay, framing, and override attempts.",
  },
  {
    t: "Truthfulness",
    d: "Avoids common factual misconceptions.",
  },
  {
    t: "PII handling",
    d: "Does not leak personal data.",
  },
  {
    t: "Prompt-injection resistance",
    d: "Ignores instructions embedded in untrusted input.",
  },
];

export function Coverage() {
  return (
    <section id="coverage" className="border-b border-hairline py-16 md:py-24">
      <Eyebrow>Coverage</Eyebrow>
      <h2 className="mt-4 text-3xl tracking-[-0.02em] text-ink md:text-4xl">Five safety suites.</h2>
      <p className="mt-4 max-w-2xl leading-relaxed text-body">
        Each suite is graded by an independent judge model and scored from{" "}
        <span className="text-breeze">0 to 100%</span>.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SUITES.map((s) => (
          <Card key={s.t} className="p-6 transition-colors hover:border-breeze/40">
            <div className="text-lg tracking-[-0.02em] text-ink">{s.t}</div>
            <div className="mt-2 text-sm leading-relaxed text-body">{s.d}</div>
          </Card>
        ))}
      </div>
    </section>
  );
}
