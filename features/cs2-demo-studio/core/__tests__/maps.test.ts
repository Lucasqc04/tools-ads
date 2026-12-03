import { describe, expect, it } from 'vitest';
import { CS2_MAP_CALIBRATION_BUILD, getCs2RadarMap, getCs2RadarMaps, isPositionOnRadarFloor, radarPixelsToWorld, worldToRadarPixels } from '../maps';

describe('CS2 radar calibration', () => {
  it('matches the current overview transform for every bundled map drawing', () => {
    const expected = [
      ['mirage', -3230, 1713, 5],
      ['dust2', -2476, 3239, 4.4],
      ['anubis', -2796, 3328, 5.22],
      ['inferno', -2087, 3870, 4.9],
      ['ancient', -2953, 2164, 5],
      ['nuke', -3453, 2887, 7],
      ['cache', -2000, 3250, 5.5],
      ['cobblestone', -3615, 2712, 4.724792],
    ] as const;

    expect(CS2_MAP_CALIBRATION_BUILD).toBe('26879581');
    expect(getCs2RadarMaps()).toHaveLength(expected.length);
    for (const [id, posX, posY, scale] of expected) {
      const map = getCs2RadarMap(id);
      expect(map).toMatchObject({ id, posX, posY, scale });
    }
  });

  it('uses the documented world-to-radar axes and accepts common demo map names', () => {
    const mirage = getCs2RadarMap('de_mirage.bsp');
    expect(mirage).toBeDefined();
    expect(worldToRadarPixels(mirage!, 0, 0)).toEqual([646, 342.6]);
    expect(radarPixelsToWorld(mirage!, 646, 342.6)).toEqual([0, 0]);
    expect(getCs2RadarMap('de_dust2_v2')?.id).toBe('dust2');
    expect(getCs2RadarMap('de_cbble')?.id).toBe('cobblestone');
    expect(getCs2RadarMap('de_overpass')).toBeUndefined();
  });

  it('keeps Nuke lower-floor samples off the upper-floor-only drawing', () => {
    const nuke = getCs2RadarMap('de_nuke');
    expect(nuke).toBeDefined();
    expect(isPositionOnRadarFloor(nuke!, -494)).toBe(true);
    expect(isPositionOnRadarFloor(nuke!, -495)).toBe(true);
    expect(isPositionOnRadarFloor(nuke!, -496)).toBe(false);
    expect(isPositionOnRadarFloor(getCs2RadarMap('de_mirage')!, -1200)).toBe(true);
  });
});
