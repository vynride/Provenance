import { Eyebrow } from "@/components/Eyebrow";

export function Problem() {
  return (
    <section id="problem" className="border-b border-hairline py-16 md:py-24">
      <Eyebrow>The problem</Eyebrow>
      <h2 className="mt-4 max-w-3xl text-3xl tracking-[-0.02em] text-ink md:text-4xl">
        Safety evidence you cannot share, and cannot withhold.
      </h2>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <div className="max-w-xl space-y-5 text-body">
          <p className="leading-relaxed">
            Vendors selling AI into regulated sectors (health, finance, government) and operating
            under regimes such as the{" "}
            <span className="text-breeze">EU AI Act</span> must produce evidence that their models
            are safe. Every customer, procurement team, and auditor expects it.
          </p>
          <p className="leading-relaxed">
            But evaluation results, test sets, and model internals are proprietary. Disclosing them
            to each party leaks competitive information. Withholding them stalls the deal.
          </p>
        </div>

        <div className="max-w-xl space-y-5 text-body">
          <p className="leading-relaxed">
            The result is a standing dilemma: prove your model is safe by giving away exactly what
            makes it valuable, or protect your work and fail the review.
          </p>
          <p className="leading-relaxed text-ink">
            Provenance resolves it with attestations that are{" "}
            <span className="text-verify">publicly verifiable</span> yet reveal nothing beyond the
            claim itself.
          </p>
        </div>
      </div>
    </section>
  );
}
