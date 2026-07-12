import { NextResponse } from 'next/server';
import { runEval } from '@/lib/eval/runner';
import { buildCommitments } from '@/lib/eval/commit';
import { DEFAULT_JUDGE_MODEL } from '@/lib/eval/judge';

export const maxDuration = 300;

/**
 * Runs a full safety eval of a Groq model, server-side (holds GROQ_API_KEY,
 * reads datasets from disk). Returns the public card and the private package.
 * The private package (values+salts) is the vendor's secret — it is returned
 * to the caller's browser and never persisted server-side.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const body = await request.json().catch(() => ({}));
    const model: string = body.model ?? 'llama-3.1-8b-instant';
    const judge: string = body.judge ?? DEFAULT_JUDGE_MODEL;

    const run = await runEval(model, judge);
    const { publicCard, privatePackage } = buildCommitments(run);

    // Include per-suite scores so the vendor dashboard can show them privately.
    const scores = run.suites.map((s) => ({
      metricId: s.metricId,
      scoreBps: s.scoreBps,
      passed: s.passed,
      total: s.total,
    }));

    return NextResponse.json({ publicCard, privatePackage, scores });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
