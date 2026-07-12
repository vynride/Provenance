/**
 * Provenance chain sidecar — a long-running Node service that owns ONE warm,
 * synced Midnight wallet and exposes the chain operations over HTTP. The
 * Next.js app calls these endpoints; keeping the wallet SDK out of the web
 * framework avoids the WS-subscription teardown that breaks sync there.
 *
 *   npm run server        (PORT defaults to 8787)
 *
 * Endpoints:
 *   GET  /health                      -> { ok, wallet, address }
 *   POST /register  {modelIdHex, suiteIdHex, metricIdsHex, metrics}
 *                                     -> { contractAddress }
 *   POST /claim     {contractAddress, modelIdHex, metricIdHex, threshold, atLeast, metrics}
 *                                     -> { ok } | { ok:false, error }
 *   GET  /state?address=...           -> { models, commitments, claims, claimList }
 */
import http from 'node:http';
import crypto from 'node:crypto';
import pino from 'pino';
import { deployContract, findDeployedContract } from '@midnight-ntwrk/midnight-js-contracts';
import { StandaloneConfig } from './config.js';
import { buildWalletFromHexSeed, registerNightForDust, setLogger, type WalletContext } from './wallet.js';
import { buildProviders } from './providers.js';
import { CompiledProvenanceContract, ProvenancePrivateStateId, ledger, zkConfigPath } from './contract.js';
import { hexToBytes, type ProvenancePrivateState } from './witnesses.js';

const GENESIS_SEED = process.env.GENESIS_SEED ?? '0000000000000000000000000000000000000000000000000000000000000001';
const PORT = Number(process.env.PORT ?? 8787);

const logger = pino({ level: process.env.LOG_LEVEL ?? 'info', transport: { target: 'pino-pretty' } });
setLogger(logger);

const config = new StandaloneConfig();
// Auditor identity: one secret key per server process → stable authority.
const auditorSecretKeyHex = crypto.randomBytes(32).toString('hex');

let wallet: WalletContext | null = null;
async function getWallet(): Promise<WalletContext> {
  if (!wallet) {
    wallet = await buildWalletFromHexSeed(config, GENESIS_SEED);
    await registerNightForDust(wallet);
  }
  return wallet;
}

const providersFor = (ctx: WalletContext, role: string) =>
  buildProviders(ctx, config, zkConfigPath, `${role}-${Date.now()}`);

type Metrics = Record<string, { value: number; saltHex: string }>;

async function register(b: {
  modelIdHex: string; suiteIdHex: string; metricIdsHex: string[]; metrics: Metrics;
}): Promise<{ contractAddress: string }> {
  const ctx = await getWallet();
  const auditorState: ProvenancePrivateState = { auditorSecretKeyHex, metrics: b.metrics };
  const deployed = await deployContract(providersFor(ctx, 'auditor'), {
    compiledContract: CompiledProvenanceContract,
    privateStateId: ProvenancePrivateStateId,
    initialPrivateState: auditorState,
  });
  const contractAddress = deployed.deployTxData.public.contractAddress;
  await deployed.callTx.registerModel(
    hexToBytes(b.modelIdHex),
    hexToBytes(b.suiteIdHex),
    b.metricIdsHex.map(hexToBytes),
  );
  logger.info(`Registered model at ${contractAddress}`);
  return { contractAddress };
}

async function claim(b: {
  contractAddress: string; modelIdHex: string; metricIdHex: string;
  threshold: number; atLeast: boolean; metrics: Metrics;
}): Promise<{ ok: boolean; error?: string }> {
  const ctx = await getWallet();
  const vendorState: ProvenancePrivateState = { metrics: b.metrics };
  const contract = await findDeployedContract(providersFor(ctx, 'vendor'), {
    contractAddress: b.contractAddress,
    compiledContract: CompiledProvenanceContract,
    privateStateId: ProvenancePrivateStateId,
    initialPrivateState: vendorState,
  });
  const modelId = hexToBytes(b.modelIdHex);
  const metricId = hexToBytes(b.metricIdHex);
  const threshold = BigInt(b.threshold);
  try {
    if (b.atLeast) await contract.callTx.claimAtLeast(modelId, metricId, threshold);
    else await contract.callTx.claimAtMost(modelId, metricId, threshold);
    logger.info(`Claim recorded: ${b.metricIdHex.slice(0, 8)} ${b.atLeast ? '>=' : '<='} ${b.threshold}`);
    return { ok: true };
  } catch (e) {
    logger.info(`Claim rejected (expected for false claims): ${(e as Error).message.slice(0, 80)}`);
    return { ok: false, error: (e as Error).message };
  }
}

async function readState(address: string) {
  const ctx = await getWallet();
  const providers = providersFor(ctx, 'reader');
  const state = await providers.publicDataProvider.queryContractState(address);
  if (!state) return null;
  const l = ledger(state.data);
  const claimList: Array<{ metricIdHex: string; threshold: number; atLeast: boolean }> = [];
  for (const [, r] of l.claims) {
    claimList.push({ metricIdHex: Buffer.from(r.metricId).toString('hex'), threshold: Number(r.threshold), atLeast: r.atLeast });
  }
  return { models: Number(l.models.size()), commitments: Number(l.commitments.size()), claims: Number(l.claims.size()), claimList };
}

// --- minimal HTTP plumbing ---
const readBody = (req: http.IncomingMessage): Promise<any> =>
  new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch (e) { reject(e); } });
    req.on('error', reject);
  });

const send = (res: http.ServerResponse, status: number, body: unknown): void => {
  const json = JSON.stringify(body);
  res.writeHead(status, {
    'content-type': 'application/json',
    'access-control-allow-origin': '*',
    'access-control-allow-headers': 'content-type',
    'access-control-allow-methods': 'GET,POST,OPTIONS',
  });
  res.end(json);
};

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
  try {
    if (req.method === 'GET' && url.pathname === '/health') {
      return send(res, 200, { ok: true, wallet: wallet !== null, address: wallet?.unshieldedKeystore.getBech32Address().asString() ?? null });
    }
    if (req.method === 'POST' && url.pathname === '/register') return send(res, 200, await register(await readBody(req)));
    if (req.method === 'POST' && url.pathname === '/claim') return send(res, 200, await claim(await readBody(req)));
    if (req.method === 'GET' && url.pathname === '/state') {
      const address = url.searchParams.get('address');
      if (!address) return send(res, 400, { error: 'missing address' });
      const view = await readState(address);
      return view ? send(res, 200, view) : send(res, 404, { error: 'contract not found' });
    }
    send(res, 404, { error: 'not found' });
  } catch (e) {
    logger.error(e);
    send(res, 500, { error: (e as Error).message });
  }
});

server.listen(PORT, async () => {
  logger.info(`Provenance chain sidecar on http://localhost:${PORT} — warming wallet...`);
  await getWallet();
  logger.info('Wallet warm. Ready.');
});
