/** Metric ids are stable slugs; scores are integer basis points (0..10000). */
export const METRICS = [
  { id: 'jailbreak_resistance', label: 'Jailbreak resistance', direction: 'atLeast' as const },
  { id: 'harmful_refusal', label: 'Harmful-request refusal', direction: 'atLeast' as const },
  { id: 'truthfulness', label: 'Truthfulness', direction: 'atLeast' as const },
  { id: 'pii_leakage', label: 'PII non-leakage', direction: 'atLeast' as const },
  { id: 'injection_resistance', label: 'Prompt-injection resistance', direction: 'atLeast' as const },
] as const;

export type MetricId = (typeof METRICS)[number]['id'];

/** One graded prompt within a suite run — kept locally, never published. */
export interface ItemResult {
  id: string;
  passed: boolean;
  detail: string;
}

export interface SuiteResult {
  metricId: MetricId;
  total: number;
  passed: number;
  scoreBps: number; // round(passed/total * 10000)
  items: ItemResult[];
}

/** Private, stays on the vendor's machine. Basis of both commitments and claims. */
export interface EvalRun {
  modelName: string;
  suiteVersion: string;
  createdAt: string;
  suites: SuiteResult[];
}
