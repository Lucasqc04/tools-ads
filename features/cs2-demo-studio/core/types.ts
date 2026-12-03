export const CS2_DEMO_STUDIO_SCHEMA_VERSION = 1;
export const CS2_SAMPLE_FIELDS = 10;

export type Cs2StudioEventType =
  | 'round_start'
  | 'round_live'
  | 'round_end'
  | 'player_death'
  | 'player_hurt'
  | 'weapon_fire'
  | 'bomb_planted'
  | 'bomb_defused'
  | 'bomb_exploded'
  | 'grenade_thrown'
  | 'grenade_detonated';

export type Cs2StudioSyncMode =
  | 'live_start'
  | 'first_kill'
  | 'bomb_plant'
  | 'first_utility'
  | 'independent';

export type Cs2StudioTheme = 'light' | 'dark' | 'system';

export interface Cs2StudioTeam {
  id: number;
  name: string;
  score: number;
}

export interface Cs2StudioPlayer {
  id: string;
  steamId?: string;
  slot: number;
  name: string;
  teamNumber: number;
  isBot: boolean;
  kills: number;
  deaths: number;
  assists: number;
  damage: number;
  headshotKills: number;
  utilityDamage: number;
  enemiesFlashed: number;
}

export interface Cs2StudioRound {
  id: string;
  number: number;
  startTick: number;
  liveStartTick?: number;
  endTick: number;
  winnerTeamNumber?: number;
  winReason?: number;
}

export interface Cs2StudioEvent {
  id: string;
  tick: number;
  roundNumber: number;
  type: Cs2StudioEventType;
  actorId?: string;
  actorName?: string;
  targetName?: string;
  teamNumber?: number;
  weapon?: string;
  headshot?: boolean;
  x?: number;
  y?: number;
  z?: number;
}

export interface Cs2DemoRecord {
  id: string;
  schemaVersion: number;
  parserId: 'cs2parser';
  parserVersion: string;
  importedAt: string;
  fileName: string;
  fileSizeBytes: number;
  mapName: string;
  patchVersion?: number;
  demoVersionName?: string;
  parseStatus: 'complete' | 'incomplete';
  tickRate?: number;
  durationSeconds?: number;
  durationTicks: number;
  teams: Cs2StudioTeam[];
  players: Cs2StudioPlayer[];
  rounds: Cs2StudioRound[];
  events: Cs2StudioEvent[];
  samplesCount: number;
  samplesTruncated: boolean;
  eventsTruncated: boolean;
}

/** Each row is [tick, playerIndex, x, y, z, yaw, health, armor, alive, teamNumber]. */
export interface Cs2SampleData {
  id: string;
  chunks: ArrayBuffer[];
  samplesCount: number;
}

export type Cs2ParseStatus = 'queued' | 'validating' | 'decompressing' | 'processing' | 'ready' | 'error' | 'cancelled';

export type Cs2QueueItemMessage =
  | 'invalid_file'
  | 'file_too_large'
  | 'unsupported_format'
  | 'processing_failed'
  | 'already_imported'
  | 'invalid_archive'
  | 'empty_archive'
  | 'archive_too_large'
  | 'decompression_unavailable';

export interface Cs2QueueItem {
  id: string;
  file: File;
  status: Cs2ParseStatus;
  progress: number;
  message?: Cs2QueueItemMessage;
}

export interface Cs2StudioNote {
  id: string;
  matchId: string;
  roundNumber: number;
  tick: number;
  title: string;
  body: string;
  category: 'positioning' | 'utility' | 'trade' | 'decision' | 'positive';
  createdAt: string;
}

export interface Cs2StudioPlaylistClip {
  id: string;
  matchId: string;
  roundNumber: number;
  startTick: number;
  endTick: number;
  comment: string;
}

export interface Cs2StudioPlaylist {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  clips: Cs2StudioPlaylistClip[];
}

export interface Cs2StudioDrawing {
  id: string;
  matchId: string;
  mapName: string;
  roundNumber: number;
  kind: 'path' | 'arrow';
  points: Array<{ x: number; y: number }>;
  color: 'brand' | 'accent';
  width: number;
  createdAt: string;
}

export interface Cs2StudioStrategy {
  id: string;
  name: string;
  mapId: string;
  side: 2 | 3;
  players: Array<{ slot: number; name: string; role: string; x?: number; y?: number }>;
  routes: Array<{ id: string; slot: number; points: Array<{ x: number; y: number }> }>;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Cs2PanelReference {
  matchId: string;
  roundNumber: number;
}

export interface Cs2StudioWorkspaceFile {
  format: 'tools-cs2-demo-studio';
  version: 1;
  exportedAt: string;
  syncMode: Cs2StudioSyncMode;
  panels: Array<Cs2PanelReference | null>;
  notes: Array<Omit<Cs2StudioNote, 'id'> & { id?: string }>;
}

export interface Cs2DemoParserWorkerRequest {
  type: 'parse';
  file: File;
  fingerprint: string;
  maxSamples: number;
  maxEvents: number;
}

export interface Cs2DemoParserWorkerCancel {
  type: 'cancel';
}

export type Cs2DemoParserWorkerResponse =
  | { type: 'progress'; progress: number }
  | { type: 'complete'; record: Cs2DemoRecord; sampleData: Cs2SampleData }
  | { type: 'cancelled' }
  | { type: 'error'; code: 'invalid_file' | 'processing_failed' };

export type Cs2DemoArchiveWorkerResponse =
  | { type: 'progress'; progress: number }
  | { type: 'complete'; files: File[] }
  | { type: 'error'; code: 'invalid_archive' | 'empty_archive' | 'archive_too_large' | 'decompression_unavailable' };
