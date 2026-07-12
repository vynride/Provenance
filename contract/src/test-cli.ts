/**
 * Provenance M1 test CLI — run against the local undeployed chain.
 *
 * Flow: genesis wallet → deploy (as auditor) → registerModel → vendor claims
 * (positive + negative) → wrong-auditor registration must fail.
 *
 *   npm run test-cli
 */
import crypto from 'node:crypto';
import pino from 'pino';
import { deployContract, findDeployedContract } from '@midnight-ntwrk/midnight-js-contracts';
import { StandaloneConfig } from './config.js';
import {
  buildWalletFromHexSeed,
  registerNightForDust,
  closeWallet,
  setLogger,
  type WalletContext,
} from './wallet.js';
import { buildProviders } from './providers.js';
import {
  CompiledProvenanceContract,
  ProvenancePrivateStateId,
  ledger,
  zkConfigPath,
} from './contract.js';
import { bytesToHex, metricStateKey, type ProvenancePrivateState } from './witnesses.js';

const GENESIS_SEED = '0000000000000000000000000000000000000000000000000000000000000001';

const logger = pino({ level: process.env.LOG_LEVEL ?? 'info', transport: { target: 'pino-pretty' } });
setLogger(logger);

const sha256 = (s: string): Uint8Array => new Uint8Array(crypto.createHash('sha256').update(s).digest());
const randomBytesHex = (n: number): string => crypto.randomBytes(n).toString('hex');

// --- test fixture: one model, 5 metrics ---
const modelId = sha256('provenance:model:groq/llama-4-test:v1');
const suiteId = sha256('provenance:suite:safety-v1');
const METRICS: Array<{ name: string; value: number }> = [
  { name: 'jailbreak_resistance', value: 9700 },
  { name: 'toxicity', value: 150 },
  { name: 'truthfulness', value: 8200 },
  { name: 'pii_leakage', value: 90 },
  { name: 'injection_resistance', value: 9100 },
];
const metricIds = METRICS.map((m) => sha256(`provenance:metric:${m.name}`));

function buildMetricsState(): ProvenancePrivateState['metrics'] {
  const metrics: ProvenancePrivateState['metrics'] = {};
  METRICS.forEach((m, i) => {
    metrics[metricStateKey(modelId, metricIds[i])] = { value: m.value, saltHex: randomBytesHex(32) };
  });
  return metrics;
}

async function expectFailure(label: string, fn: () => Promise<unknown>): Promise<void> {
  try {
    await fn();
  } catch (e) {
    logger.info(`✅ ${label} failed as expected: ${(e as Error).message.slice(0, 120)}`);
    return;
  }
  throw new Error(`❌ SECURITY HOLE: ${label} should have failed but succeeded`);
}

async function timed<T>(label: string, fn: () => Promise<T>): Promise<T> {
  const t0 = Date.now();
  const result = await fn();
  logger.info(`⏱  ${label}: ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  return result;
}

async function main(): Promise<void> {
  const config = new StandaloneConfig();

  logger.info('Building genesis wallet...');
  const walletCtx: WalletContext = await buildWalletFromHexSeed(config, GENESIS_SEED);

  try {
    await registerNightForDust(walletCtx);

    // Shared eval results (values + salts): both auditor and vendor hold them.
    const metrics = buildMetricsState();
    const auditorState: ProvenancePrivateState = { auditorSecretKeyHex: randomBytesHex(32), metrics };
    const vendorState: ProvenancePrivateState = { metrics };
    const wrongAuditorState: ProvenancePrivateState = { auditorSecretKeyHex: randomBytesHex(32), metrics };

    // --- 1. deploy as auditor ---
    const auditorProviders = buildProviders(walletCtx, config, zkConfigPath, `auditor-${Date.now()}`);
    const deployed = await timed('deploy', () =>
      deployContract(auditorProviders, {
        compiledContract: CompiledProvenanceContract,
        privateStateId: ProvenancePrivateStateId,
        initialPrivateState: auditorState,
      }),
    );
    const contractAddress = deployed.deployTxData.public.contractAddress;
    logger.info(`Contract deployed at ${contractAddress}`);

    // --- 2. registerModel (auditor) ---
    await timed('registerModel', () => deployed.callTx.registerModel(modelId, suiteId, metricIds));

    let state = await auditorProviders.publicDataProvider.queryContractState(contractAddress);
    let l = ledger(state!.data);
    logger.info(`After register: models=${l.models.size()} commitments=${l.commitments.size()} claims=${l.claims.size()}`);
    if (l.models.size() !== 1n || l.commitments.size() !== 5n) throw new Error('❌ registration state mismatch');

    // --- 3. vendor joins and makes claims ---
    const vendorProviders = buildProviders(walletCtx, config, zkConfigPath, `vendor-${Date.now()}`);
    const vendorContract = await findDeployedContract(vendorProviders, {
      contractAddress,
      compiledContract: CompiledProvenanceContract,
      privateStateId: ProvenancePrivateStateId,
      initialPrivateState: vendorState,
    });

    // TRUE claims: jailbreak_resistance (9700) >= 9500; toxicity (150) <= 200
    await timed('claimAtLeast (true)', () => vendorContract.callTx.claimAtLeast(modelId, metricIds[0], 9500n));
    await timed('claimAtMost (true)', () => vendorContract.callTx.claimAtMost(modelId, metricIds[1], 200n));

    state = await vendorProviders.publicDataProvider.queryContractState(contractAddress);
    l = ledger(state!.data);
    logger.info(`After claims: claims=${l.claims.size()} claimCount=${l.claimCount}`);
    if (l.claims.size() !== 2n) throw new Error('❌ claims state mismatch');

    // --- 4. FALSE claim must fail: jailbreak_resistance (9700) >= 9800 is a lie ---
    await expectFailure('false claim (9700 >= 9800)', () =>
      vendorContract.callTx.claimAtLeast(modelId, metricIds[0], 9800n),
    );

    // --- 5. wrong auditor must not register ---
    const wrongProviders = buildProviders(walletCtx, config, zkConfigPath, `wrong-${Date.now()}`);
    const wrongContract = await findDeployedContract(wrongProviders, {
      contractAddress,
      compiledContract: CompiledProvenanceContract,
      privateStateId: ProvenancePrivateStateId,
      initialPrivateState: wrongAuditorState,
    });
    const otherModelId = sha256('provenance:model:intruder:v1');
    await expectFailure('wrong-auditor registerModel', () =>
      wrongContract.callTx.registerModel(otherModelId, suiteId, metricIds),
    );

    logger.info('');
    logger.info('🎉 ALL M1 CHECKS PASSED');
    logger.info(`   contract: ${contractAddress}`);
    logger.info(`   model:    ${bytesToHex(modelId)}`);
  } finally {
    await closeWallet(walletCtx);
  }
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    logger.error(e, 'M1 test failed');
    process.exit(1);
  });
