import { demoExplorerJson } from '@/lib/cs2-demo-explorer/server';
import { getDemoExplorerProviderStatus } from '@/features/cs2-demo-studio/providers/registry';
import { isFaceitDataReady } from '@/features/cs2-demo-studio/providers/faceit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return demoExplorerJson({ success: true, providers: getDemoExplorerProviderStatus(await isFaceitDataReady()) });
}
