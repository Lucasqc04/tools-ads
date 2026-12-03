import { createHash } from 'node:crypto';

/** The shared cache key does not retain search text or other route identifiers. */
export const createDemoExplorerCacheKey = (method: string, requestPath: string, normalizedInput?: string): string => {
  const material = `${method.toUpperCase()}:${requestPath}:${normalizedInput ?? ''}`;
  const digest = createHash('sha256').update(material).digest('hex');
  return `cs2:demo-explorer:response:${digest}`;
};
