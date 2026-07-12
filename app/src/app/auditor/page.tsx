'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { loadSession, saveSession, METRIC_LABELS, type VendorSession } from '@/lib/store';

export default function AuditorPage() {
  const [session, setSession] = useState<VendorSession | null>(null);
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { setSession(loadSession()); }, []);

  async function register() {
    if (!session) return;
    setRegistering(true); setError(null);
    try {
      const res = await fetch('/api/chain/register', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          modelIdHex: session.publicCard.modelIdHex,
          suiteIdHex: session.publicCard.suiteIdHex,
          metricIdsHex: session.publicCard.metricIdsHex,
          metrics: session.privatePackage.privateState.metrics,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'registration failed');
      const next = { ...session, contractAddress: data.contractAddress };
      saveSession(next); setSession(next);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setRegistering(false);
    }
  }

  if (!session) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-16 text-center">
        <h1 className="text-2xl font-semibold">Auditor</h1>
        <p className="text-muted mt-2">No evaluation found. Run one first.</p>
        <Link href="/vendor" className="inline-block mt-6 px-5 py-2.5 rounded-lg bg-accent text-white font-medium">Go to vendor →</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">Auditor review</h1>
      <p className="text-muted text-sm mt-1">
        Attest that the evaluation ran honestly, then commit the salted results on Midnight.
        You register commitments — never the scores.
      </p>

      <div className="mt-8 rounded-xl border border-border bg-card/60 p-5">
        <div className="text-sm text-muted">Model</div>
        <div className="mono">{session.publicCard.modelName}</div>
        <div className="grid grid-cols-2 gap-4 mt-4 text-xs">
          <div>
            <div className="text-muted">model id</div>
            <div className="mono break-all">{session.publicCard.modelIdHex}</div>
          </div>
          <div>
            <div className="text-muted">suite id</div>
            <div className="mono break-all">{session.publicCard.suiteIdHex}</div>
          </div>
        </div>

        <div className="mt-5 text-sm text-muted">Commitments to publish ({session.privatePackage.entries.length})</div>
        <div className="mt-2 space-y-1.5">
          {session.privatePackage.entries.map((e) => (
            <div key={e.metricIdHex} className="flex items-center justify-between text-xs rounded-md bg-background/60 px-3 py-2">
              <span>{METRIC_LABELS[e.slug]?.label ?? e.slug}</span>
              <span className="mono text-accent-2">
                commit({'{'}score, salt{'}'}) → {e.metricIdHex.slice(0, 10)}…
              </span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">
          Each commitment hides its score behind a random 32-byte salt. Publishing them leaks nothing.
        </p>
      </div>

      <div className="mt-6 flex items-center gap-3">
        {session.contractAddress ? (
          <>
            <span className="text-accent-2 text-sm">✓ Registered on Midnight</span>
            <Link href={`/verify/${session.contractAddress}`} className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium">
              Open public card →
            </Link>
          </>
        ) : (
          <button onClick={register} disabled={registering}
            className="px-5 py-2.5 rounded-lg bg-accent text-white font-medium disabled:opacity-50">
            {registering ? 'Committing on-chain… (~50s)' : 'Attest & register on Midnight'}
          </button>
        )}
      </div>
      {error && <div className="mt-4 text-sm text-danger">{error}</div>}
    </div>
  );
}
