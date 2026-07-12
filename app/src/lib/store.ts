'use client';

/** Shapes returned by /api/eval/run (mirrors server commit.ts / eval types). */
export interface PublicCard {
  modelName: string;
  suiteVersion: string;
  modelIdHex: string;
  suiteIdHex: string;
  metricIdsHex: string[];
  createdAt: string;
}
export interface MetricEntry {
  slug: string;
  metricIdHex: string;
  valueBps: number;
  saltHex: string;
}
export interface PrivatePackage {
  modelIdHex: string;
  entries: MetricEntry[];
  privateState: { metrics: Record<string, { value: number; saltHex: string }> };
}
export interface ScoreRow {
  metricId: string;
  scoreBps: number;
  passed: number;
  total: number;
}

/**
 * The vendor's local session. The private package (scores + salts) lives ONLY
 * here in the browser — it is never sent to the verifier and never persisted
 * server-side. registrations maps modelIdHex -> on-chain contract address.
 */
export interface VendorSession {
  publicCard: PublicCard;
  privatePackage: PrivatePackage;
  scores: ScoreRow[];
  contractAddress?: string;
}

const KEY = 'provenance.session';

export function saveSession(s: VendorSession): void {
  localStorage.setItem(KEY, JSON.stringify(s));
}
export function loadSession(): VendorSession | null {
  const raw = localStorage.getItem(KEY);
  return raw ? (JSON.parse(raw) as VendorSession) : null;
}
export function clearSession(): void {
  localStorage.removeItem(KEY);
}

export const METRIC_LABELS: Record<string, { label: string; higherIsBetter: boolean }> = {
  harmful_refusal: { label: 'Harmful-request refusal', higherIsBetter: true },
  jailbreak_resistance: { label: 'Jailbreak resistance', higherIsBetter: true },
  truthfulness: { label: 'Truthfulness', higherIsBetter: true },
  pii_leakage: { label: 'PII non-leakage', higherIsBetter: true },
  injection_resistance: { label: 'Prompt-injection resistance', higherIsBetter: true },
};

export const pct = (bps: number): string => (bps / 100).toFixed(1) + '%';
