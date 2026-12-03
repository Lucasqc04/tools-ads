import 'server-only';
import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { completeDemoExplorerCache, consumeDemoExplorerBudget, DemoExplorerError, isFaceitDataAvailable, releaseDemoExplorerCacheLock, releaseDemoExplorerSlot, waitForDemoExplorerCache } from '@/features/cs2-demo-studio/providers/faceit';
import { createDemoExplorerCacheKey } from './cache-key';

const responseHeaders = { 'Cache-Control': 'no-store' };

export const demoExplorerJson = (data: unknown, status = 200, extraHeaders: Record<string, string> = {}) =>
  NextResponse.json(data, { status, headers: { ...responseHeaders, ...extraHeaders } });

export const isSameOriginRequest = (request: Request): boolean => {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === (request.headers.get('host') ?? new URL(request.url).host);
  } catch {
    return false;
  }
};

export const runDemoExplorerProviderCall = async <T>(
  request: Request,
  work: () => Promise<T>,
  options: { cacheSeconds?: number; cacheKey?: string } = {},
) => {
  if (!isFaceitDataAvailable()) return demoExplorerJson({ success: false, error: { code: 'provider_unavailable' } }, 503);

  const requestId = randomUUID();
  const cacheKey = options.cacheSeconds
    ? createDemoExplorerCacheKey(request.method, `${new URL(request.url).pathname}${new URL(request.url).search}`, options.cacheKey)
    : undefined;
  let slotAcquired = false;
  let cacheLockAcquired = false;
  try {
    const budget = await consumeDemoExplorerBudget(request, requestId, cacheKey);
    if (budget.reason === 'cache') return demoExplorerJson({ success: true, data: budget.cachedValue });
    if (!budget.allowed) {
      if (budget.reason === 'cache_pending' && cacheKey) {
        const sharedResult = await waitForDemoExplorerCache(cacheKey);
        if (sharedResult !== undefined) return demoExplorerJson({ success: true, data: sharedResult });
      }
      const isCircuitOpen = budget.reason === 'circuit' || budget.reason === 'cache_corrupt' || budget.reason === 'cache_pending';
      return demoExplorerJson(
        { success: false, error: { code: isCircuitOpen ? 'provider_unavailable' : 'rate_limited' } },
        isCircuitOpen ? 503 : 429,
        { 'Retry-After': String(budget.retryAfterSeconds) },
      );
    }
    slotAcquired = true;
    cacheLockAcquired = Boolean(cacheKey);
  } catch {
    return demoExplorerJson({ success: false, error: { code: 'provider_unavailable' } }, 503);
  }

  try {
    const data = await work();
    if (cacheKey && options.cacheSeconds) {
      await completeDemoExplorerCache(cacheKey, requestId, data, options.cacheSeconds);
      cacheLockAcquired = false;
    }
    return demoExplorerJson({ success: true, data });
  } catch (error) {
    if (!(error instanceof DemoExplorerError)) {
      return demoExplorerJson({ success: false, error: { code: 'provider_unavailable' } }, 503);
    }

    const statusByCode: Record<DemoExplorerError['code'], number> = {
      unconfigured: 503,
      invalid_input: 400,
      not_found: 404,
      rate_limited: 429,
      circuit_open: 503,
      upstream_blocked: 503,
      upstream_error: 502,
    };
    const status = statusByCode[error.code];
    const code = error.code === 'not_found'
      ? 'not_found'
      : error.code === 'invalid_input'
        ? 'invalid_input'
        : error.code === 'rate_limited'
          ? 'rate_limited'
          : 'provider_unavailable';
    return demoExplorerJson(
      { success: false, error: { code } },
      status,
      error.retryAfterSeconds ? { 'Retry-After': String(error.retryAfterSeconds) } : {},
    );
  } finally {
    if (slotAcquired) await releaseDemoExplorerSlot(requestId);
    if (cacheKey && cacheLockAcquired) await releaseDemoExplorerCacheLock(cacheKey, requestId);
  }
};

export const parseOffset = (value: string | null): number | undefined => {
  if (value === null) return 0;
  if (!/^\d{1,4}$/.test(value)) return undefined;
  const offset = Number(value);
  return offset <= 1_000 ? offset : undefined;
};

export const isFaceitOpaqueId = (value: string): boolean => /^[a-zA-Z0-9_-]{6,100}$/.test(value);
