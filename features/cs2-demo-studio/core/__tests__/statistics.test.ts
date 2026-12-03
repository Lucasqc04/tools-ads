import { describe, expect, it } from 'vitest';
import { getCs2PlayerMatchStats } from '../statistics';
import type { Cs2DemoRecord } from '../types';

const record: Cs2DemoRecord = {
  id: 'match', schemaVersion: 1, parserId: 'cs2parser', parserVersion: '3.0.0', importedAt: '', fileName: 'match.dem', fileSizeBytes: 1,
  mapName: 'de_mirage', parseStatus: 'complete', durationTicks: 1000, rounds: [
    { id: 'r1', number: 1, startTick: 0, endTick: 500 },
    { id: 'r2', number: 2, startTick: 501, endTick: 1000 },
  ], teams: [], samplesCount: 0, samplesTruncated: false, eventsTruncated: false,
  players: [
    { id: 'slot:1', slot: 1, name: 'A', teamNumber: 2, isBot: false, kills: 3, deaths: 1, assists: 1, damage: 240, headshotKills: 2, utilityDamage: 25, enemiesFlashed: 2 },
    { id: 'slot:2', slot: 2, name: 'B', teamNumber: 3, isBot: false, kills: 0, deaths: 2, assists: 0, damage: 35, headshotKills: 0, utilityDamage: 0, enemiesFlashed: 0 },
  ],
  events: [
    { id: 'late', tick: 70, roundNumber: 1, type: 'player_death', actorId: 'slot:1' },
    { id: 'opening', tick: 20, roundNumber: 1, type: 'player_death', actorId: 'slot:2' },
    { id: 'opening-2', tick: 640, roundNumber: 2, type: 'player_death', actorId: 'slot:1' },
  ],
};

describe('derived match statistics', () => {
  it('calculates per-round metrics and the first kill in each round from recorded data', () => {
    const stats = getCs2PlayerMatchStats(record);
    expect(stats.get('slot:1')).toMatchObject({ killsPerRound: 1.5, killDeathRatio: 3, averageDamagePerRound: 120, openingKills: 1 });
    expect(stats.get('slot:1')?.headshotPercentage).toBeCloseTo(200 / 3);
    expect(stats.get('slot:2')?.openingKills).toBe(1);
  });

  it('keeps metrics unavailable when denominators are absent', () => {
    const empty = { ...record, rounds: [], events: [], players: [{ ...record.players[0]!, kills: 0, deaths: 0, damage: 0, headshotKills: 0 }] };
    expect(getCs2PlayerMatchStats(empty).get('slot:1')).toEqual({
      killsPerRound: null, killDeathRatio: null, averageDamagePerRound: null, headshotPercentage: null, openingKills: 0,
    });
  });
});
