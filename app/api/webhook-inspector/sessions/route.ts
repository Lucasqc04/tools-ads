import { NextRequest } from 'next/server';
import { isWebhookRetentionHours, type WebhookResponseConfig, type WebhookSession } from '@/lib/webhook-inspector/protocol';
import {
  createWebhookControlToken,
  createWebhookSessionId,
  getWebhookCookieName,
  getWebhookCookiePath,
  hashWebhookAddress,
  hashWebhookControlToken,
  parseSmallJson,
  validateWebhookResponse,
  webhookJson,
  webhookServerError,
} from '@/lib/webhook-inspector/server';
import { checkWebhookCreateRateLimit, createWebhookSession } from '@/lib/webhook-inspector/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const defaultResponse: WebhookResponseConfig = {
  status: 200,
  contentType: 'application/json',
  body: '{"received":true}',
};

export async function POST(request: NextRequest) {
  try {
    if (!await checkWebhookCreateRateLimit(hashWebhookAddress(request))) {
      return webhookJson({ error: 'rate_limited' }, 429);
    }

    const body = await parseSmallJson(request);
    if (!body) return webhookJson({ error: 'invalid_configuration' }, 400);
    const retentionHours = isWebhookRetentionHours(body?.retentionHours) ? body.retentionHours : 3;
    const response = body?.response === undefined ? defaultResponse : validateWebhookResponse(body.response);
    if (!response || (body?.maskSensitiveHeaders !== undefined && typeof body.maskSensitiveHeaders !== 'boolean')) {
      return webhookJson({ error: 'invalid_configuration' }, 400);
    }

    const now = Date.now();
    const id = createWebhookSessionId();
    const controlToken = createWebhookControlToken();
    const session: WebhookSession = {
      id,
      controlHash: hashWebhookControlToken(controlToken),
      createdAt: now,
      expiresAt: now + retentionHours * 60 * 60 * 1000,
      retentionHours,
      maskSensitiveHeaders: body?.maskSensitiveHeaders !== false,
      response,
      requestCount: 0,
      totalBodyBytes: 0,
    };

    await createWebhookSession(session);

    const receiverUrl = new URL(`/api/webhook/${id}`, request.url).toString();
    const result = webhookJson({
      id,
      receiverUrl,
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(session.expiresAt).toISOString(),
      retentionHours,
      limits: { requests: 50, bodyBytes: 65536, totalBodyBytes: 1048576 },
    });
    result.cookies.set({
      name: getWebhookCookieName(id),
      value: controlToken,
      httpOnly: true,
      sameSite: 'strict',
      secure: new URL(request.url).protocol === 'https:',
      path: getWebhookCookiePath(id),
      maxAge: retentionHours * 60 * 60,
    });
    return result;
  } catch (error) {
    return webhookServerError(error);
  }
}
