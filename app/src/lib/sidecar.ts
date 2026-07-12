/** Base URL of the chain sidecar (owns the warm Midnight wallet). */
export const SIDECAR_URL = process.env.CHAIN_SIDECAR_URL ?? 'http://localhost:8787';

export async function sidecarPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${SIDECAR_URL}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({ error: `sidecar ${res.status}` }));
  if (!res.ok) throw new Error((data as { error?: string }).error ?? `sidecar ${res.status}`);
  return data as T;
}

export async function sidecarGet<T>(path: string): Promise<T> {
  const res = await fetch(`${SIDECAR_URL}${path}`);
  const data = await res.json().catch(() => ({ error: `sidecar ${res.status}` }));
  if (!res.ok) throw new Error((data as { error?: string }).error ?? `sidecar ${res.status}`);
  return data as T;
}
