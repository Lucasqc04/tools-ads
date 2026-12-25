import { describe, expect, it } from 'vitest';
import KSUID from 'ksuid';
import { createKsuid } from '@/lib/id-generator';

describe('createKsuid', () => {
  it('matches the reference package for the same time and payload', () => {
    const now = Date.UTC(2026, 11, 25, 3, 4, 5);
    const payload = Uint8Array.from({ length: 16 }, (_, index) => (index * 37 + 11) % 256);

    expect(createKsuid(now, payload)).toBe(KSUID.fromParts(now, Buffer.from(payload)).string);
    expect(createKsuid(now, new Uint8Array(16))).toBe(KSUID.fromParts(now, Buffer.alloc(16)).string);
  });

  it('creates 27 characters that sort by time', () => {
    const older = createKsuid(Date.UTC(2020, 0, 1));
    const newer = createKsuid(Date.UTC(2026, 0, 1));

    expect(older).toMatch(/^[0-9A-Za-z]{27}$/);
    expect(older < newer).toBe(true);
  });
});
