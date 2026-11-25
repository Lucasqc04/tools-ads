import { NextRequest } from 'next/server';
import { isWebhookId } from '@/lib/webhook-inspector/protocol';
import { getAuthorizedWebhookSession, webhookJson, webhookServerError } from '@/lib/webhook-inspector/server';
import { clearWebhookRequests, listWebhookRequests } from '@/lib/webhook-inspector/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteProps = { params: Promise<{ sessionId: string }> };

export async function GET(request: NextRequest, { params }: RouteProps) {
  try {
    const { sessionId } = await params;
    if (!isWebhookId(sessionId)) return webhookJson({ error: 'not_found' }, 404);
    const session = await getAuthorizedWebhookSession(request, sessionId);
    if (!session) return webhookJson({ error: 'not_found' }, 404);
    const requests = await listWebhookRequests(sessionId);
    return webhookJson({ requests });
  } catch (error) {
    return webhookServerError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteProps) {
  try {
    const { sessionId } = await params;
    if (!isWebhookId(sessionId)) return webhookJson({ error: 'not_found' }, 404);
    const session = await getAuthorizedWebhookSession(request, sessionId);
    if (!session) return webhookJson({ error: 'not_found' }, 404);
    if (!await clearWebhookRequests(sessionId)) return webhookJson({ error: 'not_found' }, 404);
    return webhookJson({ ok: true });
  } catch (error) {
    return webhookServerError(error);
  }
}
