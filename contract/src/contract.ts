import path from 'node:path';
import { CompiledContract } from '@midnight-ntwrk/compact-js';
import { Contract, ledger } from '../managed/model_registry/contract/index.js';
import { witnesses, type ProvenancePrivateState } from './witnesses.js';
import { currentDir } from './config.js';

export { Contract, ledger };
export type { Ledger, ClaimRecord } from '../managed/model_registry/contract/index.js';

export const zkConfigPath = path.resolve(currentDir, '..', 'managed', 'model_registry');

export type ProvenanceCircuits = 'registerModel' | 'claimAtLeast' | 'claimAtMost';

export const ProvenancePrivateStateId = 'provenancePrivateState' as const;
export type ProvenancePrivateStateId = typeof ProvenancePrivateStateId;
export type { ProvenancePrivateState };

/** Compiled contract binding: generated circuits + our witness implementations + ZK assets. */
export const CompiledProvenanceContract = CompiledContract.make(
  'ProvenanceModelRegistry',
  Contract,
).pipe(
  CompiledContract.withWitnesses(witnesses),
  CompiledContract.withCompiledFileAssets(zkConfigPath),
);
