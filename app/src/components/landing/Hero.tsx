import { ButtonLink } from "@/components/Button";
import { Eyebrow } from "@/components/Eyebrow";

export function Hero() {
  return (
    <section className="border-b border-hairline py-20 md:py-28">
      <div className="max-w-3xl">
        <Eyebrow>Zero-knowledge attestation · Midnight Network</Eyebrow>
        <h1 className="mt-6 text-5xl leading-[1.02] tracking-[-0.04em] text-ink md:text-7xl">
          Prove your model meets safety standards.
          <br />
          <span className="text-twilight">Without disclosing the results.</span>
        </h1>
        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-body">
          Provenance evaluates a model against a standardized safety suite, records cryptographic
          commitments to the results on Midnight, and lets you publish{" "}
          <span className="text-breeze">verifiable claims</span> (for example, jailbreak resistance
          ≥ 95%) that customers and regulators can confirm independently. Your scores, test set, and
          model remain private.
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
  );
}
