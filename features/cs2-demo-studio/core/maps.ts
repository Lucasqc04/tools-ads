export const CS2_MAP_ASSET_SOURCE_COMMIT = 'ec0913a39b307b808f425b855e8bcbb0d3e0547c';
export const CS2_MAP_CALIBRATION_BUILD = '26879581';

export interface Cs2RadarMap {
  id: string;
  name: string;
  posX: number;
  posY: number;
  scale: number;
  radarSize: 1024;
  darkAsset: string;
  lightAsset: string;
  /** This artwork only covers the upper floor. Positions below this Z are hidden. */
  upperFloorMinZ?: number;
}

const radarMaps = {
  mirage: {
    id: 'mirage', name: 'Mirage', posX: -3230, posY: 1713, scale: 5, radarSize: 1024,
    darkAsset: '/maps/cs2/mirage-dark.svg', lightAsset: '/maps/cs2/mirage-light.svg',
  },
  dust2: {
    id: 'dust2', name: 'Dust II', posX: -2476, posY: 3239, scale: 4.4, radarSize: 1024,
    darkAsset: '/maps/cs2/dust2-dark.svg', lightAsset: '/maps/cs2/dust2-light.svg',
  },
  anubis: {
    id: 'anubis', name: 'Anubis', posX: -2796, posY: 3328, scale: 5.22, radarSize: 1024,
    darkAsset: '/maps/cs2/anubis-dark.svg', lightAsset: '/maps/cs2/anubis-light.svg',
  },
  inferno: {
    id: 'inferno', name: 'Inferno', posX: -2087, posY: 3870, scale: 4.9, radarSize: 1024,
    darkAsset: '/maps/cs2/inferno-dark.svg', lightAsset: '/maps/cs2/inferno-light.svg',
  },
  ancient: {
    id: 'ancient', name: 'Ancient', posX: -2953, posY: 2164, scale: 5, radarSize: 1024,
    darkAsset: '/maps/cs2/ancient-dark.svg', lightAsset: '/maps/cs2/ancient-light.svg',
  },
  nuke: {
    id: 'nuke', name: 'Nuke (upper floor)', posX: -3453, posY: 2887, scale: 7, radarSize: 1024,
    darkAsset: '/maps/cs2/nuke-dark.svg', lightAsset: '/maps/cs2/nuke-light.svg', upperFloorMinZ: -495,
  },
  cache: {
    id: 'cache', name: 'Cache', posX: -2000, posY: 3250, scale: 5.5, radarSize: 1024,
    darkAsset: '/maps/cs2/cache-dark.svg', lightAsset: '/maps/cs2/cache-light.svg',
  },
  cobblestone: {
    id: 'cobblestone', name: 'Cobblestone', posX: -3615, posY: 2712, scale: 4.724792, radarSize: 1024,
    darkAsset: '/maps/cs2/cobblestone-dark.svg', lightAsset: '/maps/cs2/cobblestone-light.svg',
  },
} satisfies Record<string, Cs2RadarMap>;

const aliases: Record<string, keyof typeof radarMaps> = {
  ancient: 'ancient', 'de_ancient': 'ancient', 'de_ancient_night': 'ancient', 'de_ancient_v1': 'ancient', 'de_ancient_v2': 'ancient',
  anubis: 'anubis', 'de_anubis': 'anubis',
  cache: 'cache', 'de_cache': 'cache',
  cobble: 'cobblestone', 'cbble': 'cobblestone', 'cobblestone': 'cobblestone', 'de_cbble': 'cobblestone', 'de_cobblestone': 'cobblestone',
  dust2: 'dust2', 'dust_2': 'dust2', 'de_dust2': 'dust2', 'de_dust2_v2': 'dust2',
  inferno: 'inferno', 'de_inferno': 'inferno', 'de_inferno_s2': 'inferno',
  mirage: 'mirage', 'de_mirage': 'mirage',
  nuke: 'nuke', 'de_nuke': 'nuke',
};

export const getCs2RadarMap = (mapName: string): Cs2RadarMap | undefined => {
  const key = mapName.trim().toLowerCase().replace(/\.bsp$/, '');
  const normalized = key.replace(/_(?:night|v\d+|s2)$/, '');
  const mapId = aliases[key] ?? aliases[normalized];
  return mapId ? radarMaps[mapId] : undefined;
};

export const worldToRadarPixels = (map: Cs2RadarMap, x: number, y: number): [number, number] => [
  ((x - map.posX) / map.scale) * (map.radarSize / 1024),
  ((map.posY - y) / map.scale) * (map.radarSize / 1024),
];

export const radarPixelsToWorld = (map: Cs2RadarMap, radarX: number, radarY: number): [number, number] => [
  map.posX + (radarX * 1024 / map.radarSize) * map.scale,
  map.posY - (radarY * 1024 / map.radarSize) * map.scale,
];

export const isPositionOnRadarFloor = (map: Cs2RadarMap, z: number): boolean =>
  map.upperFloorMinZ === undefined || !Number.isFinite(z) || z >= map.upperFloorMinZ;

export const getCs2RadarMaps = (): Cs2RadarMap[] => Object.values(radarMaps);
