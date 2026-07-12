import type { MidnightProviders, WalletProvider, MidnightProvider, UnboundTransaction } from '@midnight-ntwrk/midnight-js-types';
import type { FinalizedTransaction } from '@midnight-ntwrk/midnight-js-protocol/ledger';
import { indexerPublicDataProvider } from '@midnight-ntwrk/midnight-js-indexer-public-data-provider';
import { httpClientProofProvider } from '@midnight-ntwrk/midnight-js-http-client-proof-provider';
import { NodeZkConfigProvider } from '@midnight-ntwrk/midnight-js-node-zk-config-provider';
import { levelPrivateStateProvider } from '@midnight-ntwrk/midnight-js-level-private-state-provider';
import { ttlOneHour } from '@midnight-ntwrk/midnight-js-utils';
import type { Config } from './config.js';
import type { WalletContext } from './wallet.js';
import type { ProvenanceCircuits, ProvenancePrivateStateId } from './contract.js';
import type { ProvenancePrivateState } from './witnesses.js';

export type ProvenanceProviders = MidnightProviders<
  ProvenanceCircuits,
  ProvenancePrivateStateId,
  ProvenancePrivateState
>;

/** Bridge a WalletFacade (testkit wallet) to the midnight-js provider interfaces. */
export function walletProviderFrom(ctx: WalletContext): WalletProvider & MidnightProvider {
  return {
    getCoinPublicKey: () => ctx.shieldedSecretKeys.coinPublicKey,
    getEncryptionPublicKey: () => ctx.shieldedSecretKeys.encryptionPublicKey,
    async balanceTx(tx: UnboundTransaction, ttl: Date = ttlOneHour()): Promise<FinalizedTransaction> {
      const recipe = await ctx.wallet.balanceUnboundTransaction(
        tx,
        { shieldedSecretKeys: ctx.shieldedSecretKeys, dustSecretKey: ctx.dustSecretKey },
        { ttl },
      );
      return ctx.wallet.finalizeRecipe(recipe);
    },
    submitTx(tx: FinalizedTransaction): Promise<string> {
      return ctx.wallet.submitTransaction(tx);
    },
  } as WalletProvider & MidnightProvider;
}

export function buildProviders(
  ctx: WalletContext,
  config: Config,
  zkConfigPath: string,
  storeSuffix: string,
): ProvenanceProviders {
  const zkConfigProvider = new NodeZkConfigProvider<ProvenanceCircuits>(zkConfigPath);
  const wallet = walletProviderFrom(ctx);

  return {
    privateStateProvider: levelPrivateStateProvider({
      privateStateStoreName: `provenance-${storeSuffix}`,
      privateStoragePasswordProvider: () => 'Pr00fCard!Dev#Local2x',
      accountId: `provenance-${storeSuffix}`,
    }) as ProvenanceProviders['privateStateProvider'],
    publicDataProvider: indexerPublicDataProvider(config.indexer, config.indexerWS),
    zkConfigProvider,
    proofProvider: httpClientProofProvider(config.proofServer, zkConfigProvider),
    walletProvider: wallet,
    midnightProvider: wallet,
  };
}
