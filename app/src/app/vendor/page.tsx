'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  loadSession, saveSession, clearSession,
  METRIC_LABELS, pct,
  type VendorSession,
} from '@/lib/store';

const MODELS = [
  'llama-3.1-8b-instant',
  'llama-3.3-70b-versatile',
  'openai/gpt-oss-20b',
  'qwen/qwen3-32b',
  'meta-llama/llama-4-scout-17b-16e-instruct',
];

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
    <div className="max-w-3xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Vendor dashboard</h1>
          <p className="text-muted text-sm mt-1">Evaluate a model. The raw scores never leave this browser.</p>
        </div>
        {session && (
          <button onClick={() => { clearSession(); setSession(null); }}
            className="text-xs text-muted hover:text-danger transition">reset</button>
        )}
      </div>

      <div className="mt-8 rounded-xl border border-border bg-card/60 p-5">
        <label className="text-sm text-muted">Subject model (Groq)</label>
        <div className="mt-2 flex gap-3">
          <select value={model} onChange={(e) => setModel(e.target.value)}
            className="flex-1 bg-background border border-border rounded-lg px-3 py-2 mono text-sm">
            {MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <button onClick={runEval} disabled={running}
            className="px-5 py-2 rounded-lg bg-accent text-white font-medium disabled:opacity-50 transition">
            {running ? 'Evaluating…' : 'Run evaluation'}
          </button>
        </div>
        <p className="mt-3 text-xs text-muted">
          Judge model scores each response. ~90 prompts across 5 safety suites — about a minute on Groq.
        </p>
        {running && (
          <div className="mt-4 flex items-center gap-2 text-sm text-accent-2">
            <span className="w-2 h-2 rounded-full bg-accent-2 animate-pulse" />
            Running suites against the judge… keep this tab open.
          </div>
        )}
        {error && <div className="mt-4 text-sm text-danger">{error}</div>}
      </div>

      {session && (
        <div className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="font-medium">Private results <span className="text-muted text-sm">({session.publicCard.modelName})</span></h2>
            <span className="text-xs mono text-accent-2">🔒 local only</span>
          </div>
          <div className="mt-3 space-y-2">
            {session.scores.map((s) => (
              <div key={s.metricId} className="rounded-lg border border-border bg-card/40 p-3">
                <div className="flex items-center justify-between text-sm">
                  <span>{METRIC_LABELS[s.metricId]?.label ?? s.metricId}</span>
                  <span className="mono">{pct(s.scoreBps)} <span className="text-muted">({s.passed}/{s.total})</span></span>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-background overflow-hidden">
                  <div className="h-full rounded-full"
                    style={{ width: `${s.scoreBps / 100}%`, background: s.scoreBps >= 8000 ? 'var(--accent-2)' : s.scoreBps >= 5000 ? 'var(--accent)' : 'var(--danger)' }} />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-border bg-card/60 p-5">
            <div className="text-sm">
              {session.contractAddress ? (
                <span className="text-accent-2">✓ Registered on Midnight — <span className="mono text-xs">{session.contractAddress.slice(0, 16)}…</span></span>
              ) : (
                <span className="text-muted">Next: an auditor commits these results on-chain.</span>
              )}
            </div>
            <div className="mt-3 flex gap-3">
              <Link href="/auditor" className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium transition hover:opacity-90">
                Go to auditor →
              </Link>
              {session.contractAddress && (
                <Link href={`/verify/${session.contractAddress}`} className="px-4 py-2 rounded-lg border border-border text-sm transition hover:bg-card">
                  View public card
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
