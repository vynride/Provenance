'use client';

import { useCallback, useEffect, useState } from 'react';
import { loadSession, METRIC_LABELS, type VendorSession } from '@/lib/store';

interface ClaimRow { metricIdHex: string; threshold: number; atLeast: boolean }
interface LedgerView { models: number; commitments: number; claims: number; claimList: ClaimRow[] }

export default function VerifyClient({ address }: { address: string }) {
  const [view, setView] = useState<LedgerView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<VendorSession | null>(null);

  // Claim controls (only usable if this browser holds the private package)
  const [metricIdx, setMetricIdx] = useState(0);
  const [threshold, setThreshold] = useState(9000);
  const [claiming, setClaiming] = useState(false);
  const [claimMsg, setClaimMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const owns = session?.contractAddress === address;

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
        setClaimMsg({ ok: true, text: `Proof accepted — claim recorded on-chain.` });
        await refresh();
      } else {
        setClaimMsg({ ok: false, text: `Proof rejected by the circuit — the claim is false, so it cannot be proven.` });
      }
    } catch (e) {
      setClaimMsg({ ok: false, text: (e as Error).message });
    } finally {
      setClaiming(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <div className="text-xs text-muted mono break-all">contract {address}</div>
      <h1 className="text-2xl font-semibold tracking-tight mt-1">
        {owns ? session?.publicCard.modelName : 'Verified model card'}
      </h1>

      {error && <div className="mt-4 text-sm text-danger">Could not load: {error}</div>}

      {view && (
        <div className="mt-6 grid grid-cols-3 gap-3">
          {[['Model', view.models], ['Committed metrics', view.commitments], ['Verified claims', view.claims]].map(([k, v]) => (
            <div key={k as string} className="rounded-xl border border-border bg-card/60 p-4">
              <div className="text-2xl font-semibold">{v as number}</div>
              <div className="text-xs text-muted mt-1">{k as string}</div>
            </div>
          ))}
        </div>
      )}

      {/* Verified claims from the ledger */}
      <div className="mt-8">
        <h2 className="font-medium">On-chain verified claims</h2>
        {view && view.claimList.length === 0 && (
          <p className="text-sm text-muted mt-2">No claims proven yet.</p>
        )}
        <div className="mt-3 space-y-2">
          {view?.claimList.map((c, i) => (
            <div key={i} className="flex items-center gap-3 rounded-lg border border-accent-2/30 bg-accent-2/5 px-4 py-3">
              <span className="text-accent-2 text-lg">✓</span>
              <span className="text-sm">
                {metricLabelFor(c.metricIdHex)} <span className="text-muted">{c.atLeast ? '≥' : '≤'}</span>{' '}
                <span className="mono">{(c.threshold / 100).toFixed(0)}%</span>
              </span>
              <span className="ml-auto text-xs text-muted mono">ZK-proven</span>
            </div>
          ))}
        </div>
      </div>

      {/* Privacy panel */}
      <div className="mt-8 grid md:grid-cols-2 gap-3">
        <div className="rounded-xl border border-border bg-card/40 p-4">
          <div className="text-sm font-medium text-accent-2">What you can see</div>
          <ul className="mt-2 text-sm text-muted space-y-1">
            <li>· Which claims were proven true</li>
            <li>· The thresholds in each claim</li>
            <li>· That an auditor attested the eval</li>
          </ul>
        </div>
        <div className="rounded-xl border border-border bg-card/40 p-4">
          <div className="text-sm font-medium text-danger">What stays hidden</div>
          <ul className="mt-2 text-sm text-muted space-y-1">
            <li>· The actual scores</li>
            <li>· The evaluation prompts / test set</li>
            <li>· Anything about the model internals</li>
          </ul>
        </div>
      </div>

      {/* Claim generator — only if this browser holds the private package */}
      {owns && session && (
        <div className="mt-8 rounded-xl border border-border bg-card/60 p-5">
          <h2 className="font-medium">Prove a claim <span className="text-xs text-muted">(vendor)</span></h2>
          <p className="text-xs text-muted mt-1">
            Pick a metric and threshold. A true claim proves; a false one is rejected by the circuit.
          </p>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div>
              <label className="text-xs text-muted block mb-1">Metric</label>
              <select value={metricIdx} onChange={(e) => setMetricIdx(Number(e.target.value))}
                className="bg-background border border-border rounded-lg px-3 py-2 text-sm">
                {session.privatePackage.entries.map((e, i) => (
                  <option key={e.metricIdHex} value={i}>{METRIC_LABELS[e.slug]?.label ?? e.slug}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">Claim ≥ (%)</label>
              <input type="number" min={0} max={100} value={threshold / 100}
                onChange={(e) => setThreshold(Math.round(Number(e.target.value) * 100))}
                className="w-24 bg-background border border-border rounded-lg px-3 py-2 text-sm mono" />
            </div>
            <button onClick={submitClaim} disabled={claiming}
              className="px-5 py-2 rounded-lg bg-accent text-white text-sm font-medium disabled:opacity-50">
              {claiming ? 'Proving… (~25s)' : 'Generate proof'}
            </button>
          </div>
          {claimMsg && (
            <div className={`mt-4 text-sm ${claimMsg.ok ? 'text-accent-2' : 'text-danger'}`}>
              {claimMsg.ok ? '✓ ' : '✕ '}{claimMsg.text}
            </div>
          )}
          <p className="mt-3 text-xs text-muted">
            Tip: try a threshold just above the real score to watch the proof get rejected.
          </p>
        </div>
      )}
    </div>
  );
}
