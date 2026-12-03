import { getFaceitTournamentMatches } from '@/features/cs2-demo-studio/providers/faceit';
import { demoExplorerJson, isFaceitOpaqueId, parseOffset, runDemoExplorerProviderCall } from '@/lib/cs2-demo-explorer/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteProps = { params: Promise<{ tournamentId: string }> };

export async function GET(request: Request, { params }: RouteProps) {
  const { tournamentId } = await params;
  const offset = parseOffset(new URL(request.url).searchParams.get('offset'));
  if (!isFaceitOpaqueId(tournamentId) || offset === undefined) {
    return demoExplorerJson({ success: false, error: { code: 'invalid_input' } }, 400);
  }
  return runDemoExplorerProviderCall(request, () => getFaceitTournamentMatches(tournamentId, offset), { cacheSeconds: 900 });
}

export const POST = () => demoExplorerJson({ success: false, error: { code: 'method_not_allowed' } }, 405, { Allow: 'GET' });
