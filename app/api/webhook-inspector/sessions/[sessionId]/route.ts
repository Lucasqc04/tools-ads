import { NextRequest } from 'next/server';
import {
  getAuthorizedWebhookSession,
  getWebhookCookieName,
  getWebhookCookiePath,
  parseSmallJson,
  validateWebhookResponse,
  webhookJson,
  webhookServerError,
} from '@/lib/webhook-inspector/server';
import { isWebhookId } from '@/lib/webhook-inspector/protocol';
import { deleteWebhookSession, updateWebhookSession } from '@/lib/webhook-inspector/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteProps = { params: Promise<{ sessionId: string }> };

export async function GET(request: NextRequest, { params }: RouteProps) {
  try {
    const { sessionId } = await params;
    if (!isWebhookId(sessionId)) return webhookJson({ error: 'not_found' }, 404);
    const session = await getAuthorizedWebhookSession(request, sessionId);
    if (!session) return webhookJson({ error: 'not_found' }, 404);
    return webhookJson({
      id: session.id,
      createdAt: new Date(session.createdAt).toISOString(),
      expiresAt: new Date(session.expiresAt).toISOString(),
      retentionHours: session.retentionHours,
      maskSensitiveHeaders: session.maskSensitiveHeaders,
      response: session.response,
      requestCount: session.requestCount,
      totalBodyBytes: session.totalBodyBytes,
    });
  } catch (error) {
    return webhookServerError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: RouteProps) {
  try {
    const { sessionId } = await params;
    if (!isWebhookId(sessionId)) return webhookJson({ error: 'not_found' }, 404);
    const session = await getAuthorizedWebhookSession(request, sessionId);
    if (!session) return webhookJson({ error: 'not_found' }, 404);
    const body = await parseSmallJson(request);
    if (!body) return webhookJson({ error: 'invalid_configuration' }, 400);

    const response = body.response === undefined ? session.response : validateWebhookResponse(body.response);
    const maskSensitiveHeaders = body.maskSensitiveHeaders === undefined
      ? session.maskSensitiveHeaders
      : body.maskSensitiveHeaders;
    if (!response || typeof maskSensitiveHeaders !== 'boolean') {
      return webhookJson({ error: 'invalid_configuration' }, 400);
    }
    const saved = await updateWebhookSession({ ...session, response, maskSensitiveHeaders });
    if (!saved) return webhookJson({ error: 'not_found' }, 404);
    return webhookJson({ ok: true });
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
    await deleteWebhookSession(sessionId);
    const response = webhookJson({ ok: true });
    response.cookies.set({
      name: getWebhookCookieName(sessionId),
      value: '',
      httpOnly: true,
      sameSite: 'strict',
      secure: new URL(request.url).protocol === 'https:',
      path: getWebhookCookiePath(sessionId),
      maxAge: 0,
    });
    return response;
  } catch (error) {
    return webhookServerError(error);
  }
}
