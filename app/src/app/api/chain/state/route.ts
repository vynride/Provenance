import { NextResponse } from 'next/server';
import { sidecarGet } from '@/lib/sidecar';

export async function GET(request: Request): Promise<Response> {
  try {
    const address = new URL(request.url).searchParams.get('address');
    if (!address) return NextResponse.json({ error: 'missing address' }, { status: 400 });
    const view = await sidecarGet(`/state?address=${encodeURIComponent(address)}`);
    return NextResponse.json(view);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
