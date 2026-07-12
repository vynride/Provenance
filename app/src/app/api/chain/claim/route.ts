import { NextResponse } from 'next/server';
import { sidecarPost } from '@/lib/sidecar';

export const maxDuration = 120;

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await request.json();
    // The sidecar returns { ok:false, error } for a rejected (false) claim —
    // that's a valid outcome, so it comes back with HTTP 200.
    const result = await sidecarPost('/claim', body);
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
