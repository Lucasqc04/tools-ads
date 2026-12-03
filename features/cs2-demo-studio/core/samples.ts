import { CS2_SAMPLE_FIELDS } from './types';
import type { Cs2DemoRecord, Cs2SampleData } from './types';
import { interpolatePosition, type PlayerPositionSample } from './playback';

export interface PlayerTrack {
  playerIndex: number;
  samples: PlayerPositionSample[];
}

export const buildPlayerTracks = (record: Cs2DemoRecord, data: Cs2SampleData): PlayerTrack[] => {
  const tracks = new Map<number, PlayerPositionSample[]>();

  for (const chunk of data.chunks) {
    const values = new Float32Array(chunk);

    for (let offset = 0; offset + CS2_SAMPLE_FIELDS <= values.length; offset += CS2_SAMPLE_FIELDS) {
      const tick = values[offset] ?? 0;
      const playerIndex = values[offset + 1] ?? -1;
      if (playerIndex < 0 || playerIndex >= record.players.length) continue;

      const playerSamples = tracks.get(playerIndex) ?? [];
      playerSamples.push({
        tick,
        x: values[offset + 2] ?? 0,
        y: values[offset + 3] ?? 0,
        z: values[offset + 4] ?? 0,
        yaw: values[offset + 5] ?? 0,
        health: values[offset + 6] ?? 0,
        armor: values[offset + 7] ?? 0,
        alive: (values[offset + 8] ?? 0) > 0,
        teamNumber: values[offset + 9] ?? 0,
      });
      tracks.set(playerIndex, playerSamples);
    }
  }

  return Array.from(tracks, ([playerIndex, samples]) => ({ playerIndex, samples }));
};

export const findTrackPosition = (samples: PlayerPositionSample[], tick: number): PlayerPositionSample | null => {
  if (samples.length === 0 || tick < samples[0]!.tick || tick > samples[samples.length - 1]!.tick) return null;

  let low = 0;
  let high = samples.length - 1;
  while (low <= high) {
    const middle = (low + high) >>> 1;
    const sample = samples[middle]!;
    if (sample.tick < tick) low = middle + 1;
    else if (sample.tick > tick) high = middle - 1;
    else return sample;
  }

  const before = samples[Math.max(0, high)];
  const after = samples[Math.min(samples.length - 1, low)];
  if (!before || !after) return before ?? after ?? null;

  return interpolatePosition(before, after, tick);
};
