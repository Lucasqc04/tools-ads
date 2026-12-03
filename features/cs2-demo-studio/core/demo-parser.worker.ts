/// <reference lib="webworker" />

import { DemoReader, EntityMode, type DemoReader as DemoReaderInstance } from 'cs2parser/browser';
import type { Cs2DemoParserWorkerRequest, Cs2DemoParserWorkerResponse } from './types';
import { CS2_SAMPLE_FIELDS, type Cs2DemoRecord, type Cs2StudioEvent, type Cs2StudioRound } from './types';
import { isRawCs2Demo } from './validation';

type GameplayReader = DemoReaderInstance<typeof EntityMode.GAMEPLAY>;

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<Cs2DemoParserWorkerRequest | { type: 'cancel' }>) => void) | null;
  postMessage: (message: Cs2DemoParserWorkerResponse, transfer?: Transferable[]) => void;
};

const SAMPLE_CHUNK_ROWS = 8_192;
let activeParser: GameplayReader | null = null;

const cleanText = (value: string | undefined, maxLength = 72): string =>
  (value ?? '').replace(/[\u0000-\u001f\u007f-\u009f]/g, '').trim().slice(0, maxLength);

const asFinite = (value: number | undefined): number | undefined =>
  value !== undefined && Number.isFinite(value) ? value : undefined;

const parseFile = async ({ file, fingerprint, maxSamples, maxEvents }: Cs2DemoParserWorkerRequest) => {
  const signature = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  if (!isRawCs2Demo(signature)) {
    scope.postMessage({ type: 'error', code: 'invalid_file' });
    return;
  }

  const header = await DemoReader.parseHeaderAsync(file);
  if (!header?.demo_file_stamp?.startsWith('PBDEMS2')) {
    scope.postMessage({ type: 'error', code: 'invalid_file' });
    return;
  }

  const fileInfo = await DemoReader.parseFileInfoAsync(file);
  const reportedDurationSeconds = asFinite(fileInfo?.playback_time);
  const reportedDurationTicks = asFinite(fileInfo?.playback_ticks);
  const tickRate = reportedDurationSeconds && reportedDurationTicks && reportedDurationSeconds > 0
    ? reportedDurationTicks / reportedDurationSeconds
    : undefined;
  const sampleStride = tickRate && tickRate > 0 ? Math.max(1, Math.round(tickRate / 8)) : 8;
  const recordId = fingerprint;
  const rounds: Cs2StudioRound[] = [];
  const events: Cs2StudioEvent[] = [];
  const sampleChunks: Float32Array[] = [];
  let sampleChunk = new Float32Array(SAMPLE_CHUNK_ROWS * CS2_SAMPLE_FIELDS);
  let sampleOffset = 0;
  let sampleCount = 0;
  let samplesTruncated = false;
  let eventsTruncated = false;
  let currentTick = 0;
  let currentRound: Cs2StudioRound | null = null;
  let lastProgress = -1;
  let lastTick = 0;
  let eventSequence = 0;

  const addEvent = (event: Omit<Cs2StudioEvent, 'id' | 'tick' | 'roundNumber'>) => {
    if (events.length >= maxEvents) {
      eventsTruncated = true;
      return;
    }

    events.push({
      id: `${recordId}:e${eventSequence++}`,
      tick: currentTick,
      roundNumber: currentRound?.number ?? 0,
      ...event,
    });
  };

  const ensureRound = (): Cs2StudioRound => {
    if (currentRound) return currentRound;
    const number = rounds.length + 1;
    currentRound = { id: `${recordId}:r${number}`, number, startTick: currentTick, endTick: currentTick };
    rounds.push(currentRound);
    return currentRound;
  };

  const reader = new DemoReader({ entities: EntityMode.GAMEPLAY });
  activeParser = reader;

  reader.on('tickstart', (tick) => {
    currentTick = tick;
    lastTick = tick;
  });
  reader.on('tickend', (tick) => {
    lastTick = tick;
    if (!currentRound || tick % sampleStride !== 0) return;

    let playerIndex = 0;
    for (const player of reader.playerControllers) {
      if (player.userSlot < 0) continue;
      const samplePlayerIndex = playerIndex;
      playerIndex += 1;
      const position = player.position;
      if (!position || ![position.x, position.y, position.z].every(Number.isFinite)) continue;

      if (sampleCount >= maxSamples) {
        samplesTruncated = true;
        break;
      }
      const row = [
        tick,
        samplePlayerIndex,
        position.x,
        position.y,
        position.z,
        player.eyeAngles.yaw,
        player.health,
        player.armor,
        player.isAlive ? 1 : 0,
        player.teamNumber,
      ];

      if (sampleOffset + CS2_SAMPLE_FIELDS > sampleChunk.length) {
        sampleChunks.push(sampleChunk);
        sampleChunk = new Float32Array(SAMPLE_CHUNK_ROWS * CS2_SAMPLE_FIELDS);
        sampleOffset = 0;
      }
      sampleChunk.set(row, sampleOffset);
      sampleOffset += CS2_SAMPLE_FIELDS;
      sampleCount += 1;
    }
  });

  reader.on('progress', (bytesRead) => {
    const progress = Math.max(0, Math.min(1, bytesRead / Math.max(file.size, 1)));
    if (Math.floor(progress * 100) !== lastProgress) {
      lastProgress = Math.floor(progress * 100);
      scope.postMessage({ type: 'progress', progress });
    }
  });

  reader.gameEvents.on('round_start', () => {
    if (currentRound && currentRound.endTick <= currentRound.startTick) currentRound.endTick = currentTick;
    const number = rounds.length + 1;
    currentRound = { id: `${recordId}:r${number}`, number, startTick: currentTick, endTick: currentTick };
    rounds.push(currentRound);
    addEvent({ type: 'round_start' });
  });
  reader.gameEvents.on('round_freeze_end', () => {
    const round = ensureRound();
    round.liveStartTick ??= currentTick;
    addEvent({ type: 'round_live' });
  });
  reader.gameEvents.on('round_end', (event) => {
    const round = ensureRound();
    round.endTick = Math.max(round.startTick, currentTick);
    round.winnerTeamNumber = event.winner;
    round.winReason = event.reason;
    addEvent({ type: 'round_end', teamNumber: event.winner });
    currentRound = null;
  });
  reader.gameEvents.on('player_death', (event) => {
    const attacker = event.attackerPlayer;
    const victim = event.player;
    addEvent({
      type: 'player_death',
      actorId: attacker ? `slot:${attacker.userSlot}` : undefined,
      actorName: attacker ? cleanText(attacker.name) : undefined,
      targetName: victim ? cleanText(victim.name) : undefined,
      teamNumber: attacker?.teamNumber,
      weapon: cleanText(event.weapon, 40),
      headshot: event.headshot,
    });
  });
  reader.gameEvents.on('player_hurt', (event) => {
    const attacker = event.attackerPlayer;
    const victim = event.player;
    addEvent({
      type: 'player_hurt',
      actorId: attacker ? `slot:${attacker.userSlot}` : undefined,
      actorName: attacker ? cleanText(attacker.name) : undefined,
      targetName: victim ? cleanText(victim.name) : undefined,
      teamNumber: attacker?.teamNumber,
    });
  });
  reader.gameEvents.on('weapon_fire', (event) => {
    const player = event.player;
    addEvent({
      type: 'weapon_fire',
      actorId: player ? `slot:${player.userSlot}` : undefined,
      actorName: player ? cleanText(player.name) : undefined,
      teamNumber: player?.teamNumber,
      weapon: cleanText(event.weapon, 40),
    });
  });
  reader.gameEvents.on('bomb_planted', (event) => {
    addEvent({
      type: 'bomb_planted',
      actorId: event.player ? `slot:${event.player.userSlot}` : undefined,
      actorName: event.player ? cleanText(event.player.name) : undefined,
      teamNumber: event.player?.teamNumber,
    });
  });
  reader.gameEvents.on('bomb_defused', (event) => {
    addEvent({
      type: 'bomb_defused',
      actorId: event.player ? `slot:${event.player.userSlot}` : undefined,
      actorName: event.player ? cleanText(event.player.name) : undefined,
      teamNumber: event.player?.teamNumber,
    });
  });
  reader.gameEvents.on('bomb_exploded', (event) => {
    addEvent({
      type: 'bomb_exploded',
      actorId: event.player ? `slot:${event.player.userSlot}` : undefined,
      actorName: event.player ? cleanText(event.player.name) : undefined,
      teamNumber: event.player?.teamNumber,
    });
  });
  reader.gameEvents.on('grenade_thrown', (event) => {
    addEvent({
      type: 'grenade_thrown',
      actorId: event.player ? `slot:${event.player.userSlot}` : undefined,
      actorName: event.player ? cleanText(event.player.name) : undefined,
      teamNumber: event.player?.teamNumber,
      weapon: cleanText(event.weapon, 40),
    });
  });
  const addGrenadeDetonation = (
    event: { player?: { userSlot: number; name: string; teamNumber: number } | null; x: number; y: number; z: number },
    weapon: string,
  ) => {
    addEvent({
      type: 'grenade_detonated',
      actorId: event.player ? `slot:${event.player.userSlot}` : undefined,
      actorName: event.player ? cleanText(event.player.name) : undefined,
      teamNumber: event.player?.teamNumber,
      weapon,
      x: asFinite(event.x),
      y: asFinite(event.y),
      z: asFinite(event.z),
    });
  };
  reader.gameEvents.on('hegrenade_detonate', (event) => addGrenadeDetonation(event, 'hegrenade'));
  reader.gameEvents.on('flashbang_detonate', (event) => addGrenadeDetonation(event, 'flashbang'));
  reader.gameEvents.on('smokegrenade_detonate', (event) => addGrenadeDetonation(event, 'smokegrenade'));
  reader.gameEvents.on('molotov_detonate', (event) => addGrenadeDetonation(event, 'molotov'));

  try {
    const outcome = await reader.parseDemo(file);
    if (outcome.status === 'cancelled') {
      scope.postMessage({ type: 'cancelled' });
      return;
    }

    const finalRound = currentRound as Cs2StudioRound | null;
    if (finalRound) finalRound.endTick = Math.max(finalRound.startTick, lastTick);
    const players = reader.playerControllers
      .map((player) => ({
        id: `slot:${player.userSlot}`,
        steamId: player.steamId || undefined,
        slot: player.userSlot,
        name: cleanText(player.name) || `Player ${player.userSlot + 1}`,
        teamNumber: player.teamNumber,
        isBot: player.isBot,
        kills: player.kills,
        deaths: player.deaths,
        assists: player.assists,
        damage: player.damage,
        headshotKills: player.headshotKills,
        utilityDamage: player.utilityDamage,
        enemiesFlashed: player.enemiesFlashed,
      }))
      .filter((player) => player.slot >= 0);
    const teams = reader.teams
      .filter((team) => team.teamNumber === 2 || team.teamNumber === 3)
      .map((team) => ({
        id: team.teamNumber,
        name: cleanText(team.clanName || team.teamName, 48) || (team.teamNumber === 2 ? 'T' : 'CT'),
        score: team.score,
      }));
    const exactSamples = sampleOffset ? sampleChunk.slice(0, sampleOffset) : null;
    if (exactSamples) sampleChunks.push(exactSamples);

    const maxTick = Math.max(lastTick, reportedDurationTicks ?? 0, ...rounds.map((round) => round.endTick));
    const record: Cs2DemoRecord = {
      id: recordId,
      schemaVersion: 1,
      parserId: 'cs2parser',
      parserVersion: '3.0.0',
      importedAt: new Date().toISOString(),
      fileName: cleanText(file.name, 160) || 'match.dem',
      fileSizeBytes: file.size,
      mapName: cleanText(header.map_name, 80) || 'Unknown map',
      patchVersion: asFinite(header.patch_version),
      demoVersionName: cleanText(header.demo_version_name, 80) || undefined,
      parseStatus: outcome.status,
      tickRate: tickRate && tickRate > 0 ? tickRate : undefined,
      durationSeconds: reportedDurationSeconds,
      durationTicks: maxTick,
      teams,
      players,
      rounds,
      events: events.sort((a, b) => a.tick - b.tick),
      samplesCount: sampleCount,
      samplesTruncated,
      eventsTruncated,
    };
    const chunks = sampleChunks.map((chunk) => chunk.buffer as ArrayBuffer);
    const sampleData = { id: recordId, chunks, samplesCount: sampleCount };
    scope.postMessage({ type: 'complete', record, sampleData }, chunks);
  } catch {
    scope.postMessage({ type: 'error', code: 'processing_failed' });
  } finally {
    activeParser = null;
  }
};

scope.onmessage = (event) => {
  if (event.data.type === 'cancel') {
    void activeParser?.cancel();
    return;
  }
  void parseFile(event.data).catch(() => scope.postMessage({ type: 'error', code: 'processing_failed' }));
};
