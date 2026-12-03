import { getFaceitMatchDetails } from '@/features/cs2-demo-studio/providers/faceit';
import { demoExplorerJson, isFaceitOpaqueId, runDemoExplorerProviderCall } from '@/lib/cs2-demo-explorer/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteProps = { params: Promise<{ matchId: string }> };

export async function GET(request: Request, { params }: RouteProps) {
  const { matchId } = await params;
  if (!isFaceitOpaqueId(matchId)) return demoExplorerJson({ success: false, error: { code: 'invalid_input' } }, 400);
  return runDemoExplorerProviderCall(request, async () => {
    const match = await getFaceitMatchDetails(matchId);
    return match ? { match } : null;
  }, { cacheSeconds: 300 });
}

export const POST = () => demoExplorerJson({ success: false, error: { code: 'method_not_allowed' } }, 405, { Allow: 'GET' });
