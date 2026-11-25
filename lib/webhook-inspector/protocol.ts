export const WEBHOOK_RETENTION_OPTIONS = [1, 3, 6] as const;
export type WebhookRetentionHours = (typeof WEBHOOK_RETENTION_OPTIONS)[number];

export const WEBHOOK_MAX_BODY_BYTES = 64 * 1024;
export const WEBHOOK_MAX_REQUESTS = 50;
export const WEBHOOK_MAX_STORAGE_BYTES = 1024 * 1024;
export const WEBHOOK_MAX_HEADER_COUNT = 80;
export const WEBHOOK_MAX_HEADER_BYTES = 16 * 1024;
export const WEBHOOK_RESPONSE_BODY_LIMIT = 2000;
export const WEBHOOK_CAPTURE_RATE_LIMIT = 30;

export type WebhookResponseConfig = {
  status: number;
  contentType: 'application/json' | 'text/plain; charset=utf-8';
  body: string;
};

export type WebhookSession = {
  id: string;
  controlHash: string;
  createdAt: number;
  expiresAt: number;
  retentionHours: WebhookRetentionHours;
  maskSensitiveHeaders: boolean;
  response: WebhookResponseConfig;
  requestCount: number;
  totalBodyBytes: number;
};

export type WebhookRequestHeader = {
  name: string;
  value: string;
  redacted?: boolean;
};

export type WebhookQueryParam = {
  name: string;
  value: string;
  redacted?: boolean;
};

export type WebhookRequestSummary = {
  id: string;
  method: string;
  url: string;
  path: string;
  receivedAt: string;
  bodyBytes: number;
  contentType: string;
};

export type WebhookRequestRecord = WebhookRequestSummary & {
  headers: WebhookRequestHeader[];
  query: WebhookQueryParam[];
  bodyBase64: string;
};

export const isWebhookRetentionHours = (value: unknown): value is WebhookRetentionHours =>
  WEBHOOK_RETENTION_OPTIONS.some((option) => option === value);

export const isWebhookId = (value: string): boolean => /^[a-f0-9]{48}$/.test(value);

export const isSensitiveName = (name: string): boolean =>
  /authorization|(?:^|[-_])auth(?:entication)?(?:$|[-_])|cookie|token|secret|api[-_]?key|signature|credential|password|passwd|private[-_]?key/i.test(name);
