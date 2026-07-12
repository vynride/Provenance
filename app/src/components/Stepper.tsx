import Link from "next/link";

type StepDef = { n: number; label: string; href?: string };

/**
 * Linear pipeline indicator for the Evaluate → Attest → Publish flow.
 * Completed steps link back; the current step is highlighted; upcoming steps
 * are muted and inert. `contractAddress` enables the step-3 link once it exists.
 */
export function Stepper({
  current,
  contractAddress,
}: {
  current: 1 | 2 | 3;
  contractAddress?: string;
}) {
  const steps: StepDef[] = [
    { n: 1, label: "Evaluate", href: "/vendor" },
    { n: 2, label: "Attest", href: "/auditor" },
    { n: 3, label: "Publish", href: contractAddress ? `/verify/${contractAddress}` : undefined },
  ];

  return (
    <nav aria-label="Progress" className="mb-10">
      <ol className="flex items-center gap-3 text-xs">
        {steps.map((s, i) => {
          const status = s.n < current ? "done" : s.n === current ? "current" : "upcoming";
          const dot =
            status === "done"
              ? "border-verify bg-verify text-canvas"
              : status === "current"
                ? "border-breeze text-breeze"
                : "border-hairline text-mute";
          const label =
            status === "current" ? "text-ink" : status === "done" ? "text-body" : "text-mute";

          const node = (
            <span className="flex items-center gap-2">
              <span
                className={`mono flex h-6 w-6 items-center justify-center rounded-full border text-[11px] ${dot}`}
              >
                {s.n}
              </span>
              <span className={`mono uppercase tracking-[0.14em] ${label}`}>{s.label}</span>
            </span>
          );

          return (
            <li key={s.n} className="flex items-center gap-3">
              {s.href && status !== "upcoming" ? (
                <Link href={s.href} className="transition-opacity hover:opacity-80">
                  {node}
                </Link>
              ) : (
                node
              )}
              {i < steps.length - 1 && (
                <span
                  className={`h-px w-8 ${s.n < current ? "bg-verify/50" : "bg-hairline"}`}
                  aria-hidden
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
