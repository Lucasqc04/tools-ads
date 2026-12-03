# CS2 Demo Studio architecture

## Processing and storage

- `cs2parser@3.0.0` runs in a dedicated browser Web Worker through its `cs2parser/browser` export. Parser progress and the completed result are sent back to the client; the demo itself is not sent to an API.
- Import accepts raw `.dem`, `.dem.gz`, `.gz`, and `.zip` files. Every extracted entry must begin with the Source 2 `PBDEMS2\0` stamp. Raw demos and archive inputs are capped at 512 MiB; ZIP extraction accepts at most 10 `.dem` members and 512 MiB total expanded data, checks declared sizes before extraction, and enforces the same cap while streaming output. ZIPs with more than 10,000 entries, a central directory larger than 16 MiB, encrypted demo members, or invalid overlapping/signature data are rejected. BZIP2 and Zstandard remain unsupported until a reviewed browser decompressor and fixtures are available.
- The import queue processes one file at a time. Parsed events are capped at 30,000 and sampled positions at 1,000,000 rows per match. The UI reports when those limits truncate data.
- IndexedDB stores match metadata/events, position buffers, and training notes in separate stores. The active match's position buffer loads only when its replay or compare panel is opened. Removing the match cache preserves notes.
- A local SHA-256 identity uses the file size and the first and last 256 KiB. It avoids reading large demos into one extra memory buffer, but is a sampled fingerprint, not a cryptographic proof that every byte matches. Do not use it for security or file-integrity verification.
- Workspace exports are JSON with the `.cs2studio` extension. They contain panel references and notes, not demo files or player positions. Import validates the schema and size before saving.

## Map and playback limits

The replay view draws 2D map artwork and calibrates X/Y positions for Mirage, Dust II, Anubis, Inferno, Ancient, Nuke, Cache, and Cobblestone. It can show recent trails, grenade detonation points, density, and downsampled trajectories from other rounds in the same match. The simplified drawings are CC BY 4.0 assets from setpos.gg, pinned to one commit, with visible attribution; no Valve radar textures are bundled. Calibration constants match the published overview table for CS2 build 26879581. Nuke's artwork covers the upper floor only, so lower-floor positions are hidden. Unsupported maps remain on a clearly labeled X/Y coordinate plane. Map callouts are not identified. No recent authorized demo fixture is present, so placement has not been visually verified against a real demo. See [cs2-demo-studio-maps.md](./cs2-demo-studio-maps.md).

Playback advances through sampled player positions by tick and uses round events as synchronization anchors. It is not a full gameplay replay and does not reconstruct every server tick. Round totals are read from the parser's final player state; derived metrics are limited to the calculations listed below.

The replay can save pen and arrow strokes in world coordinates for a round; those strokes persist locally and follow map zoom and pan. A separate strategy board stores five planned player markers, roles, routes, and notes for supported maps. The board is a planning aid, not a physics or outcome simulator. Training playlists store local match/round/tick references, per-clip comments, and durations; they can play in order and export as a small JSON reference file.

The scoreboard derives K/D, ADR (damage divided by parsed round count), headshot percentage, kills per round, and opening kills from parser totals and kill events. KAST is omitted because the stored event model does not contain per-round trade and assist attribution. The replay canvas exports a PNG image or a browser-recorded WebM locally; WebM records the displayed 2D radar from the current point to the round end. MP4, GIF, and full-gameplay video export are not available.

## Updating the parser

The parser version is exact-pinned in `package.json` and `package-lock.json`. Review its release notes, browser API, supported current CS2 build, license, and a representative authorized demo before updating. To pin a reviewed stable version, run:

```sh
npm run cs2:parser:update -- 3.1.0
```

The script accepts only an explicit semantic version and uses `npm install --save-exact`; it does not follow a floating tag. After an update, run typecheck, focused parser tests, and the full build.

## Validation still needed

- This workspace has no authorized `.dem` fixture, so the parser's reported support for recent CS2 builds and the extraction output have not been benchmarked here.
- Before claiming radar accuracy, add a recent authorized demo fixture and check placement for each supported map and game build. Full lower-floor artwork for Nuke, Train, and Vertigo remains unavailable under a reviewed redistribution license.
- Keep event and sample caps in sync with measured browser memory/time. Do not raise them based on synthetic file sizes alone.
