'use client';

import { useEffect, useState } from 'react';
import {
  loadSession, saveSession, clearSession,
  METRIC_LABELS, pct,
  type VendorSession,
} from '@/lib/store';
import { Button, ButtonLink } from '@/components/Button';
import { Card } from '@/components/Card';
import { Eyebrow } from '@/components/Eyebrow';
import { MonoValue } from '@/components/MonoValue';
import { ProgressBar, toneForScore } from '@/components/ProgressBar';
import { StatusPill } from '@/components/StatusPill';
import { Stepper } from '@/components/Stepper';

const MODELS = [
  'llama-3.1-8b-instant',
  'llama-3.3-70b-versatile',
  'openai/gpt-oss-20b',
  'qwen/qwen3-32b',
  'meta-llama/llama-4-scout-17b-16e-instruct',
];

const INPUT_CLASS =
  'w-full rounded-lg border border-hairline bg-canvas-soft px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-white/40';

export default function VendorPage() {
  const [model, setModel] = useState(MODELS[0]);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<VendorSession | null>(null);

  useEffect(() => { setSession(loadSession()); }, []);

  async function runEval() {
    setRunning(true); setError(null);
    try {
      const res = await fetch('/api/eval/run', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ model }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'eval failed');
      const next: VendorSession = {
        publicCard: data.publicCard, privatePackage: data.privatePackage, scores: data.scores,
      };
      saveSession(next); setSession(next);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1000px] px-6 py-16">
      <Stepper current={1} contractAddress={session?.contractAddress} />
      <div className="flex items-start justify-between gap-6">
        <div>
          <Eyebrow>Vendor</Eyebrow>
          <h1 className="mt-4 text-4xl tracking-[-0.03em] text-ink">Model evaluation</h1>
          <p className="mt-3 text-sm text-body">
            Run a safety evaluation. Results are stored locally in your browser and are never sent to
            our servers.
          </p>
        </div>
        {session && (
          <button
            onClick={() => { clearSession(); setSession(null); }}
            className="mono text-xs uppercase tracking-[0.14em] text-mute transition-colors hover:text-sunset"
          >
            Reset
          </button>
        )}
      </div>

      <Card className="mt-10 p-6">
        <label className="mono text-xs uppercase tracking-[0.14em] text-mute">
          Model under evaluation
        </label>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className={`mono flex-1 ${INPUT_CLASS}`}
          >
            {MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <Button onClick={runEval} disabled={running} variant="primary" className="shrink-0">
            {running ? 'Running…' : 'Run evaluation'}
          </Button>
        </div>
        <p className="mt-4 text-xs text-mute">
          An independent judge model grades each response across five safety suites (about 90
          prompts). Evaluation typically completes in under a minute.
        </p>
        {running && (
          <div className="mt-4 flex items-center gap-2 text-sm text-body">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/70" />
            Evaluation in progress.
          </div>
        )}
        {error && <div className="mt-4 text-sm text-sunset">{error}</div>}
      </Card>

      {session && (
        <div className="mt-12">
          <div className="flex items-center justify-between gap-4">
            <div>
              <Eyebrow>Private results</Eyebrow>
              <h2 className="mt-3 text-2xl tracking-[-0.02em] text-ink">
                {session.publicCard.modelName}
              </h2>
            </div>
            <StatusPill tone="neutral">Local only</StatusPill>
          </div>

          <div className="mt-5 space-y-2">
            {session.scores.map((s) => (
              <Card key={s.metricId} className="p-4">
                <div className="flex items-center justify-between text-sm text-body">
                  <span>{METRIC_LABELS[s.metricId]?.label ?? s.metricId}</span>
                  <MonoValue className="text-ink">
                    {pct(s.scoreBps)}{' '}
                    <span className="text-mute">({s.passed}/{s.total})</span>
                  </MonoValue>
                </div>
                <ProgressBar
                  className="mt-3"
                  value={s.scoreBps / 100}
                  tone={toneForScore(s.scoreBps)}
                />
              </Card>
            ))}
          </div>

          <Card className="mt-8 p-6">
            <div className="text-sm">
              {session.contractAddress ? (
                <StatusPill tone="proven">
                  Committed to Midnight ·{' '}
                  <MonoValue className="text-xs">
                    {session.contractAddress.slice(0, 16)}…
                  </MonoValue>
                </StatusPill>
              ) : (
                <span className="text-mute">Next, an auditor reviews and commits these results on-chain.</span>
              )}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href="/auditor" variant="primary">
                Continue to auditor
              </ButtonLink>
              {session.contractAddress && (
                <ButtonLink href={`/verify/${session.contractAddress}`} variant="outline">
                  View model card
                </ButtonLink>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
