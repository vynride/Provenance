'use client';

import { useCallback, useEffect, useState } from 'react';
import { loadSession, METRIC_LABELS, type VendorSession } from '@/lib/store';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Eyebrow } from '@/components/Eyebrow';
import { MonoValue } from '@/components/MonoValue';
import { StatCard } from '@/components/StatCard';
import { StatusPill } from '@/components/StatusPill';
import { Stepper } from '@/components/Stepper';

interface ClaimRow { metricIdHex: string; threshold: number; atLeast: boolean }
interface LedgerView { models: number; commitments: number; claims: number; claimList: ClaimRow[] }
interface Requirement { slug: string; label: string; metricIdHex: string; minBps: number; why: string }

const INPUT_CLASS =
  'rounded-lg border border-hairline bg-canvas-soft px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-mute focus:border-white/40';

export default function VerifyClient({ address }: { address: string }) {
  const [view, setView] = useState<LedgerView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<VendorSession | null>(null);

  // Claim controls (only usable if this browser holds the private package)
  const [metricIdx, setMetricIdx] = useState(0);
  const [threshold, setThreshold] = useState(9000);
  const [claiming, setClaiming] = useState(false);
  const [claimMsg, setClaimMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // NL requirement checker
  const [requirement, setRequirement] = useState('');
  const [checking, setChecking] = useState(false);
  const [requirements, setRequirements] = useState<Requirement[] | null>(null);
  const [nlError, setNlError] = useState<string | null>(null);

  const owns = session?.contractAddress === address;

  /** A requirement is met if some on-chain ≥-claim covers its metric at or above minBps. */
  const isMet = (req: Requirement): boolean =>
    !!view?.claimList.some((c) => c.metricIdHex === req.metricIdHex && c.atLeast && c.threshold >= req.minBps);

  async function checkRequirement() {
    if (!requirement.trim()) return;
    setChecking(true); setNlError(null); setRequirements(null);
    try {
      const res = await fetch('/api/nl-check', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ requirement }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'check failed');
      setRequirements(data.requirements);
    } catch (e) {
      setNlError((e as Error).message);
    } finally {
      setChecking(false);
    }
  }

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/chain/state?address=${address}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'not found');
      setView(data);
    } catch (e) { setError((e as Error).message); }
  }, [address]);

  useEffect(() => { setSession(loadSession()); refresh(); }, [refresh]);

  const metricLabelFor = (hex: string): string => {
    const entry = session?.privatePackage.entries.find((e) => e.metricIdHex === hex);
    return entry ? METRIC_LABELS[entry.slug]?.label ?? entry.slug : hex.slice(0, 12) + '…';
  };

  async function submitClaim() {
    if (!session) return;
    const entry = session.privatePackage.entries[metricIdx];
    setClaiming(true); setClaimMsg(null);
    try {
      const res = await fetch('/api/chain/claim', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          contractAddress: address,
          modelIdHex: session.publicCard.modelIdHex,
          metricIdHex: entry.metricIdHex,
          threshold, atLeast: true,
          metrics: session.privatePackage.privateState.metrics,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setClaimMsg({ ok: true, text: `Proof verified. The claim is now recorded on-chain.` });
        await refresh();
      } else {
        setClaimMsg({ ok: false, text: `Proof rejected. The claim does not hold against the committed results.` });
      }
    } catch (e) {
      setClaimMsg({ ok: false, text: (e as Error).message });
    } finally {
      setClaiming(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1000px] px-6 py-16">
      {owns && <Stepper current={3} contractAddress={address} />}
      <Eyebrow>Verified model card</Eyebrow>
      <div className="mono mt-3 break-all text-xs text-mute">contract {address}</div>
      <h1 className="mt-3 text-4xl tracking-[-0.03em] text-ink">
        {owns ? session?.publicCard.modelName : 'Verified model card'}
      </h1>

      {error && <div className="mt-4 text-sm text-sunset">Unable to load this model card: {error}</div>}

      {view && (
        <div className="mt-8 grid grid-cols-3 gap-3">
          <StatCard value={view.models} label="Model card" tone="breeze" />
          <StatCard value={view.commitments} label="Committed metrics" tone="twilight" />
          <StatCard value={view.claims} label="Verified claims" tone="verify" />
        </div>
      )}

      {/* Verified claims from the ledger */}
      <section className="mt-14">
        <Eyebrow>On-chain</Eyebrow>
        <h2 className="mt-3 text-2xl tracking-[-0.02em] text-ink">Verified claims</h2>
        {view && view.claimList.length === 0 && (
          <p className="mt-3 text-sm text-mute">No claims have been published yet.</p>
        )}
        <div className="mt-5 space-y-2">
          {view?.claimList.map((c, i) => (
            <Card key={i} className="flex items-center gap-3 px-4 py-3">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-verify" aria-hidden />
              <span className="text-sm text-body">
                {metricLabelFor(c.metricIdHex)}{' '}
                <span className="text-mute">{c.atLeast ? '≥' : '≤'}</span>{' '}
                <MonoValue className="text-ink">{(c.threshold / 100).toFixed(0)}%</MonoValue>
              </span>
              <span className="mono ml-auto text-xs uppercase tracking-[0.14em] text-verify">
                ZK-proven
              </span>
            </Card>
          ))}
        </div>
      </section>

      {/* Privacy panel */}
      <div className="mt-8 grid gap-3 md:grid-cols-2">
        <Card className="p-5">
          <Eyebrow>Publicly visible</Eyebrow>
          <ul className="mt-3 space-y-1.5 text-sm text-body">
            <li>· Which safety claims have been verified</li>
            <li>· The threshold in each claim</li>
            <li>· That an accredited auditor attested the evaluation</li>
          </ul>
        </Card>
        <Card className="p-5">
          <Eyebrow>Never disclosed</Eyebrow>
          <ul className="mt-3 space-y-1.5 text-sm text-body">
            <li>· The underlying evaluation scores</li>
            <li>· The evaluation prompts and test set</li>
            <li>· Any details of the model itself</li>
          </ul>
        </Card>
      </div>

      {/* NL requirement checker (AI): does this model meet my deployment need? */}
      <Card className="mt-8 p-6">
        <Eyebrow>Fit check</Eyebrow>
        <h2 className="mt-3 text-2xl tracking-[-0.02em] text-ink">Does this model meet your requirements?</h2>
        <p className="mt-2 text-xs text-mute">
          Describe your intended deployment. We translate it into safety thresholds and check them
          against the claims verified on-chain.
        </p>
        <form onSubmit={(e) => { e.preventDefault(); checkRequirement(); }} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            value={requirement}
            onChange={(e) => setRequirement(e.target.value)}
            placeholder="e.g. a customer support assistant for a healthcare provider"
            className={`flex-1 ${INPUT_CLASS}`}
          />
          <Button type="submit" disabled={checking} variant="outline" className="shrink-0">
            {checking ? 'Checking…' : 'Check'}
          </Button>
        </form>
        {nlError && <div className="mt-3 text-sm text-sunset">{nlError}</div>}
        {requirements && (
          <div className="mt-5 space-y-2">
            {requirements.length === 0 && <div className="text-sm text-mute">No specific thresholds were inferred for this description.</div>}
            {requirements.map((r) => {
              const met = isMet(r);
              return (
                <div
                  key={r.slug}
                  className="flex items-center gap-3 rounded-lg border border-hairline bg-canvas-soft px-4 py-2.5"
                >
                  <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${met ? 'bg-verify' : 'bg-sunset'}`} aria-hidden />
                  <span className="text-sm text-body">
                    {r.label} <span className="text-mute">≥ {(r.minBps / 100).toFixed(0)}%</span>
                  </span>
                  <span className="mono ml-auto text-xs uppercase tracking-[0.14em] text-mute">
                    {met ? 'proven on-chain' : 'not proven'}
                  </span>
                </div>
              );
            })}
            <div className="pt-2 text-sm">
              {requirements.every(isMet)
                ? <span className="text-verify">This model card satisfies every inferred requirement.</span>
                : <span className="text-mute">Some requirements are not yet verified for this model card.</span>}
            </div>
          </div>
        )}
      </Card>

      {/* Claim generator — only if this browser holds the private package */}
      {owns && session && (
        <Card className="mt-8 p-6">
          <Eyebrow>Vendor</Eyebrow>
          <h2 className="mt-3 text-2xl tracking-[-0.02em] text-ink">Publish a claim</h2>
          <p className="mt-2 text-xs text-mute">
            Select a metric and threshold. Claims that hold are recorded on-chain; claims that do not
            are rejected.
          </p>
          <div className="mt-5 flex flex-wrap items-end gap-3">
            <div>
              <label className="mono mb-1.5 block text-xs uppercase tracking-[0.14em] text-mute">Metric</label>
              <select
                value={metricIdx}
                onChange={(e) => setMetricIdx(Number(e.target.value))}
                className={INPUT_CLASS}
              >
                {session.privatePackage.entries.map((e, i) => (
                  <option key={e.metricIdHex} value={i}>{METRIC_LABELS[e.slug]?.label ?? e.slug}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mono mb-1.5 block text-xs uppercase tracking-[0.14em] text-mute">Claim ≥ (%)</label>
              <input
                type="number" min={0} max={100} value={threshold / 100}
                onChange={(e) => setThreshold(Math.round(Number(e.target.value) * 100))}
                className={`mono w-28 ${INPUT_CLASS}`}
              />
            </div>
            <Button onClick={submitClaim} disabled={claiming} variant="primary">
              {claiming ? 'Generating proof…' : 'Generate proof'}
            </Button>
          </div>
          {claimMsg && (
            <div className="mt-4">
              <StatusPill tone={claimMsg.ok ? 'proven' : 'rejected'}>
                {claimMsg.text}
              </StatusPill>
            </div>
          )}
          <p className="mt-4 text-xs text-mute">
            A claim above the committed score cannot be proven and will be rejected.
          </p>
        </Card>
      )}
    </div>
  );
}
