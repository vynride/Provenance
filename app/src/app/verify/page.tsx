'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loadSession } from '@/lib/store';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Eyebrow } from '@/components/Eyebrow';

const INPUT_CLASS =
  'w-full rounded-lg border border-hairline bg-canvas-soft px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-mute focus:border-white/40';

export default function VerifyIndex() {
  const router = useRouter();
  const [addr, setAddr] = useState('');
  const [sessionAddr, setSessionAddr] = useState<string | null>(null);

  useEffect(() => { setSessionAddr(loadSession()?.contractAddress ?? null); }, []);

  return (
    <div className="mx-auto max-w-[1000px] px-6 py-16">
      <Eyebrow>Verify</Eyebrow>
      <h1 className="mt-4 text-4xl tracking-[-0.03em] text-ink">Verify a model card</h1>
      <p className="mt-3 text-sm text-body">
        Enter a ProofCard contract address to see its verified claims.
      </p>

      <Card className="mt-10 p-6">
        <form
          onSubmit={(e) => { e.preventDefault(); if (addr.trim()) router.push(`/verify/${addr.trim()}`); }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            value={addr}
            onChange={(e) => setAddr(e.target.value)}
            placeholder="contract address (hex)"
            className={`mono flex-1 ${INPUT_CLASS}`}
          />
          <Button type="submit" variant="primary" className="shrink-0">Verify</Button>
        </form>

        {sessionAddr && (
          <button
            onClick={() => router.push(`/verify/${sessionAddr}`)}
            className="mt-4 text-sm text-body transition-colors hover:text-ink"
          >
            → Open your session&apos;s registered model
          </button>
        )}
      </Card>
    </div>
  );
}
