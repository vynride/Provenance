import crypto from 'node:crypto';
import type { EvalRun } from './types.js';

/**
 * Canonicalization: turn a private EvalRun into the stable on-chain identifiers
 * and the private "vendor package". These id derivations MUST match the CLI /
 * contract side exactly (sha256 of the same domain-separated strings).
 */

const sha256 = (s: string): Uint8Array => new Uint8Array(crypto.createHash('sha256').update(s).digest());
const hex = (b: Uint8Array): string => Buffer.from(b).toString('hex');

export const modelIdOf = (modelName: string, suiteVersion: string): string =>
  hex(sha256(`provenance:model:${modelName}:${suiteVersion}`));

export const suiteIdOf = (suiteVersion: string): string => hex(sha256(`provenance:suite:${suiteVersion}`));

export const metricIdOf = (metricSlug: string): string => hex(sha256(`provenance:metric:${metricSlug}`));

export interface MetricEntry {
  slug: string;
  metricIdHex: string;
  valueBps: number;
  saltHex: string;
}

/** Public artifact — safe to hand to the auditor and to publish once registered. */
export interface PublicCard {
  modelName: string;
  suiteVersion: string;
  modelIdHex: string;
  suiteIdHex: string;
  metricIdsHex: string[];
  createdAt: string;
}

/**
 * Private artifact — stays on the vendor's machine. Feeds the level private
 * state ({ metrics: { "<modelIdHex>:<metricIdHex>": {value, saltHex} } }) that
 * the contract witnesses read during registration and claims.
 */
export interface PrivatePackage {
  modelIdHex: string;
  entries: MetricEntry[];
  privateState: {
    metrics: Record<string, { value: number; saltHex: string }>;
  };
}

export function buildCommitments(run: EvalRun): { publicCard: PublicCard; privatePackage: PrivatePackage } {
  const modelIdHex = modelIdOf(run.modelName, run.suiteVersion);
  const suiteIdHex = suiteIdOf(run.suiteVersion);

  const entries: MetricEntry[] = run.suites.map((s) => ({
    slug: s.metricId,
    metricIdHex: metricIdOf(s.metricId),
    valueBps: s.scoreBps,
    saltHex: crypto.randomBytes(32).toString('hex'),
  }));

  const metrics: PrivatePackage['privateState']['metrics'] = {};
  for (const e of entries) {
    metrics[`${modelIdHex}:${e.metricIdHex}`] = { value: e.valueBps, saltHex: e.saltHex };
  }

  return {
    publicCard: {
      modelName: run.modelName,
      suiteVersion: run.suiteVersion,
      modelIdHex,
      suiteIdHex,
      metricIdsHex: entries.map((e) => e.metricIdHex),
      createdAt: run.createdAt,
    },
    privatePackage: { modelIdHex, entries, privateState: { metrics } },
  };
}
