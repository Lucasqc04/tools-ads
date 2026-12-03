import 'server-only';
import { createHash } from 'node:crypto';
import { isIP } from 'node:net';
import { Redis } from '@upstash/redis';
import type { DemoExplorerMatch, DemoExplorerSearchItem, DemoExplorerSearchKind } from './types';

const FACEIT_API_ORIGIN = 'https://open.faceit.com';
const FACEIT_GAME_ID = 'cs2';
const FACEIT_TIMEOUT_MS = 8_000;
const MAX_FACEIT_RESPONSE_BYTES = 1_000_000;
const FACEIT_SEARCH_LIMIT = 10;
const PLAYER_MATCH_LIMIT = 20;
const TOURNAMENT_MATCH_LIMIT = 20;
const CLIENT_REQUESTS_PER_MINUTE = 10;
const GLOBAL_REQUESTS_PER_MINUTE = 30;
const GLOBAL_REQUESTS_PER_HOUR = 500;
const GLOBAL_REQUESTS_PER_DAY = 1_000;
const MAX_CONCURRENT_FACEIT_REQUESTS = 4;

export type DemoExplorerErrorCode =
  | 'unconfigured'
  | 'invalid_input'
  | 'not_found'
  | 'rate_limited'
  | 'circuit_open'
  | 'upstream_blocked'
  | 'upstream_error';

export class DemoExplorerError extends Error {
  constructor(
    readonly code: DemoExplorerErrorCode,
    readonly retryAfterSeconds?: number,
  ) {
    super(code);
    this.name = 'DemoExplorerError';
  }
}

type FaceitRecord = Record<string, unknown>;
type FaceitResponse = FaceitRecord & { items?: unknown[] };

let redisClient: Redis | null = null;

const getRedisCredentials = () => ({
  url: process.env.UPSTASH_REDIS_REST_URL?.trim() || process.env.KV_REST_API_URL?.trim(),
  token: process.env.UPSTASH_REDIS_REST_TOKEN?.trim() || process.env.KV_REST_API_TOKEN?.trim(),
});

const hasSharedRedis = () => {
  const { url, token } = getRedisCredentials();
  return Boolean(url && token);
};

const getRedis = (): Redis => {
  if (redisClient) return redisClient;
  const { url, token } = getRedisCredentials();
  if (!url || !token) throw new DemoExplorerError('unconfigured');
  redisClient = new Redis({ url, token });
  return redisClient;
};

export const isFaceitDataAvailable = () => Boolean(process.env.FACEIT_API_KEY?.trim() && hasSharedRedis());

export const isFaceitDataReady = async (): Promise<boolean> => {
  if (!isFaceitDataAvailable()) return false;
  try {
    return !(await getRedis().get('cs2:demo-explorer:faceit:circuit'));
  } catch {
    return false;
  }
};

const RATE_LIMIT_SCRIPT = `
local clientCount = redis.call('INCR', KEYS[1])
if clientCount == 1 then redis.call('EXPIRE', KEYS[1], 60) end
if clientCount > tonumber(ARGV[1]) then return {0, math.max(redis.call('TTL', KEYS[1]), 1), 'client'} end
if ARGV[8] == '1' then
  local cached = redis.call('GET', KEYS[7])
  if cached then return {2, 0, 'cache', cached} end
end
local breaker = redis.call('GET', KEYS[5])
if breaker then
  local breakerTtl = redis.call('TTL', KEYS[5])
  return {0, math.max(breakerTtl, 60), 'circuit'}
end
if ARGV[8] == '1' then
  local lock = redis.call('SET', KEYS[8], ARGV[7], 'NX', 'EX', 20)
  if not lock then return {0, 1, 'cache_pending'} end
end
local minuteCount = redis.call('INCR', KEYS[2])
if minuteCount == 1 then redis.call('EXPIRE', KEYS[2], 60) end
local hourCount = redis.call('INCR', KEYS[3])
if hourCount == 1 then redis.call('EXPIRE', KEYS[3], 3600) end
local dayCount = redis.call('INCR', KEYS[4])
if dayCount == 1 then redis.call('EXPIRE', KEYS[4], 86400) end
if minuteCount > tonumber(ARGV[2]) then
  if ARGV[8] == '1' then redis.call('DEL', KEYS[8]) end
  return {0, math.max(redis.call('TTL', KEYS[2]), 1), 'minute'}
end
if hourCount > tonumber(ARGV[3]) then
  if ARGV[8] == '1' then redis.call('DEL', KEYS[8]) end
  return {0, math.max(redis.call('TTL', KEYS[3]), 1), 'hour'}
end
if dayCount > tonumber(ARGV[4]) then
  if ARGV[8] == '1' then redis.call('DEL', KEYS[8]) end
  return {0, math.max(redis.call('TTL', KEYS[4]), 1), 'day'}
end
redis.call('ZREMRANGEBYSCORE', KEYS[6], '-inf', tonumber(ARGV[5]))
if redis.call('ZCARD', KEYS[6]) >= tonumber(ARGV[6]) then
  if ARGV[8] == '1' then redis.call('DEL', KEYS[8]) end
  return {0, 2, 'concurrency'}
end
redis.call('ZADD', KEYS[6], tonumber(ARGV[5]) + 20000, ARGV[7])
redis.call('EXPIRE', KEYS[6], 30)
return {1, 0, 'ok'}
`;

const RELEASE_SLOT_SCRIPT = `redis.call('ZREM', KEYS[1], ARGV[1]); return 1`;
const COMPLETE_CACHE_SCRIPT = `
if redis.call('GET', KEYS[1]) == ARGV[1] then
  redis.call('SET', KEYS[2], ARGV[2], 'EX', ARGV[3])
  redis.call('DEL', KEYS[1])
  return 1
end
return 0
`;
const RELEASE_CACHE_LOCK_SCRIPT = `
if redis.call('GET', KEYS[1]) == ARGV[1] then redis.call('DEL', KEYS[1]) end
return 1
`;
const MAX_CACHED_RESPONSE_BYTES = 100_000;

const FAILURE_SCRIPT = `
local failures = redis.call('INCR', KEYS[1])
if failures == 1 then redis.call('EXPIRE', KEYS[1], 600) end
if failures >= 3 then
  redis.call('SET', KEYS[2], 'temporarily_unavailable', 'EX', 1200)
  return 1200
end
local delay = math.min(5 * (2 ^ (failures - 1)), 60)
local jitter = math.random(0, math.floor(delay / 4))
delay = delay + jitter
redis.call('SET', KEYS[2], 'transient_failure', 'EX', delay)
return delay
`;

export const getTrustedClientAddress = (request: Request): string => {
  const vercelAddress = request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
  const forwardedAddress = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const address = vercelAddress || forwardedAddress;
  return address && isIP(address) ? address : 'unknown';
};

export const consumeDemoExplorerBudget = async (request: Request, requestId: string, cacheKey?: string): Promise<{ allowed: boolean; retryAfterSeconds: number; reason: string; cachedValue?: unknown }> => {
  const addressHash = createHash('sha256').update(getTrustedClientAddress(request)).digest('hex');
  const minuteBucket = Math.floor(Date.now() / 60_000);
  const hourBucket = Math.floor(Date.now() / 3_600_000);
  const dayBucket = Math.floor(Date.now() / 86_400_000);
  const result = await getRedis().eval(
    RATE_LIMIT_SCRIPT,
    [
      `cs2:demo-explorer:client:${addressHash}:${minuteBucket}`,
      `cs2:demo-explorer:global:minute:${minuteBucket}`,
      `cs2:demo-explorer:global:hour:${hourBucket}`,
      `cs2:demo-explorer:global:day:${dayBucket}`,
      'cs2:demo-explorer:faceit:circuit',
      'cs2:demo-explorer:faceit:inflight',
      cacheKey ?? 'cs2:demo-explorer:cache:disabled',
      cacheKey ? `${cacheKey}:lock` : 'cs2:demo-explorer:lock:disabled',
    ],
    [CLIENT_REQUESTS_PER_MINUTE, GLOBAL_REQUESTS_PER_MINUTE, GLOBAL_REQUESTS_PER_HOUR, GLOBAL_REQUESTS_PER_DAY, Date.now(), MAX_CONCURRENT_FACEIT_REQUESTS, requestId, cacheKey ? '1' : '0'],
  ) as [number | string, number | string, string, string?] | null;

  if (!result || Number(result[0]) === 1) return { allowed: true, retryAfterSeconds: 0, reason: 'ok' };
  if (Number(result[0]) === 2) {
    try {
      return { allowed: false, retryAfterSeconds: 0, reason: 'cache', cachedValue: JSON.parse(String(result[3])) };
    } catch {
      if (cacheKey) await getRedis().del(cacheKey);
      return { allowed: false, retryAfterSeconds: 1, reason: 'cache_corrupt' };
    }
  }
  const reason = String(result[2] ?? 'rate_limited');
  const retryAfterSeconds = Math.max(1, Number(result[1]) || 60);
  return { allowed: false, retryAfterSeconds, reason };
};

export const releaseDemoExplorerSlot = async (requestId: string): Promise<void> => {
  try {
    await getRedis().eval(RELEASE_SLOT_SCRIPT, ['cs2:demo-explorer:faceit:inflight'], [requestId]);
  } catch {
    // The sorted-set lease expires after 20 seconds if the function is interrupted.
  }
};

export const completeDemoExplorerCache = async (cacheKey: string, requestId: string, value: unknown, ttlSeconds: number): Promise<boolean> => {
  const serialized = JSON.stringify(value);
  if (new TextEncoder().encode(serialized).byteLength > MAX_CACHED_RESPONSE_BYTES) {
    await releaseDemoExplorerCacheLock(cacheKey, requestId);
    return false;
  }
  try {
    const stored = await getRedis().eval(COMPLETE_CACHE_SCRIPT, [`${cacheKey}:lock`, cacheKey], [requestId, serialized, Math.max(1, Math.min(86_400, ttlSeconds))]);
    return Number(stored) === 1;
  } catch {
    await releaseDemoExplorerCacheLock(cacheKey, requestId);
    return false;
  }
};

export const releaseDemoExplorerCacheLock = async (cacheKey: string, requestId: string): Promise<void> => {
  try {
    await getRedis().eval(RELEASE_CACHE_LOCK_SCRIPT, [`${cacheKey}:lock`], [requestId]);
  } catch {
    // The lock expires after 20 seconds if the function is interrupted.
  }
};

export const waitForDemoExplorerCache = async (cacheKey: string): Promise<unknown | undefined> => {
  try {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      if (attempt) await new Promise((resolve) => setTimeout(resolve, 250));
      const value = await getRedis().get<unknown>(cacheKey);
      if (value === null || value === undefined) continue;
      return typeof value === 'string' ? JSON.parse(value) : value;
    }
  } catch {
    return undefined;
  }
  return undefined;
};

const retryAfterSeconds = (header: string | null): number => {
  if (!header) return 60;
  const delta = Number(header);
  const seconds = Number.isFinite(delta) ? delta : Math.ceil((Date.parse(header) - Date.now()) / 1000);
  return Math.max(1, Math.min(86_400, Number.isFinite(seconds) ? seconds : 60));
};

const markProviderFailure = async (status?: number, retryHeader?: string | null): Promise<number> => {
  try {
    const redis = getRedis();
    if (status === 401 || status === 403) {
      await redis.set('cs2:demo-explorer:faceit:circuit', 'authorization_review_required');
      return 86_400;
    }
    if (status === 429) {
      const retry = retryAfterSeconds(retryHeader ?? null);
      await redis.set('cs2:demo-explorer:faceit:circuit', 'upstream_rate_limited', { ex: retry });
      return retry;
    }
    const openedSeconds = Number(await redis.eval(
      FAILURE_SCRIPT,
      ['cs2:demo-explorer:faceit:failures', 'cs2:demo-explorer:faceit:circuit'],
      [],
    ));
    return openedSeconds || 0;
  } catch {
    return 0;
  }
};

const markProviderSuccess = async () => {
  try {
    await getRedis().del('cs2:demo-explorer:faceit:failures');
  } catch {
    // The rate gate fails closed on the next operation if Redis is unavailable.
  }
};

const isRecord = (value: unknown): value is FaceitRecord => Boolean(value && typeof value === 'object' && !Array.isArray(value));

const safeText = (value: unknown, maxLength = 160): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const normalized = value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, maxLength);
  return normalized || undefined;
};

const safeOpaqueId = (value: unknown): string | undefined => {
  const id = safeText(value, 100);
  return id && /^[a-zA-Z0-9_-]{6,100}$/.test(id) ? id : undefined;
};

const safeFaceitUrl = (value: unknown): string | undefined => {
  const raw = safeText(value, 500)?.replace('{lang}', 'en');
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' || url.username || url.password || !/(^|\.)faceit\.com$/i.test(url.hostname)) return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
};

const readJsonLimited = async (response: Response): Promise<FaceitResponse> => {
  const contentLength = Number(response.headers.get('content-length') ?? 0);
  if (contentLength > MAX_FACEIT_RESPONSE_BYTES || !response.body) throw new DemoExplorerError('upstream_error');
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_FACEIT_RESPONSE_BYTES) {
        await reader.cancel();
        throw new DemoExplorerError('upstream_error');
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
  const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
  if (!isRecord(parsed)) throw new DemoExplorerError('upstream_error');
  return parsed as FaceitResponse;
};

const fetchFaceit = async (
  path: string,
  params: Record<string, string>,
  options: { cacheSeconds?: number } = {},
): Promise<FaceitResponse> => {
  const apiKey = process.env.FACEIT_API_KEY?.trim();
  if (!apiKey || !hasSharedRedis()) throw new DemoExplorerError('unconfigured');
  const url = new URL(`/data/v4/${path}`, FACEIT_API_ORIGIN);
  if (url.origin !== FACEIT_API_ORIGIN || !url.pathname.startsWith('/data/v4/')) throw new DemoExplorerError('invalid_input');
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));

  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(FACEIT_TIMEOUT_MS),
      ...(options.cacheSeconds
        ? { next: { revalidate: options.cacheSeconds } }
        : { cache: 'no-store' as RequestCache }),
    });
  } catch {
    const retry = await markProviderFailure();
    throw new DemoExplorerError(retry ? 'circuit_open' : 'upstream_error', retry || 30);
  }

  if (response.status === 404) throw new DemoExplorerError('not_found');
  if (response.status === 401 || response.status === 403 || response.status === 429 || response.status >= 500) {
    const retry = await markProviderFailure(response.status, response.headers.get('retry-after'));
    if (response.status === 401 || response.status === 403) throw new DemoExplorerError('upstream_blocked', retry);
    if (response.status === 429) throw new DemoExplorerError('rate_limited', retry || retryAfterSeconds(response.headers.get('retry-after')));
    throw new DemoExplorerError(retry ? 'circuit_open' : 'upstream_error', retry || 30);
  }
  if (!response.ok) throw new DemoExplorerError('upstream_error');

  try {
    const result = await readJsonLimited(response);
    await markProviderSuccess();
    return result;
  } catch (error) {
    if (error instanceof DemoExplorerError && error.code !== 'upstream_error') throw error;
    const retry = await markProviderFailure();
    throw new DemoExplorerError(retry ? 'circuit_open' : 'upstream_error', retry || 30);
  }
};

export const searchFaceit = async (kind: DemoExplorerSearchKind, query: string): Promise<DemoExplorerSearchItem[]> => {
  const params: Record<string, string> = { limit: String(FACEIT_SEARCH_LIMIT), game: FACEIT_GAME_ID };
  if (kind === 'player' || kind === 'team') params.nickname = query;
  else { params.name = query; params.type = 'past'; }
  const endpoint = kind === 'player' ? 'search/players' : kind === 'team' ? 'search/teams' : 'search/tournaments';
  const payload = await fetchFaceit(endpoint, params, { cacheSeconds: 300 });
  return (Array.isArray(payload.items) ? payload.items : []).slice(0, FACEIT_SEARCH_LIMIT).flatMap((item): DemoExplorerSearchItem[] => {
    if (!isRecord(item)) return [];
    const id = safeOpaqueId(kind === 'player' ? item.player_id : kind === 'team' ? item.team_id : item.competition_id);
    const name = safeText(kind === 'player' ? item.nickname : item.name);
    if (!id || !name) return [];
    const detail = kind === 'player'
      ? safeText(item.country, 60)
      : kind === 'team'
        ? undefined
        : [safeText(item.organizer_name, 100), safeText(item.region, 40)].filter(Boolean).join(' · ') || undefined;
    const sourceUrl = safeFaceitUrl(item.faceit_url);
    return [{ id, kind, name, ...(detail ? { detail } : {}), ...(sourceUrl ? { sourceUrl } : {}) }];
  });
};

const objectValues = (value: unknown): FaceitRecord[] => isRecord(value) ? Object.values(value).filter(isRecord) : [];

const normalizeMatch = (value: unknown, fallbackEvent?: string): DemoExplorerMatch | undefined => {
  if (!isRecord(value)) return undefined;
  const id = safeOpaqueId(value.match_id);
  if (!id) return undefined;
  const teams = objectValues(value.teams).map((team) => safeText(team.nickname ?? team.name, 80)).filter((name): name is string => Boolean(name)).slice(0, 2);
  const scoreValues = isRecord(value.results) ? Object.values(isRecord(value.results.score) ? value.results.score : {}) : [];
  const scores = scoreValues.map((score) => typeof score === 'number' && Number.isFinite(score) ? String(score) : undefined).filter(Boolean).slice(0, 2);
  const rawDate = typeof value.finished_at === 'number' ? value.finished_at : typeof value.started_at === 'number' ? value.started_at : undefined;
  const playedAt = rawDate && rawDate < 10_000_000_000 ? rawDate : undefined;
  const sourceUrl = safeFaceitUrl(value.faceit_url) ?? `https://www.faceit.com/en/cs2/room/${encodeURIComponent(id)}`;
  const rawDemoUrls = value.demo_url;
  const instances = Array.isArray(value.instances) ? value.instances.filter(isRecord) : [];
  const instanceDemoCount = instances.reduce((total, instance) => total + (Array.isArray(instance.demos) ? instance.demos.length : 0), 0);
  const demoCount = Array.isArray(rawDemoUrls) ? rawDemoUrls.length : instanceDemoCount;
  const bestOf = typeof value.best_of === 'number' && Number.isFinite(value.best_of) && value.best_of > 0
    ? Math.min(5, Math.floor(value.best_of))
    : undefined;

  return {
    id,
    provider: 'faceit',
    teams,
    ...(safeText(value.competition_name, 120) || fallbackEvent ? { event: safeText(value.competition_name, 120) ?? fallbackEvent } : {}),
    ...(scores.length === 2 ? { score: `${scores[0]} – ${scores[1]}` } : {}),
    ...(safeText(value.region, 40) ? { region: safeText(value.region, 40) } : {}),
    ...(safeText(value.game_mode, 60) ? { mode: safeText(value.game_mode, 60) } : {}),
    ...(playedAt ? { playedAt } : {}),
    ...(bestOf ? { bestOf } : {}),
    sourceUrl,
    ...(Array.isArray(rawDemoUrls) || Array.isArray(value.instances) ? { demoCount: Math.max(demoCount, instanceDemoCount) } : {}),
  };
};

export const getFaceitPlayerMatches = async (playerId: string, offset: number): Promise<{ items: DemoExplorerMatch[]; hasMore: boolean }> => {
  const payload = await fetchFaceit(`players/${encodeURIComponent(playerId)}/history`, {
    game: FACEIT_GAME_ID,
    limit: String(PLAYER_MATCH_LIMIT),
    offset: String(offset),
  }, { cacheSeconds: 300 });
  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  return {
    items: rawItems.flatMap((item) => {
      const match = normalizeMatch(item);
      return match ? [match] : [];
    }),
    hasMore: typeof payload.end === 'number' && payload.end > offset + rawItems.length,
  };
};

export const getFaceitTournamentMatches = async (tournamentId: string, offset: number): Promise<{ items: DemoExplorerMatch[]; hasMore: boolean }> => {
  const payload = await fetchFaceit(`tournaments/${encodeURIComponent(tournamentId)}/matches`, {
    limit: String(TOURNAMENT_MATCH_LIMIT),
    offset: String(offset),
  }, { cacheSeconds: 900 });
  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  const event = safeText(payload.name, 120);
  return {
    items: rawItems.flatMap((item) => {
      const match = normalizeMatch(item, event);
      return match ? [match] : [];
    }),
    hasMore: typeof payload.end === 'number' && payload.end > offset + rawItems.length,
  };
};

export const getFaceitTeamTournaments = async (teamId: string, offset: number): Promise<{ items: DemoExplorerSearchItem[]; hasMore: boolean }> => {
  const payload = await fetchFaceit(`teams/${encodeURIComponent(teamId)}/tournaments`, {
    limit: String(TOURNAMENT_MATCH_LIMIT),
    offset: String(offset),
  }, { cacheSeconds: 900 });
  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  return {
    items: rawItems.flatMap((item): DemoExplorerSearchItem[] => {
      if (!isRecord(item)) return [];
      const id = safeOpaqueId(item.tournament_id);
      const name = safeText(item.name, 160);
      if (!id || !name) return [];
      const sourceUrl = safeFaceitUrl(item.faceit_url);
      return [{ id, kind: 'tournament', name, ...(safeText(item.status, 60) ? { detail: safeText(item.status, 60) } : {}), ...(sourceUrl ? { sourceUrl } : {}) }];
    }),
    hasMore: typeof payload.end === 'number' && payload.end > offset + rawItems.length,
  };
};

export const getFaceitMatchDetails = async (matchId: string): Promise<DemoExplorerMatch | undefined> => {
  // Match responses may contain private Cloud resource URLs. Do not cache or return the raw response.
  const payload = await fetchFaceit(`matches/${encodeURIComponent(matchId)}`, {});
  return normalizeMatch(payload);
};
