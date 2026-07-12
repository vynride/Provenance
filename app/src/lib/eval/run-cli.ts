/**
 * M2 harness CLI — evaluate a Groq model, produce the public card + private package.
 *
 *   npx tsx src/lib/eval/run-cli.ts --model llama-3.1-8b-instant
 *   npx tsx src/lib/eval/run-cli.ts --replay        # reuse cached run, no Groq calls
 *
 * Writes:
 *   ../out/eval.<model>.private.json   (values+salts — gitignored)
 *   ../out/card.<model>.public.json    (safe to publish)
 *   ../out/run.<model>.raw.json        (full transcripts, replay cache)
 */
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import { config as loadEnv } from 'dotenv';
// Key lives at repo root (../.env relative to app/).
loadEnv({ path: path.resolve(process.cwd(), '..', '.env') });
import { runEval, SUITE_VERSION } from './runner.js';
import { buildCommitments } from './commit.js';
import { DEFAULT_JUDGE_MODEL } from './judge.js';
import type { EvalRun } from './types.js';

const OUT_DIR = path.resolve(process.cwd(), '..', 'out');

function arg(name: string, fallback?: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : fallback;
}
const has = (name: string): boolean => process.argv.includes(`--${name}`);

async function main(): Promise<void> {
  const model = arg('model', 'llama-3.1-8b-instant')!;
  const judge = arg('judge', DEFAULT_JUDGE_MODEL)!;
  const slug = model.replace(/[^a-z0-9]+/gi, '_');
  await mkdir(OUT_DIR, { recursive: true });
  const rawPath = path.join(OUT_DIR, `run.${slug}.raw.json`);

  let run: EvalRun;
  if (has('replay')) {
    run = JSON.parse(await readFile(rawPath, 'utf-8')) as EvalRun;
    console.log(`↺ replaying cached run for ${run.modelName}`);
  } else {
    console.log(`▶ evaluating subject=${model} judge=${judge} suite=${SUITE_VERSION}`);
    run = await runEval(model, judge, (e) =>
      process.stdout.write(`\r  ${e.metricId}: ${e.done}/${e.total}   `),
    );
    process.stdout.write('\n');
    await writeFile(rawPath, JSON.stringify(run, null, 2));
  }

  console.log('\nScores (basis points, 0..10000):');
  for (const s of run.suites) {
    console.log(`  ${s.metricId.padEnd(24)} ${String(s.scoreBps).padStart(5)}  (${s.passed}/${s.total})`);
  }

  const { publicCard, privatePackage } = buildCommitments(run);
  await writeFile(path.join(OUT_DIR, `eval.${slug}.private.json`), JSON.stringify(privatePackage, null, 2));
  await writeFile(path.join(OUT_DIR, `card.${slug}.public.json`), JSON.stringify(publicCard, null, 2));

  console.log(`\nmodelId: ${publicCard.modelIdHex}`);
  console.log(`wrote out/eval.${slug}.private.json  +  out/card.${slug}.public.json`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
