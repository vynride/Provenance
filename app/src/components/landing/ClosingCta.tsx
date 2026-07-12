import { ButtonLink } from "@/components/Button";

export function ClosingCta() {
  return (
    <section className="py-16 md:py-24">
      <div className="rounded-lg border border-hairline bg-canvas-card p-8 md:p-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <h2 className="max-w-2xl text-2xl tracking-[-0.02em] text-ink md:text-3xl">
            Prove your model is safe without giving away how you know.
          </h2>
          <ButtonLink href="/vendor" variant="primary" className="shrink-0">
            Start an evaluation
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
