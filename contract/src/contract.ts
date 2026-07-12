import path from 'node:path';
import { CompiledContract } from '@midnight-ntwrk/compact-js';
import { Contract, ledger } from '../managed/model_registry/contract/index.js';
import { witnesses, type ProofCardPrivateState } from './witnesses.js';
import { currentDir } from './config.js';

export { Contract, ledger };
export type { Ledger, ClaimRecord } from '../managed/model_registry/contract/index.js';

export const zkConfigPath = path.resolve(currentDir, '..', 'managed', 'model_registry');

export type ProofCardCircuits = 'registerModel' | 'claimAtLeast' | 'claimAtMost';

export const ProofCardPrivateStateId = 'proofCardPrivateState' as const;
export type ProofCardPrivateStateId = typeof ProofCardPrivateStateId;
export type { ProofCardPrivateState };

/** Compiled contract binding: generated circuits + our witness implementations + ZK assets. */
export const CompiledProofCardContract = CompiledContract.make(
  'ProofCardModelRegistry',
  Contract,
).pipe(
  CompiledContract.withWitnesses(witnesses),
  CompiledContract.withCompiledFileAssets(zkConfigPath),
);
