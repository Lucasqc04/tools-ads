# CS2 Demo Studio map data

## Bundled drawings and calibration

The radar ships eight dark/light SVG drawings by setpos.gg: Mirage, Dust II, Anubis, Inferno, Ancient, Nuke, Cache, and Cobblestone. The upstream commit is pinned at `ec0913a39b307b808f425b855e8bcbb0d3e0547c`. The drawings are CC BY 4.0, and the `setpos.gg` attribution is shown under supported radars. Their upstream README describes them as simplified vector artwork that can lag behind game-map updates; they are not Valve's in-game radar textures.

Calibration values are checked against the map overview table for CS2 build `26879581` (Steam date 2026-11-23). The transform is:

```text
radarX = (worldX - posX) / scale
radarY = (posY - worldY) / scale
```

The bundled drawings use a `1024 × 1024` viewBox. The expected transforms are kept in `features/cs2-demo-studio/core/maps.ts` and covered by `maps.test.ts`. Common demo map aliases such as `de_dust2_v2`, `de_inferno_s2`, and `de_cbble` map to their corresponding drawing.

The replay can show current player positions, recent trails, grenade detonation points, density, and dashed trajectories from other rounds in the same match. Round overlays are downsampled and split at dead or hidden-floor samples so the lines do not imply a path across a hidden Nuke floor. Pen and arrow annotations are persisted in world coordinates for their round and move with zoom and pan. Pan, zoom, and center/reset act on the drawing and its plotted positions together. This is a 2D position view; it does not identify callouts, reconstruct a full 3D world, or render gameplay footage. PNG and WebM exports capture the displayed radar locally.

This validates the constants against published overview metadata, not against a recent authorized demo. There is no authorized demo fixture in this workspace, so sample placement still needs visual validation on real data before making an accuracy claim. On unsupported maps, the UI clearly stays on an X/Y coordinate plane and does not substitute a different map.

## Multi-level maps

The bundled Nuke artwork covers the upper floor only. Nuke's lower-floor positions are hidden using the overview's `-495` Z boundary; they are not overlaid on the upper floor. A lower-floor drawing and a manual/automatic layer switch are still needed for full Nuke support. Train and Vertigo also have multiple floors and overview calibrations, but no artwork with a redistribution license is bundled for them. Overpass likewise has no bundled drawing.

Do not add Valve radar textures or community mirrors of those textures as bundled assets. If the art source changes, check redistribution rights, pin the exact source commit, preserve required attribution/license files, and validate both transform and floor metadata against authorized demo samples.

## Updating the dataset

1. Review the upstream license and map artwork notes.
2. Pin a full commit SHA; do not download from `main` at build or runtime.
3. Compare each calibration against the current CS2 overview definitions and record the build/date.
4. Add exact aliases and boundary tests.
5. Validate player/event placement, multi-floor handling, and mobile screenshots with an authorized demo before claiming the map is verified.
