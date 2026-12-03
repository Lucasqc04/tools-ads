const FACEIT_HOSTS = new Set(['faceit.com', 'www.faceit.com']);
const HLTV_HOSTS = new Set(['hltv.org', 'www.hltv.org']);

const parseHttpsUrl = (value: string): URL | undefined => {
  const raw = value.trim();
  const rawPath = raw.match(/^https:\/\/[^/?#]+([^?#]*)/i)?.[1] ?? '';
  if (raw.includes('\\') || /(?:^|\/)(?:\.|%2e){1,2}(?:\/|$)/i.test(rawPath)) return undefined;
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' && !url.username && !url.password ? url : undefined;
  } catch {
    return undefined;
  }
};

export const getFaceitMatchIdFromUrl = (value: string): string | undefined => {
  const url = parseHttpsUrl(value);
  if (!url || !FACEIT_HOSTS.has(url.hostname.toLowerCase())) return undefined;
  const match = url.pathname.match(/^\/(?:[a-z]{2}\/)?(?:cs2|csgo)\/room\/([a-z0-9_-]{6,100})\/?$/i);
  return match?.[1];
};

export const getSafeHltvMatchUrl = (value: string): string | undefined => {
  const url = parseHttpsUrl(value);
  if (!url || !HLTV_HOSTS.has(url.hostname.toLowerCase()) || !/^\/matches\/\d+(?:\/|$)/i.test(url.pathname)) return undefined;
  return url.toString();
};

export const getSafeFaceitUrl = (value: string | undefined): string | undefined => {
  if (!value) return undefined;
  const url = parseHttpsUrl(value);
  return url && FACEIT_HOSTS.has(url.hostname.toLowerCase()) ? url.toString() : undefined;
};
