import { describe, expect, it } from 'vitest';
import { getFaceitMatchIdFromUrl, getSafeFaceitUrl, getSafeHltvMatchUrl } from '../source-links';

describe('Demo Explorer source links', () => {
  it('extracts a match id only from an HTTPS FACEIT CS2 room URL', () => {
    expect(getFaceitMatchIdFromUrl('https://www.faceit.com/en/cs2/room/abc12345-6789')).toBe('abc12345-6789');
    expect(getFaceitMatchIdFromUrl('https://faceit.com/en/csgo/room/abc12345-6789')).toBe('abc12345-6789');
    expect(getFaceitMatchIdFromUrl('http://www.faceit.com/en/cs2/room/abc12345-6789')).toBeUndefined();
    expect(getFaceitMatchIdFromUrl('https://faceit.com.evil.example/en/cs2/room/abc12345-6789')).toBeUndefined();
    expect(getFaceitMatchIdFromUrl('https://faceit.com/en/cs2/room/abc12345-6789/../settings')).toBeUndefined();
  });

  it('only returns safe official links from FACEIT and HLTV', () => {
    expect(getSafeFaceitUrl('https://www.faceit.com/en/cs2/room/abc12345')).toContain('faceit.com');
    expect(getSafeFaceitUrl('javascript:alert(1)')).toBeUndefined();
    expect(getSafeFaceitUrl('https://faceit.com.evil.example/en')).toBeUndefined();
    expect(getSafeFaceitUrl('https://user@faceit.com/en')).toBeUndefined();

    expect(getSafeHltvMatchUrl('https://www.hltv.org/matches/123456/team-a-vs-team-b')).toContain('hltv.org');
    expect(getSafeHltvMatchUrl('https://hltv.org/players/123/player')).toBeUndefined();
    expect(getSafeHltvMatchUrl('https://hltv.org.evil.example/matches/123456/test')).toBeUndefined();
    expect(getSafeHltvMatchUrl('http://hltv.org/matches/123456/test')).toBeUndefined();
  });
});
