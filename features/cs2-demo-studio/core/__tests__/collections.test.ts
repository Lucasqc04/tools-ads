import { describe, expect, it } from 'vitest';
import { parseDemoExplorerCollections } from '../collections';

const validCollection = {
  id: 'collection_123456',
  name: '  Mirage study  ',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z',
  matches: [{
    id: 'match_123456',
    provider: 'faceit',
    teams: [' FURIA ', '<script>alert(1)</script>'],
    sourceUrl: 'https://faceit.com/en/cs2/room/match_123456',
    demoCount: -1,
  }],
};

describe('Demo Explorer local collections', () => {
  it('imports only bounded and sanitized FACEIT match metadata', () => {
    const collections = parseDemoExplorerCollections(JSON.stringify({ schemaVersion: 1, collections: [validCollection] }));
    expect(collections[0].name).toBe('Mirage study');
    expect(collections[0].matches[0]).toMatchObject({
      id: 'match_123456',
      teams: ['FURIA', '<script>alert(1)</script>'],
      sourceUrl: 'https://faceit.com/en/cs2/room/match_123456',
    });
    expect(collections[0].matches[0].demoCount).toBeUndefined();
  });

  it('replaces unsafe source URLs with the official match page', () => {
    const invalidUrlCollection = {
      ...validCollection,
      matches: [{ ...validCollection.matches[0], sourceUrl: 'https://faceit.com.evil.example/match' }],
    };
    expect(parseDemoExplorerCollections(JSON.stringify({ schemaVersion: 1, collections: [invalidUrlCollection] }))[0].matches[0].sourceUrl)
      .toBe('https://www.faceit.com/en/cs2/room/match_123456');
  });

  it('rejects malformed exports and anything outside the collection limits', () => {
    expect(() => parseDemoExplorerCollections('{')).toThrow('invalid_json');
    expect(() => parseDemoExplorerCollections(JSON.stringify({ schemaVersion: 2, collections: [] }))).toThrow('invalid_export');
    expect(() => parseDemoExplorerCollections(' '.repeat(1_000_001))).toThrow('too_large');
  });
});
