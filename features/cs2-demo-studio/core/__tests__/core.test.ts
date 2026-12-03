import { describe, expect, it } from 'vitest';
import { getRoundAnchorTick, getRoundDurationMs, getRoundTickAtElapsed, interpolatePosition } from '../playback';
import { findTrackPosition } from '../samples';
import { getCs2DemoSourceKind, isRawCs2Demo, MAX_CS2_DEMO_BYTES, validateDemoFile, validateDemoSourceFile } from '../validation';
import { buildWorkspaceFile, parseWorkspaceFile } from '../workspace';
import { getCs2DemoStudioAliasContent } from '@/data/content/cs2-demo-studio-aliases';
import type { Cs2DemoRecord, Cs2StudioEvent, Cs2StudioNote, Cs2StudioRound } from '../types';

const record: Cs2DemoRecord = {
  id: 'a'.repeat(64),
  schemaVersion: 1,
  parserId: 'cs2parser',
  parserVersion: '3.0.0',
  importedAt: '2026-12-01T12:00:00.000Z',
  fileName: 'match.dem',
  fileSizeBytes: 2048,
  mapName: 'de_mirage',
  parseStatus: 'complete',
  tickRate: 64,
  durationSeconds: 60,
  durationTicks: 3840,
  teams: [],
  players: [],
  rounds: [],
  events: [],
  samplesCount: 0,
  samplesTruncated: false,
  eventsTruncated: false,
};

const round: Cs2StudioRound = {
  id: 'round-1',
  number: 1,
  startTick: 100,
  liveStartTick: 120,
  endTick: 760,
};

const position = (tick: number, x: number, yaw: number, alive = true) => ({
  tick,
  x,
  y: 0,
  z: 0,
  yaw,
  health: 100,
  armor: 0,
  alive,
  teamNumber: 3,
});

describe('CS2 demo validation', () => {
  it('accepts only bounded raw .dem inputs with the Source 2 stamp', () => {
    const magic = new Uint8Array([0x50, 0x42, 0x44, 0x45, 0x4d, 0x53, 0x32, 0x00]);
    expect(isRawCs2Demo(magic)).toBe(true);
    expect(isRawCs2Demo(new Uint8Array([0x50, 0x42, 0x44]))).toBe(false);
    expect(validateDemoFile({ name: 'match.dem', size: 16 })).toBeNull();
    expect(validateDemoFile({ name: 'match.zip', size: 16 })).toBe('unsupported_format');
    expect(validateDemoFile({ name: 'match.dem', size: MAX_CS2_DEMO_BYTES + 1 })).toBe('file_too_large');
    expect(validateDemoFile({ name: 'match.dem', size: 15 })).toBe('invalid_file');
    expect(getCs2DemoSourceKind('match.dem.gz')).toBe('gzip');
    expect(getCs2DemoSourceKind('match.GZ')).toBe('gzip');
    expect(getCs2DemoSourceKind('match.ZIP')).toBe('zip');
    expect(getCs2DemoSourceKind('match.dem.bz2')).toBeNull();
    expect(validateDemoSourceFile({ name: 'match.zip', size: 16 })).toBeNull();
    expect(validateDemoSourceFile({ name: 'match.dem.gz', size: MAX_CS2_DEMO_BYTES + 1 })).toBe('file_too_large');
    expect(validateDemoSourceFile({ name: 'match.dem.bz2', size: 16 })).toBe('unsupported_format');
  });
});

describe('CS2 round playback', () => {
  it('falls back to the live-start anchor and clamps playback within the round', () => {
    const anchor = getRoundAnchorTick(round, [], 'first_kill');
    expect(anchor).toEqual({ tick: 120, usedFallback: true });
    expect(getRoundTickAtElapsed(round, [], 'live_start', 5000, 64)).toBe(440);
    expect(getRoundTickAtElapsed(round, [], 'live_start', 60_000, 64)).toBe(760);
    expect(getRoundDurationMs(round, record)).toBe(10_000);
  });

  it('uses a round event as a synchronization anchor when available', () => {
    const events: Cs2StudioEvent[] = [{ id: 'kill', tick: 320, roundNumber: 1, type: 'player_death' }];
    expect(getRoundAnchorTick(round, events, 'first_kill')).toEqual({ tick: 320, usedFallback: false });
    expect(getRoundTickAtElapsed(round, events, 'first_kill', 1000, 64)).toBe(384);
  });

  it('interpolates movement and the shortest yaw path, but avoids blending through a death', () => {
    const interpolated = interpolatePosition(position(100, 0, 359), position(110, 10, 1), 105);
    expect(interpolated.x).toBe(5);
    expect(interpolated.yaw).toBeCloseTo(0);
    expect(interpolatePosition(position(100, 0, 0, false), position(110, 10, 90), 105).tick).toBe(100);
  });

  it('finds exact samples and interpolates between adjacent samples', () => {
    const samples = [position(100, 0, 0), position(110, 10, 90)];
    expect(findTrackPosition(samples, 100)?.x).toBe(0);
    expect(findTrackPosition(samples, 105)?.x).toBe(5);
    expect(findTrackPosition(samples, 99)).toBeNull();
  });
});

describe('CS2 workspace files', () => {
  it('round-trips local panel references and notes without demo data', () => {
    const note: Cs2StudioNote = {
      id: 'local-id',
      matchId: record.id,
      roundNumber: 1,
      tick: 320,
      title: 'Trade spacing',
      body: 'Wait for the teammate before re-peeking.',
      category: 'trade',
      createdAt: '2026-12-01T12:00:00.000Z',
    };
    const workspace = buildWorkspaceFile('first_kill', [{ matchId: record.id, roundNumber: 1 }, null, null, null], [note]);
    const parsed = parseWorkspaceFile(JSON.stringify(workspace));
    expect(parsed.syncMode).toBe('first_kill');
    expect(parsed.panels[0]).toEqual({ matchId: record.id, roundNumber: 1 });
    expect(parsed.notes[0]).toMatchObject({ matchId: record.id, title: note.title, body: note.body });
    expect('id' in parsed.notes[0]!).toBe(false);
  });

  it('rejects invalid schema, oversized text, and non-workspace files', () => {
    expect(() => parseWorkspaceFile('<html>')).toThrow('workspace_invalid');
    expect(() => parseWorkspaceFile(JSON.stringify({ format: 'tools-cs2-demo-studio', version: 99 }))).toThrow('workspace_invalid');
    expect(() => parseWorkspaceFile('x'.repeat(2_000_001))).toThrow('workspace_too_large');
  });
});

describe('CS2 demo intent landing pages', () => {
  it('builds localized copy around the same functional studio route', () => {
    const review = getCs2DemoStudioAliasContent('review-cs2-demo', 'en', 'review cs2 demo');
    expect(review?.seoTitle).toContain('review cs2 demo');
    expect(review?.contentBlocks[0]?.title).toContain('focused review');
    expect(review?.faq.length).toBeGreaterThanOrEqual(3);
    expect(getCs2DemoStudioAliasContent('review-cs2-demo', 'es', 'revisar demo cs2')).toBeUndefined();
  });
});
