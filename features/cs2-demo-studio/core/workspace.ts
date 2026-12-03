import type { Cs2StudioWorkspaceFile, Cs2StudioNote } from './types';

const ALLOWED_SYNC_MODES = new Set(['live_start', 'first_kill', 'bomb_plant', 'first_utility', 'independent']);
const ALLOWED_NOTE_CATEGORIES = new Set(['positioning', 'utility', 'trade', 'decision', 'positive']);

export const buildWorkspaceFile = (
  syncMode: Cs2StudioWorkspaceFile['syncMode'],
  panels: Cs2StudioWorkspaceFile['panels'],
  notes: Cs2StudioNote[],
): Cs2StudioWorkspaceFile => ({
  format: 'tools-cs2-demo-studio',
  version: 1,
  exportedAt: new Date().toISOString(),
  syncMode,
  panels,
  notes: notes.map((note) => ({
    matchId: note.matchId,
    roundNumber: note.roundNumber,
    tick: note.tick,
    title: note.title,
    body: note.body,
    category: note.category,
    createdAt: note.createdAt,
  })),
});

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const parseWorkspaceFile = (text: string): Cs2StudioWorkspaceFile => {
  if (text.length > 2_000_000) throw new Error('workspace_too_large');

  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error('workspace_invalid');
  }

  if (!isPlainObject(value) || value.format !== 'tools-cs2-demo-studio' || value.version !== 1) {
    throw new Error('workspace_invalid');
  }
  if (typeof value.syncMode !== 'string' || !ALLOWED_SYNC_MODES.has(value.syncMode)) {
    throw new Error('workspace_invalid');
  }
  if (!Array.isArray(value.panels) || value.panels.length !== 4 || !Array.isArray(value.notes) || value.notes.length > 1000) {
    throw new Error('workspace_invalid');
  }

  const panels = value.panels.map((panel) => {
    if (panel === null) return null;
    if (!isPlainObject(panel) || typeof panel.matchId !== 'string' || !/^[a-f\d]{64}$/i.test(panel.matchId)) {
      throw new Error('workspace_invalid');
    }
    if (!Number.isSafeInteger(panel.roundNumber) || (panel.roundNumber as number) < 1) {
      throw new Error('workspace_invalid');
    }
    return { matchId: panel.matchId, roundNumber: panel.roundNumber as number };
  });

  const notes = value.notes.map((note) => {
    if (!isPlainObject(note) || typeof note.matchId !== 'string' || !/^[a-f\d]{64}$/i.test(note.matchId)) {
      throw new Error('workspace_invalid');
    }
    if (
      !Number.isSafeInteger(note.roundNumber) ||
      (note.roundNumber as number) < 1 ||
      !Number.isSafeInteger(note.tick) ||
      (note.tick as number) < 0 ||
      typeof note.title !== 'string' ||
      note.title.length > 120 ||
      typeof note.body !== 'string' ||
      note.body.length > 2000 ||
      typeof note.category !== 'string' ||
      !ALLOWED_NOTE_CATEGORIES.has(note.category) ||
      typeof note.createdAt !== 'string'
    ) {
      throw new Error('workspace_invalid');
    }

    return {
      matchId: note.matchId,
      roundNumber: note.roundNumber as number,
      tick: note.tick as number,
      title: note.title,
      body: note.body,
      category: note.category as Cs2StudioNote['category'],
      createdAt: note.createdAt,
    };
  });

  return {
    format: 'tools-cs2-demo-studio',
    version: 1,
    exportedAt: typeof value.exportedAt === 'string' ? value.exportedAt : new Date(0).toISOString(),
    syncMode: value.syncMode as Cs2StudioWorkspaceFile['syncMode'],
    panels,
    notes,
  };
};
