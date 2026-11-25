import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import type { WebhookResponseConfig, WebhookSession } from './protocol';
import { isSensitiveName } from './protocol';
import { getWebhookSession, WebhookStoreUnavailableError } from './store';

export const webhookJson = (data: unknown, status = 200) => NextResponse.json(data, {
  status,
  headers: {
    'Cache-Control': 'no-store, max-age=0',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
  },
});

export const webhookServerError = (error: unknown) => {
  if (error instanceof WebhookStoreUnavailableError) {
    return webhookJson({ error: 'storage_unavailable' }, 503);
  }
  return webhookJson({ error: 'service_unavailable' }, 503);
};

export const createWebhookSessionId = () => randomBytes(24).toString('hex');
export const createWebhookControlToken = () => randomBytes(32).toString('hex');
export const hashWebhookControlToken = (token: string) => createHash('sha256').update(token).digest('hex');
export const hashWebhookAddress = (request: Request) => {
  const address = request.headers.get('x-real-ip')?.trim()
    || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || 'unknown-client';
  return createHash('sha256').update(address).digest('hex');
};

export const getWebhookCookieName = (id: string) => `whi_${id}`;
export const getWebhookCookiePath = (id: string) => `/api/webhook-inspector/sessions/${id}`;

const getCookie = (request: Request, name: string): string | null => {
  const cookieHeader = request.headers.get('cookie');
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0 || part.slice(0, separator).trim() !== name) continue;
    const value = part.slice(separator + 1).trim();
    return /^[a-f0-9]{64}$/.test(value) ? value : null;
  }
  return null;
};

export const getAuthorizedWebhookSession = async (
  request: Request,
  id: string,
): Promise<WebhookSession | null> => {
  const token = getCookie(request, getWebhookCookieName(id));
  if (!token) return null;
  const session = await getWebhookSession(id);
  if (!session || session.expiresAt <= Date.now()) return null;
  const actual = Buffer.from(hashWebhookControlToken(token), 'hex');
  const expected = Buffer.from(session.controlHash, 'hex');
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  return session;
};

export const parseSmallJson = async (request: Request, maxBytes = 4096): Promise<Record<string, unknown> | null> => {
  const contentLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > maxBytes) return null;
  try {
    const bytes = await request.arrayBuffer();
    if (bytes.byteLength > maxBytes) return null;
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
      ? parsed as Record<string, unknown>
      : null;
  } catch {
    return null;
  }
};

export const validateWebhookResponse = (value: unknown): WebhookResponseConfig | null => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  const status = Number(input.status);
  const body = input.body;
  const contentType = input.contentType;
  if (!Number.isInteger(status) || status < 200 || status > 599 || [204, 205, 304].includes(status)) return null;
  if (typeof body !== 'string' || Buffer.byteLength(body, 'utf8') > 2000) return null;
  if (contentType !== 'application/json' && contentType !== 'text/plain; charset=utf-8') return null;
  if (contentType === 'application/json') {
    try { JSON.parse(body); } catch { return null; }
  }
  return { status, body, contentType };
};

export const sanitizeWebhookUrl = (rawUrl: string): { url: string; path: string; query: Array<{ name: string; value: string; redacted?: boolean }> } => {
  const parsed = new URL(rawUrl);
  const query: Array<{ name: string; value: string; redacted?: boolean }> = [];
  let queryBytes = 0;
  parsed.searchParams.forEach((value, name) => {
    if (query.length >= 80 || queryBytes >= 16 * 1024) return;
    const redacted = isSensitiveName(name);
    const safeName = name.slice(0, 200);
    const safeValue = redacted ? '[REDACTED]' : value.slice(0, 2000);
    const entryBytes = Buffer.byteLength(safeName, 'utf8') + Buffer.byteLength(safeValue, 'utf8');
    if (queryBytes + entryBytes > 16 * 1024) return;
    queryBytes += entryBytes;
    query.push({ name: safeName, value: safeValue, ...(redacted ? { redacted: true } : {}) });
  });
  const safeSearch = new URLSearchParams();
  for (const item of query) safeSearch.append(item.name, item.value);
  const path = parsed.pathname.slice(0, 2000) || '/';
  const safeUrl = `${parsed.origin}${path}${safeSearch.size ? `?${safeSearch.toString()}` : ''}`;
  return { url: safeUrl, path, query };
};

export const sanitizeWebhookHeaders = (
  headers: Headers,
  maskSensitive: boolean,
): Array<{ name: string; value: string; redacted?: boolean }> => {
  const omitted = new Set(['cookie', 'set-cookie', 'x-forwarded-for', 'x-real-ip', 'cf-connecting-ip', 'true-client-ip', 'forwarded']);
  const entries: Array<{ name: string; value: string; redacted?: boolean }> = [];
  let bytes = 0;
  for (const [name, rawValue] of headers.entries()) {
    const lowerName = name.toLowerCase();
    if (omitted.has(lowerName) || entries.length >= 80) continue;
    const value = rawValue.slice(0, 2000);
    const redacted = maskSensitive && isSensitiveName(lowerName);
    const entry = { name: lowerName, value: redacted ? '[REDACTED]' : value, ...(redacted ? { redacted: true } : {}) };
    const entryBytes = Buffer.byteLength(entry.name, 'utf8') + Buffer.byteLength(entry.value, 'utf8');
    if (bytes + entryBytes > 16 * 1024) break;
    bytes += entryBytes;
    entries.push(entry);
  }
  return entries.sort((a, b) => a.name.localeCompare(b.name));
};

export const readRequestBytes = async (request: Request, maxBytes: number): Promise<Uint8Array | null> => {
  const contentLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > maxBytes) return null;
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
};
