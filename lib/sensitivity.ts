/** Degrees turned per mouse count at sensitivity 1 (the game's "yaw"). */
export const sensitivityGames = [
  { id: 'cs2', name: 'CS2 / CS:GO', yaw: 0.022, decimals: 2 },
  { id: 'valorant', name: 'Valorant', yaw: 0.07, decimals: 3 },
  { id: 'marvel-rivals', name: 'Marvel Rivals', yaw: 0.0175, decimals: 2 },
  { id: 'overwatch-2', name: 'Overwatch 2', yaw: 0.0066, decimals: 2 },
  { id: 'apex', name: 'Apex Legends', yaw: 0.022, decimals: 2 },
  { id: 'cod', name: 'Call of Duty / Warzone', yaw: 0.0066, decimals: 2 },
  { id: 'fortnite', name: 'Fortnite (%)', yaw: 0.005555, decimals: 1 },
  { id: 'r6', name: 'Rainbow Six Siege', yaw: 0.00572957795, decimals: 0 },
  { id: 'tf2', name: 'Team Fortress 2', yaw: 0.022, decimals: 2 },
] as const;

export type SensitivityGameId = (typeof sensitivityGames)[number]['id'];

export const getSensitivityGame = (id: SensitivityGameId) =>
  sensitivityGames.find((game) => game.id === id) ?? sensitivityGames[0];

export const convertSensitivity = (
  value: number,
  from: SensitivityGameId,
  to: SensitivityGameId,
  fromDpi: number,
  toDpi = fromDpi,
): number => (value * getSensitivityGame(from).yaw * fromDpi) / (getSensitivityGame(to).yaw * toDpi);

/** Mouse travel needed for a full turn. This is what actually has to match between games. */
export const getCmPer360 = (value: number, game: SensitivityGameId, dpi: number): number =>
  (360 / (value * getSensitivityGame(game).yaw * dpi)) * 2.54;

export const roundSensitivity = (value: number, game: SensitivityGameId): string =>
  value.toFixed(getSensitivityGame(game).decimals);
