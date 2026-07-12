'use client';

import { useEffect, useState } from 'react';
import { loadSession, saveSession, METRIC_LABELS, type VendorSession } from '@/lib/store';
import { Button, ButtonLink } from '@/components/Button';
import { Card } from '@/components/Card';
import { Eyebrow } from '@/components/Eyebrow';
import { MonoValue } from '@/components/MonoValue';
import { StatusPill } from '@/components/StatusPill';
import { Stepper } from '@/components/Stepper';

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
      <div className="mx-auto max-w-[1000px] px-6 py-24 text-center">
        <Eyebrow className="justify-center">Auditor</Eyebrow>
        <h1 className="mt-4 text-4xl tracking-[-0.03em] text-ink">Auditor review</h1>
        <p className="mt-3 text-sm text-body">No evaluation is available. Run an evaluation to continue.</p>
        <div className="mt-8 flex justify-center">
          <ButtonLink href="/vendor" variant="primary">Go to evaluation</ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1000px] px-6 py-16">
      <Stepper current={2} contractAddress={session.contractAddress} />
      <Eyebrow>Auditor</Eyebrow>
      <h1 className="mt-4 text-4xl tracking-[-0.03em] text-ink">Auditor review</h1>
      <p className="mt-3 max-w-2xl text-sm text-body">
        Review the evaluation and record commitments to the results on Midnight. Only commitments are
        published; the underlying scores are never disclosed.
      </p>

      <Card className="mt-10 p-6">
        <Eyebrow>Model</Eyebrow>
        <div className="mono mt-2 text-ink">{session.publicCard.modelName}</div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <Eyebrow>Model ID</Eyebrow>
            <MonoValue breakAll className="mt-2 block text-xs text-body">
              {session.publicCard.modelIdHex}
            </MonoValue>
          </div>
          <div>
            <Eyebrow>Suite ID</Eyebrow>
            <MonoValue breakAll className="mt-2 block text-xs text-body">
              {session.publicCard.suiteIdHex}
            </MonoValue>
          </div>
        </div>

        <div className="mt-8">
          <Eyebrow>Commitments to publish ({session.privatePackage.entries.length})</Eyebrow>
          <div className="mt-3 space-y-1.5">
            {session.privatePackage.entries.map((e) => (
              <div
                key={e.metricIdHex}
                className="flex items-center justify-between gap-3 rounded-lg border border-hairline bg-canvas-soft px-3 py-2 text-xs"
              >
                <span className="text-body">{METRIC_LABELS[e.slug]?.label ?? e.slug}</span>
                <MonoValue className="text-mute">{e.metricIdHex.slice(0, 16)}…</MonoValue>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-4 text-xs text-mute">
          Each commitment is bound to a random 32-byte salt, so published commitments do not reveal
          the underlying scores.
        </p>
      </Card>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        {session.contractAddress ? (
          <>
            <StatusPill tone="proven">Committed to Midnight</StatusPill>
            <ButtonLink href={`/verify/${session.contractAddress}`} variant="primary">
              View model card
            </ButtonLink>
          </>
        ) : (
          <Button onClick={register} disabled={registering} variant="primary">
            {registering ? 'Committing on-chain…' : 'Attest and commit'}
          </Button>
        )}
      </div>
      {error && <div className="mt-4 text-sm text-sunset">{error}</div>}
    </div>
  );
}
