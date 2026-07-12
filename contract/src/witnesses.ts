import type { WitnessContext } from '@midnight-ntwrk/compact-runtime';
import type { Ledger } from '../managed/model_registry/contract/index.js';

/**
 * Provenance private state: everything here stays on the caller's machine.
 * - auditorSecretKeyHex: only the auditor's state carries this.
 * - metrics: per (modelId, metricId) score value (basis points) + salt.
 *   Both the auditor (registration) and the vendor (claims) hold this file —
 *   the auditor because attesting means having seen the results.
 */
export type ProvenancePrivateState = {
  auditorSecretKeyHex?: string;
  metrics: Record<string, { value: number; saltHex: string }>;
};

export const emptyPrivateState = (): ProvenancePrivateState => ({ metrics: {} });

export const bytesToHex = (b: Uint8Array): string => Buffer.from(b).toString('hex');
export const hexToBytes = (h: string): Uint8Array => Uint8Array.from(Buffer.from(h, 'hex'));

export const metricStateKey = (modelId: Uint8Array, metricId: Uint8Array): string =>
  `${bytesToHex(modelId)}:${bytesToHex(metricId)}`;

type Ctx = WitnessContext<Ledger, ProvenancePrivateState>;

/**
 * Witness implementations. Called locally during proof generation; the values
 * they return are private inputs to the circuit and never leave this process.
 */
export const witnesses = {
  auditorSecretKey(context: Ctx): [ProvenancePrivateState, Uint8Array] {
    const sk = context.privateState.auditorSecretKeyHex;
    if (!sk) throw new Error('no auditor secret key in private state');
    return [context.privateState, hexToBytes(sk)];
  },

  metricValue(
    context: Ctx,
    modelId: Uint8Array,
    metricId: Uint8Array,
  ): [ProvenancePrivateState, bigint] {
    const m = context.privateState.metrics[metricStateKey(modelId, metricId)];
    if (!m) throw new Error(`no metric value for ${metricStateKey(modelId, metricId)}`);
    return [context.privateState, BigInt(m.value)];
  },

  metricSalt(
    context: Ctx,
    modelId: Uint8Array,
    metricId: Uint8Array,
  ): [ProvenancePrivateState, Uint8Array] {
    const m = context.privateState.metrics[metricStateKey(modelId, metricId)];
    if (!m) throw new Error(`no metric salt for ${metricStateKey(modelId, metricId)}`);
    return [context.privateState, hexToBytes(m.saltHex)];
  },
};
