/**
 * Bridge: take a real M2 eval output (app/../out/*.private.json + card) and run
 * the full on-chain flow — deploy (auditor) → registerModel → a true claim →
 * prove a false claim is rejected. This is the exact logic the Next.js API
 * routes reuse for the live app.
 *
 *   npm run deploy-from-eval -- --slug llama_3_1_8b_instant --metric injection_resistance --threshold 5000
 */
import crypto from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import pino from 'pino';
import { deployContract, findDeployedContract } from '@midnight-ntwrk/midnight-js-contracts';
import { StandaloneConfig } from './config.js';
import { buildWalletFromHexSeed, registerNightForDust, closeWallet, setLogger, type WalletContext } from './wallet.js';
import { buildProviders } from './providers.js';
import { CompiledProvenanceContract, ProvenancePrivateStateId, ledger, zkConfigPath } from './contract.js';
import { hexToBytes, type ProvenancePrivateState } from './witnesses.js';

const GENESIS_SEED = '0000000000000000000000000000000000000000000000000000000000000001';
const OUT_DIR = path.resolve(process.cwd(), '..', 'app', '..', 'out');

const logger = pino({ level: process.env.LOG_LEVEL ?? 'info', transport: { target: 'pino-pretty' } });
setLogger(logger);

const arg = (n: string, d?: string): string | undefined => {
  const i = process.argv.indexOf(`--${n}`);
  return i >= 0 ? process.argv[i + 1] : d;
};

interface PrivatePackage {
  modelIdHex: string;
  entries: Array<{ slug: string; metricIdHex: string; valueBps: number; saltHex: string }>;
  privateState: { metrics: Record<string, { value: number; saltHex: string }> };
}
interface PublicCard {
  modelName: string;
  modelIdHex: string;
  suiteIdHex: string;
  metricIdsHex: string[];
}

async function main(): Promise<void> {
  const slug = arg('slug', 'llama_3_1_8b_instant')!;
  const metricSlug = arg('metric', 'injection_resistance')!;
  const threshold = BigInt(arg('threshold', '5000')!);

  const pkg = JSON.parse(await readFile(path.join(OUT_DIR, `eval.${slug}.private.json`), 'utf-8')) as PrivatePackage;
  const card = JSON.parse(await readFile(path.join(OUT_DIR, `card.${slug}.public.json`), 'utf-8')) as PublicCard;

  const modelId = hexToBytes(card.modelIdHex);
  const suiteId = hexToBytes(card.suiteIdHex);
  const metricIds = card.metricIdsHex.map(hexToBytes);
  const target = pkg.entries.find((e) => e.slug === metricSlug);
  if (!target) throw new Error(`metric ${metricSlug} not in eval`);
  logger.info(`Model ${card.modelName}: ${metricSlug} = ${target.valueBps}bps; claiming >= ${threshold}`);

  const config = new StandaloneConfig();
  const walletCtx: WalletContext = await buildWalletFromHexSeed(config, GENESIS_SEED);
  try {
    await registerNightForDust(walletCtx);

    const auditorState: ProvenancePrivateState = {
      auditorSecretKeyHex: crypto.randomBytes(32).toString('hex'),
      metrics: pkg.privateState.metrics,
    };
    const vendorState: ProvenancePrivateState = { metrics: pkg.privateState.metrics };

    const auditorProviders = buildProviders(walletCtx, config, zkConfigPath, `auditor-${Date.now()}`);
    const deployed = await deployContract(auditorProviders, {
      compiledContract: CompiledProvenanceContract,
      privateStateId: ProvenancePrivateStateId,
      initialPrivateState: auditorState,
    });
    const addr = deployed.deployTxData.public.contractAddress;
    logger.info(`Deployed at ${addr}`);

    await deployed.callTx.registerModel(modelId, suiteId, metricIds);
    logger.info('Registered model from real eval commitments.');

    const vendorProviders = buildProviders(walletCtx, config, zkConfigPath, `vendor-${Date.now()}`);
    const vendor = await findDeployedContract(vendorProviders, {
      contractAddress: addr,
      compiledContract: CompiledProvenanceContract,
      privateStateId: ProvenancePrivateStateId,
      initialPrivateState: vendorState,
    });

    const metricId = hexToBytes(target.metricIdHex);
    const shouldPass = BigInt(target.valueBps) >= threshold;
    try {
      await vendor.callTx.claimAtLeast(modelId, metricId, threshold);
      logger.info(shouldPass ? `✅ true claim recorded (${target.valueBps} >= ${threshold})` : '❌ false claim WRONGLY accepted');
    } catch (e) {
      logger.info(!shouldPass ? `✅ false claim rejected (${target.valueBps} < ${threshold})` : `❌ true claim wrongly rejected: ${(e as Error).message}`);
    }

    const state = await vendorProviders.publicDataProvider.queryContractState(addr);
    const l = ledger(state!.data);
    logger.info(`Ledger: models=${l.models.size()} commitments=${l.commitments.size()} claims=${l.claims.size()}`);
    logger.info(`CONTRACT_ADDRESS=${addr}`);
  } finally {
    await closeWallet(walletCtx);
  }
}

main().then(() => process.exit(0)).catch((e) => { logger.error(e); process.exit(1); });
