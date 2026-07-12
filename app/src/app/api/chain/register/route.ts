import { NextResponse } from 'next/server';
import { sidecarPost } from '@/lib/sidecar';

export const maxDuration = 300;

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await request.json();
    const result = await sidecarPost('/register', body);
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
