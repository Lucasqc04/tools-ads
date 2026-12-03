import { getSafeFaceitUrl } from './source-links';
import type { DemoExplorerCollection, DemoExplorerMatch } from '../providers/types';

const MAX_IMPORT_BYTES = 1_000_000;
const MAX_COLLECTIONS = 100;
const MAX_MATCHES_PER_COLLECTION = 100;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value && typeof value === 'object' && !Array.isArray(value));

const cleanText = (value: unknown, maxLength: number): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const text = value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, maxLength);
  return text || undefined;
};

const cleanDate = (value: unknown, fallback: string): string => {
  const date = cleanText(value, 40);
  return date && Number.isFinite(Date.parse(date)) ? date : fallback;
};

const normalizeMatch = (value: unknown): DemoExplorerMatch | undefined => {
  if (!isRecord(value) || value.provider !== 'faceit') return undefined;
  const id = cleanText(value.id, 100);
  if (!id || !/^[a-zA-Z0-9_-]{6,100}$/.test(id)) return undefined;
  const sourceUrl = getSafeFaceitUrl(cleanText(value.sourceUrl, 500))
    ?? `https://www.faceit.com/en/cs2/room/${encodeURIComponent(id)}`;
  const teams = Array.isArray(value.teams)
    ? value.teams.slice(0, 2).map((team) => cleanText(team, 80)).filter((team): team is string => Boolean(team))
    : [];
  const playedAt = typeof value.playedAt === 'number' && Number.isFinite(value.playedAt) && value.playedAt > 0
    ? Math.floor(value.playedAt)
    : undefined;
  const bestOf = typeof value.bestOf === 'number' && Number.isInteger(value.bestOf) && [1, 3, 5].includes(value.bestOf)
    ? value.bestOf
    : undefined;
  const demoCount = typeof value.demoCount === 'number' && Number.isInteger(value.demoCount) && value.demoCount >= 0 && value.demoCount <= 20
    ? value.demoCount
    : undefined;

  return {
    id,
    provider: 'faceit',
    teams,
    sourceUrl,
    ...(cleanText(value.event, 120) ? { event: cleanText(value.event, 120) } : {}),
    ...(cleanText(value.score, 40) ? { score: cleanText(value.score, 40) } : {}),
    ...(cleanText(value.region, 40) ? { region: cleanText(value.region, 40) } : {}),
    ...(cleanText(value.mode, 60) ? { mode: cleanText(value.mode, 60) } : {}),
    ...(playedAt ? { playedAt } : {}),
    ...(bestOf ? { bestOf } : {}),
    ...(demoCount !== undefined ? { demoCount } : {}),
  };
};

/** Validate and sanitize a local collection export before it enters IndexedDB. */
export const parseDemoExplorerCollections = (text: string): DemoExplorerCollection[] => {
  if (new TextEncoder().encode(text).byteLength > MAX_IMPORT_BYTES) throw new Error('too_large');
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('invalid_json');
  }
  if (!isRecord(parsed) || parsed.schemaVersion !== 1 || !Array.isArray(parsed.collections)
    || parsed.collections.length > MAX_COLLECTIONS) throw new Error('invalid_export');

  const now = new Date().toISOString();
  const ids = new Set<string>();
  return parsed.collections.map((candidate) => {
    if (!isRecord(candidate)) throw new Error('invalid_export');
    const id = cleanText(candidate.id, 80);
    const name = cleanText(candidate.name, 60);
    if (!id || !/^[a-zA-Z0-9_-]{8,80}$/.test(id) || !name || !Array.isArray(candidate.matches)
      || candidate.matches.length > MAX_MATCHES_PER_COLLECTION || ids.has(id)) throw new Error('invalid_export');
    ids.add(id);
    const matches = candidate.matches.map(normalizeMatch);
    if (matches.some((match) => !match)) throw new Error('invalid_export');
    const uniqueMatches = [...new Map(matches.map((match) => [match!.id, match!])).values()];
    return {
      id,
      name,
      createdAt: cleanDate(candidate.createdAt, now),
      updatedAt: cleanDate(candidate.updatedAt, now),
      matches: uniqueMatches,
    };
  });
};

export const DEMO_EXPLORER_COLLECTION_LIMITS = {
  importBytes: MAX_IMPORT_BYTES,
  collections: MAX_COLLECTIONS,
  matchesPerCollection: MAX_MATCHES_PER_COLLECTION,
} as const;
