import type {
  Cs2DemoRecord,
  Cs2StudioEvent,
  Cs2StudioRound,
  Cs2StudioSyncMode,
} from './types';

export interface PlayerPositionSample {
  tick: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  health: number;
  armor: number;
  alive: boolean;
  teamNumber: number;
}

export interface InterpolatedPosition extends PlayerPositionSample {
  tick: number;
}

export const interpolatePosition = (
  from: PlayerPositionSample,
  to: PlayerPositionSample,
  tick: number,
): InterpolatedPosition => {
  if (to.tick <= from.tick || tick <= from.tick || !from.alive || !to.alive) return from;
  const ratio = Math.min(1, (tick - from.tick) / (to.tick - from.tick));
  const angleDelta = ((((to.yaw - from.yaw) % 360) + 540) % 360) - 180;

  return {
    tick,
    x: from.x + (to.x - from.x) * ratio,
    y: from.y + (to.y - from.y) * ratio,
    z: from.z + (to.z - from.z) * ratio,
    yaw: ((from.yaw + angleDelta * ratio) % 360 + 360) % 360,
    health: from.health + (to.health - from.health) * ratio,
    armor: from.armor + (to.armor - from.armor) * ratio,
    alive: from.alive && to.alive,
    teamNumber: from.teamNumber,
  };
};

const getEventAnchor = (round: Cs2StudioRound, events: Cs2StudioEvent[], mode: Cs2StudioSyncMode) => {
  if (mode === 'live_start') return round.liveStartTick ?? round.startTick;
  if (mode === 'independent') return round.startTick;
  const matchingType: Partial<Record<Cs2StudioSyncMode, Cs2StudioEvent['type']>> = {
    first_kill: 'player_death',
    bomb_plant: 'bomb_planted',
    first_utility: 'grenade_thrown',
  };
  const type = matchingType[mode];
  return events.find((event) => event.roundNumber === round.number && event.type === type)?.tick ?? null;
};

export const getRoundAnchorTick = (
  round: Cs2StudioRound,
  events: Cs2StudioEvent[],
  mode: Cs2StudioSyncMode,
): { tick: number; usedFallback: boolean } => {
  const anchor = getEventAnchor(round, events, mode);

  if (anchor !== null) return { tick: anchor, usedFallback: false };
  return { tick: round.liveStartTick ?? round.startTick, usedFallback: mode !== 'live_start' };
};

export const getRoundTickAtElapsed = (
  round: Cs2StudioRound,
  events: Cs2StudioEvent[],
  mode: Cs2StudioSyncMode,
  elapsedMs: number,
  tickRate: number,
): number => {
  const { tick } = getRoundAnchorTick(round, events, mode);
  const endTick = Math.max(round.endTick, round.startTick);
  return Math.max(round.startTick, Math.min(endTick, tick + (elapsedMs * tickRate) / 1000));
};

export const getRoundDurationMs = (round: Cs2StudioRound, record: Cs2DemoRecord): number => {
  if (record.tickRate && record.tickRate > 0) {
    return (Math.max(0, round.endTick - (round.liveStartTick ?? round.startTick)) / record.tickRate) * 1000;
  }

  if (record.durationSeconds && record.durationTicks > 0) {
    return (Math.max(0, round.endTick - (round.liveStartTick ?? round.startTick)) * record.durationSeconds * 1000) /
      record.durationTicks;
  }

  return 0;
};

export const getRoundEvents = (record: Cs2DemoRecord, round: Cs2StudioRound): Cs2StudioEvent[] =>
  record.events.filter((event) => event.roundNumber === round.number);
