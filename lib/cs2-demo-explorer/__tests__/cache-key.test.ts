import { describe, expect, it } from 'vitest';
import { createDemoExplorerCacheKey } from '../cache-key';

describe('Demo Explorer response cache keys', () => {
  it('deduplicates equivalent normalized searches without storing query text', () => {
    const first = createDemoExplorerCacheKey('POST', '/api/cs2/demo-explorer/search', 'search:player:furia');
    const same = createDemoExplorerCacheKey('POST', '/api/cs2/demo-explorer/search', 'search:player:furia');
    const other = createDemoExplorerCacheKey('POST', '/api/cs2/demo-explorer/search', 'search:player:navi');
    expect(first).toBe(same);
    expect(other).not.toBe(first);
    expect(first).not.toContain('furia');
  });

  it('keeps the HTTP method and route in the hash scope', () => {
    const get = createDemoExplorerCacheKey('GET', '/api/cs2/demo-explorer/matches/abc12345');
    const post = createDemoExplorerCacheKey('POST', '/api/cs2/demo-explorer/matches/abc12345');
    const otherRoute = createDemoExplorerCacheKey('GET', '/api/cs2/demo-explorer/players/abc12345/matches');
    expect(new Set([get, post, otherRoute]).size).toBe(3);
  });
});
