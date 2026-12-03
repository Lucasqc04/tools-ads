import { searchFaceit } from '@/features/cs2-demo-studio/providers/faceit';
import type { DemoExplorerSearchKind } from '@/features/cs2-demo-studio/providers/types';
import { demoExplorerJson, isSameOriginRequest, runDemoExplorerProviderCall } from '@/lib/cs2-demo-explorer/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SEARCH_KINDS = new Set<DemoExplorerSearchKind>(['player', 'team', 'tournament']);
const MAX_BODY_BYTES = 1_024;

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return demoExplorerJson({ success: false, error: { code: 'invalid_input' } }, 403);
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return demoExplorerJson({ success: false, error: { code: 'invalid_input' } }, 415);
  }
  const declaredLength = Number(request.headers.get('content-length') ?? 0);
  if (declaredLength > MAX_BODY_BYTES) return demoExplorerJson({ success: false, error: { code: 'invalid_input' } }, 413);

  let body: unknown;
  try {
    const text = await request.text();
    if (new TextEncoder().encode(text).byteLength > MAX_BODY_BYTES) throw new Error('too_large');
    body = JSON.parse(text);
  } catch {
    return demoExplorerJson({ success: false, error: { code: 'invalid_input' } }, 400);
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return demoExplorerJson({ success: false, error: { code: 'invalid_input' } }, 400);
  }
  const kind = (body as Record<string, unknown>).kind;
  const query = (body as Record<string, unknown>).query;
  if (typeof kind !== 'string' || !SEARCH_KINDS.has(kind as DemoExplorerSearchKind)
    || typeof query !== 'string' || query.trim().length < 2 || query.trim().length > 80
    || /[\u0000-\u001f\u007f]/.test(query)) {
    return demoExplorerJson({ success: false, error: { code: 'invalid_input' } }, 400);
  }

  const normalizedQuery = query.trim();
  return runDemoExplorerProviderCall(request, async () => ({
    items: await searchFaceit(kind as DemoExplorerSearchKind, normalizedQuery),
  }), { cacheSeconds: 300, cacheKey: `search:${kind}:${normalizedQuery.toLocaleLowerCase('en')}` });
}

export const GET = () => demoExplorerJson({ success: false, error: { code: 'method_not_allowed' } }, 405, { Allow: 'POST' });
