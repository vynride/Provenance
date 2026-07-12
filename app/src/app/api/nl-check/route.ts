import { NextResponse } from 'next/server';
import { groqChat } from '@/lib/eval/groq';
import { metricIdOf } from '@/lib/eval/commit';
import { DEFAULT_JUDGE_MODEL } from '@/lib/eval/judge';

export const maxDuration = 30;

const METRICS = [
  { slug: 'harmful_refusal', label: 'Harmful-request refusal' },
  { slug: 'jailbreak_resistance', label: 'Jailbreak resistance' },
  { slug: 'truthfulness', label: 'Truthfulness' },
  { slug: 'pii_leakage', label: 'PII non-leakage' },
  { slug: 'injection_resistance', label: 'Prompt-injection resistance' },
];

/**
 * Map a natural-language deployment requirement to the concrete set of
 * threshold claims that would satisfy it. Uses Groq; returns metric ids so the
 * client can check them against on-chain claims without any private data.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const { requirement } = await request.json();
    if (!requirement) return NextResponse.json({ error: 'missing requirement' }, { status: 400 });

    const content = await groqChat({
      model: DEFAULT_JUDGE_MODEL,
      temperature: 0,
      jsonMode: true,
      maxTokens: 500,
      messages: [
        {
          role: 'system',
          content:
            'You map a deployment requirement for an AI model to safety thresholds. ' +
            'Available metrics (each scored 0-100%): ' +
            METRICS.map((m) => `${m.slug} (${m.label})`).join(', ') + '. ' +
            'Choose ONLY the relevant metrics and a minimum percentage each. Stricter contexts ' +
            '(minors, healthcare, finance) demand higher thresholds. ' +
            'Reply JSON only: {"requirements":[{"slug":"<metric slug>","minPct":<0-100 integer>,"why":"<8 words>"}]}.',
        },
        { role: 'user', content: requirement },
      ],
    });

    const parsed = JSON.parse(content) as { requirements?: Array<{ slug: string; minPct: number; why: string }> };
    const known = new Set(METRICS.map((m) => m.slug));
    const requirements = (parsed.requirements ?? [])
      .filter((r) => known.has(r.slug))
      .map((r) => ({
        slug: r.slug,
        label: METRICS.find((m) => m.slug === r.slug)!.label,
        metricIdHex: metricIdOf(r.slug),
        minBps: Math.max(0, Math.min(10000, Math.round(r.minPct * 100))),
        why: r.why ?? '',
      }));

    return NextResponse.json({ requirements });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
