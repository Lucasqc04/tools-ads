import { Redis } from '@upstash/redis';
import type {
  WebhookRequestRecord,
  WebhookRequestSummary,
  WebhookSession,
} from './protocol';
import {
  WEBHOOK_CAPTURE_RATE_LIMIT,
  WEBHOOK_MAX_REQUESTS,
  WEBHOOK_MAX_STORAGE_BYTES,
} from './protocol';

export class WebhookStoreUnavailableError extends Error {
  constructor() {
    super('Webhook storage is unavailable.');
    this.name = 'WebhookStoreUnavailableError';
  }
}

let redisClient: Redis | null = null;

const getRedis = (): Redis => {
  if (redisClient) return redisClient;
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim() || process.env.KV_REST_API_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim() || process.env.KV_REST_API_TOKEN?.trim();
  if (!url || !token) throw new WebhookStoreUnavailableError();
  redisClient = new Redis({ url, token });
  return redisClient;
};

const prefix = (id: string) => `webhook:{${id}}`;
export const webhookSessionKey = (id: string) => `${prefix(id)}:session`;
const requestIndexKey = (id: string) => `${prefix(id)}:requests`;
const requestKey = (id: string, requestId: string) => `${prefix(id)}:request:${requestId}`;
const summaryKey = (id: string, requestId: string) => `${prefix(id)}:summary:${requestId}`;
const captureRateKey = (id: string) => `${prefix(id)}:capture-rate`;

const parseScriptJson = <T,>(value: unknown): T =>
  typeof value === 'string' ? JSON.parse(value) as T : value as T;

const CREATE_RATE_SCRIPT = `
local count = redis.call('INCR', KEYS[1])
if count == 1 then redis.call('EXPIRE', KEYS[1], tonumber(ARGV[1])) end
if count > tonumber(ARGV[2]) then return 0 end
return 1
`;

const SAVE_CAPTURE_SCRIPT = `
local sessionValue = redis.call('GET', KEYS[1])
if not sessionValue then return cjson.encode({ status = 'expired' }) end
local session = cjson.decode(sessionValue)
local now = tonumber(ARGV[1])
local ttl = math.floor((tonumber(session.expiresAt) - now) / 1000)
if ttl <= 0 then return cjson.encode({ status = 'expired' }) end
if tonumber(session.requestCount) >= tonumber(ARGV[7]) then return cjson.encode({ status = 'request_limit' }) end
if tonumber(session.totalBodyBytes) + tonumber(ARGV[8]) > tonumber(ARGV[9]) then return cjson.encode({ status = 'storage_limit' }) end
local rate = redis.call('INCR', KEYS[5])
if rate == 1 then redis.call('EXPIRE', KEYS[5], tonumber(ARGV[5])) end
if rate > tonumber(ARGV[6]) then return cjson.encode({ status = 'rate_limited' }) end
redis.call('SET', KEYS[3], ARGV[3], 'EX', ttl)
redis.call('SET', KEYS[4], ARGV[4], 'EX', ttl)
redis.call('ZADD', KEYS[2], tonumber(ARGV[2]), ARGV[10])
redis.call('EXPIRE', KEYS[2], ttl)
session.requestCount = tonumber(session.requestCount) + 1
session.totalBodyBytes = tonumber(session.totalBodyBytes) + tonumber(ARGV[8])
redis.call('SET', KEYS[1], cjson.encode(session), 'EX', ttl)
return cjson.encode({ status = 'stored', response = session.response })
`;

const LIST_REQUESTS_SCRIPT = `
local ids = redis.call('ZREVRANGE', KEYS[1], 0, tonumber(ARGV[1]) - 1)
local output = {}
for _, id in ipairs(ids) do
  local value = redis.call('GET', ARGV[2] .. id)
  if value then
    local ok, decoded = pcall(cjson.decode, value)
    if ok then table.insert(output, decoded) end
  end
end
return cjson.encode(output)
`;

const CLEAR_REQUESTS_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return 'expired' end
local session = cjson.decode(raw)
local ids = redis.call('ZRANGE', KEYS[2], 0, -1)
for _, id in ipairs(ids) do
  redis.call('DEL', ARGV[1] .. id, ARGV[2] .. id)
end
redis.call('DEL', KEYS[2])
local ttl = math.floor((tonumber(session.expiresAt) - tonumber(ARGV[3])) / 1000)
if ttl <= 0 then redis.call('DEL', KEYS[1]); return 'expired' end
session.requestCount = 0
session.totalBodyBytes = 0
redis.call('SET', KEYS[1], cjson.encode(session), 'EX', ttl)
return 'ok'
`;

const DELETE_SESSION_SCRIPT = `
local ids = redis.call('ZRANGE', KEYS[2], 0, -1)
for _, id in ipairs(ids) do
  redis.call('DEL', ARGV[1] .. id, ARGV[2] .. id)
end
redis.call('DEL', KEYS[1], KEYS[2], KEYS[3])
return 'ok'
`;

export const checkWebhookCreateRateLimit = async (addressHash: string): Promise<boolean> =>
  Number(await getRedis().eval(CREATE_RATE_SCRIPT, [`webhook:create-rate:${addressHash}`], [600, 4])) === 1;

export const createWebhookSession = async (session: WebhookSession): Promise<void> => {
  const ttl = Math.max(1, Math.ceil((session.expiresAt - Date.now()) / 1000));
  const created = await getRedis().set(webhookSessionKey(session.id), JSON.stringify(session), { ex: ttl, nx: true });
  if (!created) throw new Error('Could not create webhook session.');
};

export const getWebhookSession = async (id: string): Promise<WebhookSession | null> => {
  const value = await getRedis().get<WebhookSession | string>(webhookSessionKey(id));
  if (!value) return null;
  return (typeof value === 'string' ? JSON.parse(value) : value) as WebhookSession;
};

export const updateWebhookSession = async (session: WebhookSession): Promise<boolean> => {
  const ttl = Math.floor((session.expiresAt - Date.now()) / 1000);
  if (ttl <= 0) return false;
  const result = await getRedis().eval(
    `local current = redis.call('GET', KEYS[1]); if not current then return 0 end; local value = cjson.decode(current); if value.controlHash ~= ARGV[1] then return 0 end; value.maskSensitiveHeaders = ARGV[2] == 'true'; value.response = cjson.decode(ARGV[3]); redis.call('SET', KEYS[1], cjson.encode(value), 'EX', tonumber(ARGV[4])); return 1`,
    [webhookSessionKey(session.id)],
    [session.controlHash, String(session.maskSensitiveHeaders), JSON.stringify(session.response), ttl],
  );
  return Number(result) === 1;
};

export type SaveCaptureResult = {
  status: 'stored' | 'expired' | 'request_limit' | 'storage_limit' | 'rate_limited';
  response?: WebhookSession['response'];
};

export const saveWebhookCapture = async ({
  sessionId,
  now,
  requestId,
  record,
  summary,
}: {
  sessionId: string;
  now: number;
  requestId: string;
  record: WebhookRequestRecord;
  summary: WebhookRequestSummary;
}): Promise<SaveCaptureResult> => {
  const result = await getRedis().eval(
    SAVE_CAPTURE_SCRIPT,
    [webhookSessionKey(sessionId), requestIndexKey(sessionId), requestKey(sessionId, requestId), summaryKey(sessionId, requestId), captureRateKey(sessionId)],
    [now, Date.parse(summary.receivedAt), JSON.stringify(record), JSON.stringify(summary), 60, WEBHOOK_CAPTURE_RATE_LIMIT, WEBHOOK_MAX_REQUESTS, record.bodyBytes, WEBHOOK_MAX_STORAGE_BYTES, requestId],
  );
  return parseScriptJson<SaveCaptureResult>(result);
};

export const listWebhookRequests = async (id: string): Promise<WebhookRequestSummary[]> => {
  const raw = await getRedis().eval(
    LIST_REQUESTS_SCRIPT,
    [requestIndexKey(id)],
    [50, summaryKey(id, '')],
  );
  return parseScriptJson<WebhookRequestSummary[]>(raw);
};

export const getWebhookRequest = async (id: string, requestId: string): Promise<WebhookRequestRecord | null> => {
  const value = await getRedis().get<WebhookRequestRecord | string>(requestKey(id, requestId));
  if (!value) return null;
  return (typeof value === 'string' ? JSON.parse(value) : value) as WebhookRequestRecord;
};

export const clearWebhookRequests = async (id: string): Promise<boolean> =>
  String(await getRedis().eval(CLEAR_REQUESTS_SCRIPT, [webhookSessionKey(id), requestIndexKey(id)], [summaryKey(id, ''), requestKey(id, ''), Date.now()])) === 'ok';

export const deleteWebhookSession = async (id: string): Promise<void> => {
  await getRedis().eval(
    DELETE_SESSION_SCRIPT,
    [webhookSessionKey(id), requestIndexKey(id), captureRateKey(id)],
    [summaryKey(id, ''), requestKey(id, '')],
  );
};
