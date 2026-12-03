import type { Cs2DemoRecord } from './types';

export interface Cs2PlayerMatchStats {
  killsPerRound: number | null;
  killDeathRatio: number | null;
  averageDamagePerRound: number | null;
  headshotPercentage: number | null;
  openingKills: number;
}

/** Derive only metrics supported by the parsed match totals and kill events. */
export const getCs2PlayerMatchStats = (record: Cs2DemoRecord): Map<string, Cs2PlayerMatchStats> => {
  const roundCount = record.rounds.length;
  const openingKillCounts = new Map<string, number>();
  const firstKillByRound = new Map<number, { tick: number; actorId?: string }>();

  record.events.forEach((event) => {
    if (event.type !== 'player_death' || !event.actorId) return;
    const current = firstKillByRound.get(event.roundNumber);
    if (!current || event.tick < current.tick) {
      firstKillByRound.set(event.roundNumber, { tick: event.tick, actorId: event.actorId });
    }
  });

  firstKillByRound.forEach(({ actorId }) => {
    if (actorId) openingKillCounts.set(actorId, (openingKillCounts.get(actorId) ?? 0) + 1);
  });

  return new Map(record.players.map((player) => [player.id, {
    killsPerRound: roundCount > 0 ? player.kills / roundCount : null,
    killDeathRatio: player.deaths > 0 ? player.kills / player.deaths : player.kills > 0 ? Number.POSITIVE_INFINITY : null,
    averageDamagePerRound: roundCount > 0 ? player.damage / roundCount : null,
    headshotPercentage: player.kills > 0 ? (player.headshotKills / player.kills) * 100 : null,
    openingKills: openingKillCounts.get(player.id) ?? 0,
  }]));
};
