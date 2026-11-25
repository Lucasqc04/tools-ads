import { randomBytes } from 'node:crypto';
import { isWebhookId, WEBHOOK_MAX_BODY_BYTES, type WebhookRequestRecord, type WebhookRequestSummary } from '@/lib/webhook-inspector/protocol';
import {
  getWebhookSession,
  saveWebhookCapture,
} from '@/lib/webhook-inspector/store';
import {
  readRequestBytes,
  sanitizeWebhookHeaders,
  sanitizeWebhookUrl,
} from '@/lib/webhook-inspector/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteProps = { params: Promise<{ hookId: string; path?: string[] }> };

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, content-type, x-api-key, x-webhook-signature, *',
  'Access-Control-Max-Age': '600',
  'Cache-Control': 'no-store, max-age=0',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow',
};

const receiverResponse = (body: string, status: number, contentType = 'application/json'): Response =>
  new Response(body, {
    status,
    headers: { ...corsHeaders, 'Content-Type': contentType },
  });

async function handleCapture(request: Request, { params }: RouteProps): Promise<Response> {
  const { hookId } = await params;
  if (!isWebhookId(hookId)) return receiverResponse('{"error":"not_found"}', 404);

  if (request.method === 'OPTIONS' && request.headers.has('access-control-request-method')) {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    const session = await getWebhookSession(hookId);
    if (!session || session.expiresAt <= Date.now()) return receiverResponse('{"error":"endpoint_expired"}', 410);
    if (session.requestCount >= 50) return receiverResponse('{"error":"request_limit_reached"}', 429);

    const bytes = await readRequestBytes(request, WEBHOOK_MAX_BODY_BYTES);
    if (!bytes) return receiverResponse('{"error":"body_too_large","maxBytes":65536}', 413);

    const receivedAt = new Date().toISOString();
    const requestId = randomBytes(12).toString('hex');
    const safeUrl = sanitizeWebhookUrl(request.url);
    const contentType = (request.headers.get('content-type') ?? '').slice(0, 300);
    const summary: WebhookRequestSummary = {
      id: requestId,
      method: request.method.toUpperCase(),
      url: safeUrl.url,
      path: safeUrl.path,
      receivedAt,
      bodyBytes: bytes.byteLength,
      contentType,
    };
    const record: WebhookRequestRecord = {
      ...summary,
      headers: sanitizeWebhookHeaders(request.headers, session.maskSensitiveHeaders),
      query: safeUrl.query,
      bodyBase64: Buffer.from(bytes).toString('base64'),
    };

    const saved = await saveWebhookCapture({
      sessionId: hookId,
      now: Date.now(),
      requestId,
      record,
      summary,
    });
    if (saved.status !== 'stored' || !saved.response) {
      const status = saved.status === 'expired' ? 410 : saved.status === 'rate_limited' ? 429 : 429;
      const message = saved.status === 'storage_limit'
        ? '{"error":"storage_limit_reached"}'
        : saved.status === 'request_limit'
          ? '{"error":"request_limit_reached"}'
          : saved.status === 'rate_limited'
            ? '{"error":"rate_limited"}'
            : '{"error":"endpoint_expired"}';
      return receiverResponse(message, status);
    }

    const response = saved.response;
    return receiverResponse(request.method === 'HEAD' ? '' : response.body, response.status, response.contentType);
  } catch (error) {
    if (error instanceof Error && error.message.includes('Webhook storage')) {
      return receiverResponse('{"error":"storage_unavailable"}', 503);
    }
    return receiverResponse('{"error":"service_unavailable"}', 503);
  }
}

export const GET = handleCapture;
export const POST = handleCapture;
export const PUT = handleCapture;
export const PATCH = handleCapture;
export const DELETE = handleCapture;
export const HEAD = handleCapture;
export const OPTIONS = handleCapture;
