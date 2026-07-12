import { Card } from "@/components/Card";
import { Eyebrow } from "@/components/Eyebrow";

const PUBLIC = [
  "Which safety claims are verified",
  "The threshold set in each claim",
  "That an accredited auditor attested the evaluation",
];

const PRIVATE = [
  "The underlying scores behind each claim",
  "The evaluation prompts and the test set",
  "Any details of the model itself",
];

export function TrustBoundary() {
  return (
    <section id="trust" className="border-b border-hairline py-16 md:py-24">
      <Eyebrow>The trust boundary</Eyebrow>
      <h2 className="mt-4 text-3xl tracking-[-0.02em] text-ink md:text-4xl">
        What is verifiable, and what is never seen.
      </h2>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <Card className="p-6 transition-colors hover:border-verify/40">
          <div className="mono text-xs uppercase tracking-[0.14em] text-verify">
            Publicly verifiable
          </div>
          <ul className="mt-5 space-y-3">
            {PUBLIC.map((item) => (
              <li key={item} className="flex gap-3 text-body">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-verify" aria-hidden />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-6 transition-colors hover:border-twilight/40">
          <div className="mono text-xs uppercase tracking-[0.14em] text-twilight">
            Never disclosed
          </div>
          <ul className="mt-5 space-y-3">
            {PRIVATE.map((item) => (
              <li key={item} className="flex gap-3 text-body">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-twilight" aria-hidden />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <p className="mt-8 max-w-3xl leading-relaxed text-body">
        The auditor is the single human trust anchor. Everything after their attestation is enforced
        by the <span className="text-breeze">zero-knowledge contract</span> on Midnight.
      </p>
    </section>
  );
}
