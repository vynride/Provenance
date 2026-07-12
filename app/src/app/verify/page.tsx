'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loadSession } from '@/lib/store';

export default function VerifyIndex() {
  const router = useRouter();
  const [addr, setAddr] = useState('');
  const [sessionAddr, setSessionAddr] = useState<string | null>(null);

  useEffect(() => { setSessionAddr(loadSession()?.contractAddress ?? null); }, []);

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <h1 className="text-2xl font-semibold tracking-tight">Verify a model card</h1>
      <p className="text-muted text-sm mt-1">Enter a ProofCard contract address to see its verified claims.</p>

      <form
        onSubmit={(e) => { e.preventDefault(); if (addr.trim()) router.push(`/verify/${addr.trim()}`); }}
        className="mt-6 flex gap-3"
      >
        <input value={addr} onChange={(e) => setAddr(e.target.value)}
          placeholder="contract address (hex)"
          className="flex-1 bg-background border border-border rounded-lg px-3 py-2 mono text-sm" />
        <button className="px-5 py-2 rounded-lg bg-accent text-white font-medium">Verify</button>
      </form>

      {sessionAddr && (
        <button onClick={() => router.push(`/verify/${sessionAddr}`)}
          className="mt-4 text-sm text-accent-2 hover:underline">
          → Open your session&apos;s registered model
        </button>
      )}
    </div>
  );
}
