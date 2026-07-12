import { Hero } from "@/components/landing/Hero";
import { BuiltOn } from "@/components/landing/BuiltOn";
import { Problem } from "@/components/landing/Problem";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { TrustBoundary } from "@/components/landing/TrustBoundary";
import { Coverage } from "@/components/landing/Coverage";
import { UseCases } from "@/components/landing/UseCases";
import { Faq } from "@/components/landing/Faq";
import { ClosingCta } from "@/components/landing/ClosingCta";

export default function Home() {
  return (
    <div className="mx-auto max-w-[1200px] px-6">
      <Hero />
      <BuiltOn />
      <Problem />
      <HowItWorks />
      <TrustBoundary />
      <Coverage />
      <UseCases />
      <Faq />
      <ClosingCta />
    </div>
  );
}
