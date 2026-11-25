import { NextRequest } from 'next/server';
import { isWebhookId } from '@/lib/webhook-inspector/protocol';
import { getAuthorizedWebhookSession, webhookJson, webhookServerError } from '@/lib/webhook-inspector/server';
import { getWebhookRequest } from '@/lib/webhook-inspector/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteProps = { params: Promise<{ sessionId: string; requestId: string }> };

export async function GET(request: NextRequest, { params }: RouteProps) {
  try {
    const { sessionId, requestId } = await params;
    if (!isWebhookId(sessionId) || !/^[a-f0-9]{24}$/.test(requestId)) {
      return webhookJson({ error: 'not_found' }, 404);
    }
    const session = await getAuthorizedWebhookSession(request, sessionId);
    if (!session) return webhookJson({ error: 'not_found' }, 404);
    const captured = await getWebhookRequest(sessionId, requestId);
    if (!captured) return webhookJson({ error: 'not_found' }, 404);
    return webhookJson({ request: captured });
  } catch (error) {
    return webhookServerError(error);
  }
}
