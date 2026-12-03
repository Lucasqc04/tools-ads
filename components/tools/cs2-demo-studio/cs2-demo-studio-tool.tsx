'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  FileUp,
  Layers2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Trash2,
  Upload,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Cs2Scoreboard } from '@/components/tools/cs2-demo-studio/scoreboard';
import { Cs2RoundPicker } from '@/components/tools/cs2-demo-studio/round-picker';
import { Cs2DemoLibraryPanel } from '@/components/tools/cs2-demo-studio/library-panel';
import { Cs2DemoExplorerPanel } from '@/components/tools/cs2-demo-studio/demo-explorer-panel';
import { CoordinatePlot } from '@/components/tools/cs2-demo-studio/coordinate-plot';
import { Cs2StrategyBoard } from '@/components/tools/cs2-demo-studio/strategy-board';
import { getCs2DemoStudioCopy, type Cs2StudioNoteCategory } from '@/data/content/cs2-demo-studio';
import { trackEvent, TOOL_ID } from '@/lib/analytics';
import { formatBytes } from '@/lib/file-size';
import type { AppLocale } from '@/lib/i18n/config';
import {
  deleteDemoCache,
  deleteNote,
  getSampleData,
  getStorageEstimate,
  listDemoRecords,
  listNotes,
  saveDemo,
  saveNote,
  deleteCs2StudioPlaylist,
  deleteCs2StudioDrawing,
  listCs2StudioDrawings,
  listCs2StudioPlaylists,
  saveCs2StudioDrawing,
  saveCs2StudioPlaylist,
} from '@/features/cs2-demo-studio/core/storage';
import { createCs2DemoArchiveJob } from '@/features/cs2-demo-studio/core/archive-client';
import { buildWorkspaceFile, parseWorkspaceFile } from '@/features/cs2-demo-studio/core/workspace';
import { getRoundAnchorTick, getRoundDurationMs, getRoundEvents, getRoundTickAtElapsed } from '@/features/cs2-demo-studio/core/playback';
import { getCs2RadarMap } from '@/features/cs2-demo-studio/core/maps';
import { fingerprintDemoFile, getCs2DemoSourceKind, isRawCs2Demo, validateDemoSourceFile } from '@/features/cs2-demo-studio/core/validation';
import type {
  Cs2DemoParserWorkerResponse,
  Cs2DemoRecord,
  Cs2PanelReference,
  Cs2QueueItem,
  Cs2SampleData,
  Cs2StudioNote,
  Cs2StudioDrawing,
  Cs2StudioPlaylist,
  Cs2StudioPlaylistClip,
  Cs2StudioRound,
  Cs2StudioSyncMode,
  Cs2StudioTheme,
} from '@/features/cs2-demo-studio/core/types';

type Props = { locale: AppLocale };
type MainTab = 'library' | 'explore' | 'replay' | 'compare' | 'statistics' | 'finder' | 'playlists' | 'strategy';
type WorkerResult = { record: Cs2DemoRecord; sampleData: Cs2SampleData };
type PlaylistPlayback = { playlistId: string; index: number; matchId: string; roundNumber: number; endElapsedMs: number };

const MAX_SAMPLES = 1_000_000;
const MAX_EVENTS = 30_000;
const createId = () => globalThis.crypto?.randomUUID?.() ?? (Date.now().toString(36) + Math.random().toString(36).slice(2));

const formatDuration = (seconds: number | undefined, unknown: string) => {
  if (!seconds || !Number.isFinite(seconds)) return unknown;
  const wholeSeconds = Math.floor(seconds);
  return Math.floor(wholeSeconds / 60) + ':' + String(wholeSeconds % 60).padStart(2, '0');
};

const formatTickTime = (tick: number, record: Cs2DemoRecord) => {
  const rate = record.tickRate ?? (record.durationTicks > 0 && record.durationSeconds ? record.durationTicks / record.durationSeconds : undefined);
  if (!rate || rate <= 0) return 'tick ' + Math.round(tick);
  const seconds = tick / rate;
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0') + ' · ' + Math.round(tick);
};

const getRecordTickRate = (record: Cs2DemoRecord) => record.tickRate ?? (
  record.durationTicks > 0 && record.durationSeconds
    ? record.durationTicks / record.durationSeconds
    : undefined
);

const queueMessageForValidation = (message: ReturnType<typeof validateDemoSourceFile>): Cs2QueueItem['message'] => {
  if (message === 'file_too_large') return 'file_too_large';
  if (message === 'unsupported_format') return 'unsupported_format';
  if (message === 'invalid_file') return 'invalid_file';
  return undefined;
};

const queueMessageForProcessingError = (errorCode: string): NonNullable<Cs2QueueItem['message']> => {
  const validMessages: NonNullable<Cs2QueueItem['message']>[] = [
    'invalid_file', 'file_too_large', 'unsupported_format', 'processing_failed', 'already_imported',
    'invalid_archive', 'empty_archive', 'archive_too_large', 'decompression_unavailable',
  ];
  return validMessages.includes(errorCode as NonNullable<Cs2QueueItem['message']>)
    ? errorCode as NonNullable<Cs2QueueItem['message']>
    : 'processing_failed';
};

export function Cs2DemoStudioTool({ locale }: Props) {
  const copy = getCs2DemoStudioCopy(locale);
  const [records, setRecords] = useState<Cs2DemoRecord[]>([]);
  const [sampleDataById, setSampleDataById] = useState<Record<string, Cs2SampleData>>({});
  const [queue, setQueue] = useState<Cs2QueueItem[]>([]);
  const [activeQueueId, setActiveQueueId] = useState<string | null>(null);
  const [queuePaused, setQueuePaused] = useState(false);
  const [notes, setNotes] = useState<Cs2StudioNote[]>([]);
  const [playlists, setPlaylists] = useState<Cs2StudioPlaylist[]>([]);
  const [drawingsByMatchId, setDrawingsByMatchId] = useState<Record<string, Cs2StudioDrawing[]>>({});
  const [drawingMode, setDrawingMode] = useState<'path' | 'arrow' | null>(null);
  const [drawingColor, setDrawingColor] = useState<'brand' | 'accent'>('accent');
  const [drawingWidth, setDrawingWidth] = useState(3);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState('');
  const [playlistName, setPlaylistName] = useState('');
  const [playlistLengthSeconds, setPlaylistLengthSeconds] = useState(10);
  const [playlistMessage, setPlaylistMessage] = useState('');
  const [playlistPlayback, setPlaylistPlayback] = useState<PlaylistPlayback | null>(null);
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [selectedRoundNumber, setSelectedRoundNumber] = useState(1);
  const [tab, setTab] = useState<MainTab>('library');
  const [panelRefs, setPanelRefs] = useState<Array<Cs2PanelReference | null>>([null, null, null, null]);
  const [activePanel, setActivePanel] = useState(0);
  const [syncMode, setSyncMode] = useState<Cs2StudioSyncMode>('live_start');
  const [sessionReady, setSessionReady] = useState(false);
  const [theme, setTheme] = useState<Cs2StudioTheme>('light');
  const [systemDark, setSystemDark] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [showTrails, setShowTrails] = useState(true);
  const [showDensity, setShowDensity] = useState(false);
  const [showRoundOverlay, setShowRoundOverlay] = useState(false);
  const [palette, setPalette] = useState<'default' | 'monochrome'>('default');
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>();
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteCategory, setNoteCategory] = useState<Cs2StudioNoteCategory>('positioning');
  const [workspaceMessage, setWorkspaceMessage] = useState('');
  const [storageUsed, setStorageUsed] = useState<number>();
  const [libraryError, setLibraryError] = useState('');
  const [finderQuery, setFinderQuery] = useState('');
  const [finderEventType, setFinderEventType] = useState('');

  const queueRef = useRef(queue);
  const recordsRef = useRef(records);
  const activeQueueIdRef = useRef<string | null>(null);
  const activeWorkerRef = useRef<Worker | null>(null);
  const activeCancelRef = useRef<(() => void) | null>(null);
  const cancelledQueueIdsRef = useRef(new Set<string>());
  const queueRunningRef = useRef(false);
  const queuePausedRef = useRef(false);
  const sampleCacheRef = useRef(new Map<string, Cs2SampleData>());
  const sampleLoadsRef = useRef(new Map<string, Promise<Cs2SampleData | undefined>>());
  const elapsedMsRef = useRef(0);
  const workspaceInputRef = useRef<HTMLInputElement>(null);
  const analyticsStartedRef = useRef(false);
  const hotkeyStateRef = useRef<{
    tab: MainTab;
    selectedRecord: Cs2DemoRecord | null;
    selectedRound: Cs2StudioRound | null;
    isPlaying: boolean;
    activeDurationMs: number;
    speed: number;
  }>({ tab, selectedRecord: null, selectedRound: null, isPlaying, activeDurationMs: 0, speed });

  const updateQueue = useCallback((update: (items: Cs2QueueItem[]) => Cs2QueueItem[]) => {
    const next = update(queueRef.current);
    queueRef.current = next;
    setQueue(next);
  }, []);

  const updateRecords = useCallback((update: (items: Cs2DemoRecord[]) => Cs2DemoRecord[]) => {
    const next = update(recordsRef.current);
    recordsRef.current = next;
    setRecords(next);
  }, []);

  const setPlayhead = useCallback((value: number) => {
    const next = Math.max(0, value);
    elapsedMsRef.current = next;
    setElapsedMs(next);
  }, []);

  const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;
  const isDark = resolvedTheme === 'dark';
  const surfaceClass = isDark ? 'border-slate-800 bg-slate-950 text-slate-100' : 'border-slate-200 bg-white text-slate-900';
  const subtleClass = isDark ? 'text-slate-400' : 'text-slate-500';
  const headingClass = isDark ? 'text-slate-100' : 'text-slate-900';
  const insetClass = isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-slate-50';

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('cs2-demo-studio-theme:v1');
      if (saved === 'light' || saved === 'dark' || saved === 'system') setTheme(saved);
    } catch {
      // Theme persistence is optional when browser storage is unavailable.
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const updateSystemTheme = () => setSystemDark(media.matches);
    updateSystemTheme();
    media.addEventListener('change', updateSystemTheme);
    return () => media.removeEventListener('change', updateSystemTheme);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem('cs2-demo-studio-theme:v1', theme);
    } catch {
      // Theme persistence is optional when browser storage is unavailable.
    }
  }, [theme]);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem('cs2-demo-studio-session:v1');
      if (stored) {
        const workspace = parseWorkspaceFile(stored);
        setPanelRefs(workspace.panels);
        setSyncMode(workspace.syncMode);
        if (workspace.panels.some(Boolean)) setTab('compare');
      }
    } catch {
      // A stale or unavailable session is safe to ignore.
    } finally {
      setSessionReady(true);
    }
  }, []);

  useEffect(() => {
    if (!sessionReady) return;
    try {
      const session = buildWorkspaceFile(syncMode, panelRefs, []);
      window.localStorage.setItem('cs2-demo-studio-session:v1', JSON.stringify(session));
    } catch {
      // Session persistence is optional when browser storage is unavailable.
    }
  }, [panelRefs, sessionReady, syncMode]);

  useEffect(() => {
    let mounted = true;
    Promise.all([listDemoRecords(), listNotes(), listCs2StudioPlaylists(), getStorageEstimate().catch((): { usage?: number; quota?: number } => ({}))])
      .then(([storedRecords, storedNotes, storedPlaylists, estimate]) => {
        if (!mounted) return;
        const ordered = storedRecords.sort((a, b) => b.importedAt.localeCompare(a.importedAt));
        recordsRef.current = ordered;
        setRecords(ordered);
        setNotes(storedNotes.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
        setPlaylists(storedPlaylists);
        setSelectedPlaylistId((current) => current || storedPlaylists[0]?.id || '');
        setStorageUsed(estimate.usage);
      })
      .catch(() => {
        if (mounted) setLibraryError(copy.errorProcessing);
      });
    return () => { mounted = false; };
  }, [copy.errorProcessing]);

  const ensureSampleData = useCallback(async (id: string) => {
    const cached = sampleCacheRef.current.get(id);
    if (cached) return cached;
    const pending = sampleLoadsRef.current.get(id);
    if (pending) return pending;
    const loading = getSampleData(id).then((data) => {
      if (data) {
        sampleCacheRef.current.set(id, data);
        setSampleDataById((current) => ({ ...current, [id]: data }));
      }
      return data;
    }).finally(() => sampleLoadsRef.current.delete(id));
    sampleLoadsRef.current.set(id, loading);
    return loading;
  }, []);

  const selectedRecord = records.find((record) => record.id === selectedMatchId) ?? null;
  const comparisonSourceRecord = selectedRecord ?? records[0] ?? null;
  const selectedRound = selectedRecord?.rounds.find((round) => round.number === selectedRoundNumber) ?? selectedRecord?.rounds[0] ?? null;
  const selectedSampleData = selectedRecord ? sampleDataById[selectedRecord.id] : undefined;
  const selectedRoundEvents = selectedRecord && selectedRound ? getRoundEvents(selectedRecord, selectedRound) : [];
  const selectedNotes = selectedMatchId ? notes.filter((note) => note.matchId === selectedMatchId && note.roundNumber === selectedRoundNumber) : [];
  const selectedDrawings = selectedMatchId ? (drawingsByMatchId[selectedMatchId] ?? []).filter((drawing) => drawing.roundNumber === selectedRoundNumber) : [];

  useEffect(() => {
    if (!selectedMatchId) return;
    let active = true;
    void listCs2StudioDrawings(selectedMatchId).then((drawings) => {
      if (active) setDrawingsByMatchId((current) => ({ ...current, [selectedMatchId]: drawings }));
    }).catch(() => {
      if (active) setLibraryError(copy.errorProcessing);
    });
    return () => { active = false; };
  }, [copy.errorProcessing, selectedMatchId]);

  const panelDurationMs = useMemo(() => panelRefs.reduce((maximum, reference) => {
    if (!reference) return maximum;
    const record = records.find((item) => item.id === reference.matchId);
    const round = record?.rounds.find((item) => item.number === reference.roundNumber);
    return record && round ? Math.max(maximum, getRoundDurationMs(round, record)) : maximum;
  }, 0), [panelRefs, records]);
  const roundDurationMs = selectedRecord && selectedRound ? getRoundDurationMs(selectedRound, selectedRecord) : 0;
  const selectedPlaylist = playlists.find((playlist) => playlist.id === selectedPlaylistId) ?? null;
  const activeDurationMs = tab === 'compare' ? panelDurationMs : playlistPlayback && selectedRecord?.id === playlistPlayback.matchId && selectedRound?.number === playlistPlayback.roundNumber
    ? Math.min(roundDurationMs, playlistPlayback.endElapsedMs)
    : roundDurationMs;

  hotkeyStateRef.current = { tab, selectedRecord, selectedRound, isPlaying, activeDurationMs, speed };

  const finderRecord = selectedRecord ?? records[0] ?? null;
  const finderResults = useMemo(() => {
    if (!finderRecord) return [];
    const query = finderQuery.trim().toLocaleLowerCase(locale);
    const eventsByRound = new Map<number, typeof finderRecord.events>();
    for (const event of finderRecord.events) {
      const events = eventsByRound.get(event.roundNumber);
      if (events) events.push(event);
      else eventsByRound.set(event.roundNumber, [event]);
    }

    return finderRecord.rounds.flatMap((round) => {
      const roundEvents = eventsByRound.get(round.number) ?? [];
      const matchingEvents = roundEvents.filter((event) => {
        if (finderEventType && event.type !== finderEventType) return false;
        if (!query) return true;
        const searchable = [
          copy.eventLabels[event.type] ?? event.type,
          event.actorName,
          event.targetName,
          event.weapon,
          String(round.number),
        ].filter(Boolean).join(' ').toLocaleLowerCase(locale);
        return searchable.includes(query);
      });
      const roundNumberMatches = !finderEventType && query && String(round.number).includes(query);
      if (!matchingEvents.length && !roundNumberMatches) return [];
      return [{ round, events: matchingEvents, preview: matchingEvents[0] ?? roundEvents[0] }];
    });
  }, [copy.eventLabels, finderEventType, finderQuery, finderRecord, locale]);

  const playPlaylistClip = useCallback(async (playlistId: string, index: number) => {
    const playlist = playlists.find((item) => item.id === playlistId);
    const clip = playlist?.clips[index];
    const record = clip ? records.find((item) => item.id === clip.matchId) : undefined;
    const round = record?.rounds.find((item) => item.number === clip?.roundNumber);
    const rate = record ? getRecordTickRate(record) : undefined;
    if (!playlist || !clip || !record || !round || !rate || rate <= 0) {
      setPlaylistMessage(copy.clipDemoMissing);
      return;
    }
    try {
      const samples = await ensureSampleData(record.id);
      if (!samples) {
        setPlaylistMessage(copy.clipDemoMissing);
        return;
      }
      const anchor = round.liveStartTick ?? round.startTick;
      const startElapsedMs = Math.max(0, ((clip.startTick - anchor) / rate) * 1000);
      const endElapsedMs = Math.min(getRoundDurationMs(round, record), ((clip.endTick - anchor) / rate) * 1000);
      if (endElapsedMs <= startElapsedMs) {
        setPlaylistMessage(copy.clipDemoMissing);
        return;
      }
      setPlaylistMessage('');
      setSelectedPlaylistId(playlist.id);
      setSelectedMatchId(record.id);
      setSelectedRoundNumber(round.number);
      setSelectedPlayerId(undefined);
      setSyncMode('live_start');
      setPlayhead(startElapsedMs);
      setPlaylistPlayback({ playlistId, index, matchId: record.id, roundNumber: round.number, endElapsedMs });
      setTab('replay');
      setIsPlaying(true);
    } catch {
      setPlaylistMessage(copy.playlistError);
    }
  }, [copy.clipDemoMissing, copy.playlistError, ensureSampleData, playlists, records, setPlayhead]);

  useEffect(() => {
    if (!isPlaying || activeDurationMs <= 0) return;
    let frame = 0;
    const startedAt = performance.now();
    const startElapsed = elapsedMsRef.current;
    let lastRenderedAt = 0;
    const update = (now: number) => {
      const next = Math.min(activeDurationMs, startElapsed + (now - startedAt) * speed);
      elapsedMsRef.current = next;
      if (now - lastRenderedAt >= 33 || next >= activeDurationMs) {
        lastRenderedAt = now;
        setElapsedMs(next);
      }
      if (next >= activeDurationMs) {
        setIsPlaying(false);
        if (playlistPlayback) {
          const currentPlaylist = playlists.find((playlist) => playlist.id === playlistPlayback.playlistId);
          if (currentPlaylist && playlistPlayback.index + 1 < currentPlaylist.clips.length) {
            void playPlaylistClip(currentPlaylist.id, playlistPlayback.index + 1);
          } else setPlaylistPlayback(null);
        }
      } else frame = window.requestAnimationFrame(update);
    };
    frame = window.requestAnimationFrame(update);
    return () => window.cancelAnimationFrame(frame);
  }, [activeDurationMs, isPlaying, playPlaylistClip, playlistPlayback, playlists, speed]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
      const target = event.target instanceof Element ? event.target : null;
      if (!target || target.closest('input, textarea, select, a, [contenteditable="true"], canvas')) return;
      if (event.code === 'Space' && target.closest('button')) return;
      const state = hotkeyStateRef.current;
      const key = event.key.toLowerCase();
      const playbackIsVisible = state.tab === 'replay' || state.tab === 'compare';

      if (event.code === 'Space') {
        if (!playbackIsVisible || state.activeDurationMs <= 0) return;
        event.preventDefault();
        setIsPlaying((playing) => !playing);
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        if (!playbackIsVisible) return;
        event.preventDefault();
        setIsPlaying(false);
        setPlayhead(Math.min(state.activeDurationMs, elapsedMsRef.current + (event.key === 'ArrowRight' ? 5000 : -5000)));
      } else if (key === 'j' || key === 'k') {
        if (state.tab !== 'replay') return;
        const record = state.selectedRecord;
        const round = state.selectedRound;
        if (!record || !round) return;
        event.preventDefault();
        const currentIndex = record.rounds.findIndex((item) => item.number === round.number);
        const next = record.rounds[currentIndex + (key === 'j' ? -1 : 1)];
        if (next) {
          setSelectedRoundNumber(next.number);
          setPlayhead(0);
          setIsPlaying(false);
        }
      } else if (key === '+' || key === '=' || key === '-') {
        if (!playbackIsVisible) return;
        const speeds = [0.5, 1, 1.5, 2];
        const currentIndex = speeds.indexOf(state.speed);
        const nextIndex = Math.max(0, Math.min(speeds.length - 1, currentIndex + (key === '-' ? -1 : 1)));
        setSpeed(speeds[nextIndex] ?? 1);
      } else if (key === 'r') {
        if (!playbackIsVisible) return;
        setPlayhead(0);
        setIsPlaying(false);
      } else if (event.key === 'Escape') {
        setIsPlaying(false);
      } else if (key === 'm') {
        setTab('library');
        setIsPlaying(false);
      } else if (key === 'n' && state.tab === 'replay' && state.selectedRecord) {
        window.setTimeout(() => document.getElementById('cs2-note-title')?.focus(), 0);
      } else {
        return;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setPlayhead]);

  useEffect(() => {
    if (tab !== 'compare') return;
    panelRefs.forEach((reference) => {
      if (reference) void ensureSampleData(reference.matchId);
    });
  }, [ensureSampleData, panelRefs, tab]);

  const runWorker = useCallback((item: Cs2QueueItem, fingerprint: string): Promise<WorkerResult> => new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../../../features/cs2-demo-studio/core/demo-parser.worker.ts', import.meta.url), { type: 'module' });
    activeWorkerRef.current = worker;
    let settled = false;
    const finish = (error?: string, result?: WorkerResult) => {
      if (settled) return;
      settled = true;
      worker.terminate();
      if (activeWorkerRef.current === worker) activeWorkerRef.current = null;
      activeCancelRef.current = null;
      if (error) reject(new Error(error));
      else if (result) resolve(result);
      else reject(new Error('processing_failed'));
    };

    worker.onmessage = (event: MessageEvent<Cs2DemoParserWorkerResponse>) => {
      const response = event.data;
      if (response.type === 'progress') {
        updateQueue((items) => items.map((current) => current.id === item.id ? { ...current, progress: response.progress } : current));
      } else if (response.type === 'complete') {
        finish(undefined, { record: response.record, sampleData: response.sampleData });
      } else if (response.type === 'cancelled') {
        finish('cancelled');
      } else {
        finish(response.code);
      }
    };
    worker.onerror = () => finish('processing_failed');
    activeCancelRef.current = () => {
      worker.postMessage({ type: 'cancel' });
      window.setTimeout(() => finish('cancelled'), 1500);
    };
    worker.postMessage({ type: 'parse', file: item.file, fingerprint, maxSamples: MAX_SAMPLES, maxEvents: MAX_EVENTS });
  }), [updateQueue]);

  const processQueue = useCallback(async () => {
    if (queueRunningRef.current) return;
    queueRunningRef.current = true;
    try {
      while (!queuePausedRef.current) {
        const item = queueRef.current.find((candidate) => candidate.status === 'queued');
        if (!item) break;
        activeQueueIdRef.current = item.id;
        setActiveQueueId(item.id);
        updateQueue((items) => items.map((candidate) => candidate.id === item.id ? { ...candidate, status: 'validating', progress: 0, message: undefined } : candidate));

        const validationError = validateDemoSourceFile(item.file);
        if (validationError) {
          updateQueue((items) => items.map((candidate) => candidate.id === item.id ? { ...candidate, status: 'error', message: queueMessageForValidation(validationError) } : candidate));
          trackEvent('tool_error', { tool: TOOL_ID.cs2DemoStudio, locale, error_type: validationError === 'invalid_file' ? 'invalid_input' : validationError });
          activeQueueIdRef.current = null;
          setActiveQueueId(null);
          continue;
        }

        try {
          const sourceKind = getCs2DemoSourceKind(item.file.name);
          if (sourceKind === 'gzip' || sourceKind === 'zip') {
            updateQueue((items) => items.map((candidate) => candidate.id === item.id ? { ...candidate, status: 'decompressing' } : candidate));
            if (!analyticsStartedRef.current) {
              analyticsStartedRef.current = true;
              trackEvent('tool_started', { tool: TOOL_ID.cs2DemoStudio, locale });
            }
            trackEvent('file_uploaded', { tool: TOOL_ID.cs2DemoStudio, locale, format: sourceKind });
            const job = createCs2DemoArchiveJob(item.file, (progress) => {
              updateQueue((items) => items.map((candidate) => candidate.id === item.id ? { ...candidate, progress } : candidate));
            });
            activeCancelRef.current = job.cancel;
            const extractedFiles = await job.promise;
            if (cancelledQueueIdsRef.current.has(item.id)) throw new Error('cancelled');
            const added = extractedFiles.map((file) => ({ id: createId(), file, status: 'queued' as const, progress: 0 }));
            updateQueue((items) => {
              const index = items.findIndex((candidate) => candidate.id === item.id);
              if (index < 0) return items;
              const next = [...items];
              next[index] = { ...next[index]!, status: 'ready', progress: 1, message: undefined };
              next.splice(index + 1, 0, ...added);
              return next;
            });
            continue;
          }

          const header = new Uint8Array(await item.file.slice(0, 8).arrayBuffer());
          if (cancelledQueueIdsRef.current.has(item.id)) throw new Error('cancelled');
          if (!isRawCs2Demo(header)) {
            updateQueue((items) => items.map((candidate) => candidate.id === item.id ? { ...candidate, status: 'error', message: 'invalid_file' } : candidate));
            trackEvent('tool_error', { tool: TOOL_ID.cs2DemoStudio, locale, error_type: 'invalid_input' });
            continue;
          }

          const fingerprint = await fingerprintDemoFile(item.file);
          if (cancelledQueueIdsRef.current.has(item.id)) throw new Error('cancelled');
          if (recordsRef.current.some((record) => record.id === fingerprint)) {
            updateQueue((items) => items.map((candidate) => candidate.id === item.id ? { ...candidate, status: 'ready', progress: 1, message: 'already_imported' } : candidate));
            continue;
          }

          updateQueue((items) => items.map((candidate) => candidate.id === item.id ? { ...candidate, status: 'processing' } : candidate));
          if (!analyticsStartedRef.current) {
            analyticsStartedRef.current = true;
            trackEvent('tool_started', { tool: TOOL_ID.cs2DemoStudio, locale });
          }
          trackEvent('file_uploaded', { tool: TOOL_ID.cs2DemoStudio, locale, format: 'dem' });
          const result = await runWorker(item, fingerprint);
          if (cancelledQueueIdsRef.current.has(item.id)) throw new Error('cancelled');
          await saveDemo(result.record, result.sampleData);
          sampleCacheRef.current.set(fingerprint, result.sampleData);
          setSampleDataById((current) => ({ ...current, [fingerprint]: result.sampleData }));
          updateRecords((current) => [result.record, ...current.filter((record) => record.id !== result.record.id)]);
          updateQueue((items) => items.map((candidate) => candidate.id === item.id ? { ...candidate, status: 'ready', progress: 1 } : candidate));
          trackEvent('tool_completed', { tool: TOOL_ID.cs2DemoStudio, locale });
          void getStorageEstimate().then((estimate) => setStorageUsed(estimate.usage), () => undefined);
        } catch (error) {
          const errorCode = error instanceof Error ? error.message : 'processing_failed';
          const wasCancelled = errorCode === 'cancelled';
          const message = queueMessageForProcessingError(errorCode);
          updateQueue((items) => items.map((candidate) => candidate.id === item.id
            ? { ...candidate, status: wasCancelled ? 'cancelled' : 'error', message: wasCancelled ? undefined : message }
            : candidate));
          if (!wasCancelled) trackEvent('tool_error', { tool: TOOL_ID.cs2DemoStudio, locale, error_type: message === 'invalid_file' ? 'invalid_input' : message });
        } finally {
          cancelledQueueIdsRef.current.delete(item.id);
          if (activeQueueIdRef.current === item.id) activeQueueIdRef.current = null;
          activeCancelRef.current = null;
          setActiveQueueId(null);
        }
      }
    } finally {
      queueRunningRef.current = false;
    }
  }, [locale, runWorker, updateQueue, updateRecords]);

  useEffect(() => {
    void processQueue();
  }, [processQueue, queue, queuePaused]);

  const queueFiles = useCallback((files: File[]) => {
    const added = files.map((file) => ({ id: createId(), file, status: 'queued' as const, progress: 0 }));
    updateQueue((items) => [...items, ...added]);
    setTab('library');
  }, [updateQueue]);

  const pauseQueue = () => {
    queuePausedRef.current = true;
    setQueuePaused(true);
  };
  const resumeQueue = () => {
    queuePausedRef.current = false;
    setQueuePaused(false);
  };
  const cancelActive = () => {
    const id = activeQueueIdRef.current;
    if (!id) return;
    cancelledQueueIdsRef.current.add(id);
    activeCancelRef.current?.();
  };
  const removeQueueItem = (id: string) => updateQueue((items) => items.filter((item) => item.id !== id));
  const retryQueueItem = (id: string) => updateQueue((items) => items.map((item) => item.id === id ? { ...item, status: 'queued', progress: 0, message: undefined } : item));
  const moveQueueItem = (id: string, direction: -1 | 1) => updateQueue((items) => {
    const index = items.findIndex((item) => item.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= items.length || items[index]?.id === activeQueueIdRef.current || items[target]?.id === activeQueueIdRef.current) return items;
    const next = [...items];
    [next[index], next[target]] = [next[target]!, next[index]!];
    return next;
  });

  const openRecord = async (record: Cs2DemoRecord, destination: MainTab = 'replay', roundNumber?: number) => {
    setLibraryError('');
    setSelectedMatchId(record.id);
    setSelectedRoundNumber(roundNumber ?? record.rounds[0]?.number ?? 1);
    setSelectedPlayerId(undefined);
    setPlayhead(0);
    setIsPlaying(false);
    setPlaylistPlayback(null);
    try {
      const samples = await ensureSampleData(record.id);
      if (!samples) setLibraryError(copy.noLocalDemos);
      setTab(destination);
    } catch {
      setLibraryError(copy.errorProcessing);
    }
  };

  const deleteCache = async (record: Cs2DemoRecord) => {
    if (!window.confirm(copy.confirmDelete)) return;
    try {
      await deleteDemoCache(record.id);
    } catch {
      setLibraryError(copy.errorProcessing);
      return;
    }
    sampleCacheRef.current.delete(record.id);
    setSampleDataById((current) => {
      const next = { ...current };
      delete next[record.id];
      return next;
    });
    updateRecords((current) => current.filter((item) => item.id !== record.id));
    if (selectedMatchId === record.id) {
      setSelectedMatchId(null);
      setTab('library');
      setIsPlaying(false);
    }
    void getStorageEstimate().then((estimate) => setStorageUsed(estimate.usage), () => undefined);
  };

  const addRoundToCompare = (record: Cs2DemoRecord, round: Cs2StudioRound) => {
    const emptyPanel = panelRefs.findIndex((value) => value === null);
    const targetPanel = emptyPanel >= 0 ? emptyPanel : activePanel;
    const nextReference = { matchId: record.id, roundNumber: round.number };
    setPanelRefs((current) => current.map((value, index) => index === targetPanel ? nextReference : value));
    setActivePanel(targetPanel);
    void ensureSampleData(record.id);
    setTab('compare');
  };

  const handlePanelDrop = (event: DragEvent<HTMLDivElement>, panelIndex: number) => {
    event.preventDefault();
    const raw = event.dataTransfer.getData('application/x-cs2studio-round');
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as { matchId?: string; roundNumber?: number };
      const record = records.find((item) => item.id === parsed.matchId);
      const round = record?.rounds.find((item) => item.number === parsed.roundNumber);
      if (!record || !round) return;
      setPanelRefs((current) => current.map((value, index) => index === panelIndex ? { matchId: record.id, roundNumber: round.number } : value));
      setActivePanel(panelIndex);
      void ensureSampleData(record.id);
    } catch {
      // Ignore malformed drag data.
    }
  };

  const setPanelReference = (panelIndex: number, reference: Cs2PanelReference | null) => {
    setPanelRefs((current) => current.map((value, index) => index === panelIndex ? reference : value));
    if (reference) void ensureSampleData(reference.matchId);
  };

  const jumpToEvent = (eventTick: number) => {
    if (!selectedRecord || !selectedRound) return;
    const rate = selectedRecord.tickRate ?? (selectedRecord.durationTicks > 0 && selectedRecord.durationSeconds ? selectedRecord.durationTicks / selectedRecord.durationSeconds : undefined);
    if (!rate || rate <= 0) return;
    const anchor = getRoundAnchorTick(selectedRound, selectedRecord.events, syncMode).tick;
    setPlayhead(((eventTick - anchor) / rate) * 1000);
    setTab('replay');
  };

  const saveCurrentNote = async (event: ChangeEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedRecord || !selectedRound || !noteTitle.trim() || !noteBody.trim()) return;
    const tick = getRoundTickAtElapsed(selectedRound, selectedRecord.events, syncMode, elapsedMs, selectedRecord.tickRate ?? 0);
    const note: Cs2StudioNote = {
      id: createId(),
      matchId: selectedRecord.id,
      roundNumber: selectedRound.number,
      tick: Math.round(tick),
      title: noteTitle.trim().slice(0, 120),
      body: noteBody.trim().slice(0, 2000),
      category: noteCategory,
      createdAt: new Date().toISOString(),
    };
    try {
      await saveNote(note);
    } catch {
      setLibraryError(copy.errorProcessing);
      return;
    }
    setNotes((current) => [note, ...current]);
    setNoteTitle('');
    setNoteBody('');
  };

  const removeNote = async (note: Cs2StudioNote) => {
    try {
      await deleteNote(note.id);
    } catch {
      setLibraryError(copy.errorProcessing);
      return;
    }
    setNotes((current) => current.filter((item) => item.id !== note.id));
  };

  const saveMapDrawing = async (
    record: Cs2DemoRecord,
    round: Cs2StudioRound,
    drawing: Omit<Cs2StudioDrawing, 'id' | 'matchId' | 'mapName' | 'roundNumber' | 'createdAt'>,
  ) => {
    const currentDrawings = drawingsByMatchId[record.id] ?? [];
    if (currentDrawings.filter((item) => item.roundNumber === round.number).length >= 200) {
      setLibraryError(copy.errorProcessing);
      return;
    }
    const saved: Cs2StudioDrawing = {
      ...drawing, id: createId(), matchId: record.id, mapName: record.mapName, roundNumber: round.number, createdAt: new Date().toISOString(),
    };
    try {
      await saveCs2StudioDrawing(saved);
      const drawings = await listCs2StudioDrawings(record.id);
      setDrawingsByMatchId((current) => ({ ...current, [record.id]: drawings }));
    } catch {
      setLibraryError(copy.errorProcessing);
    }
  };

  const undoLastMapDrawing = async (record: Cs2DemoRecord, round: Cs2StudioRound) => {
    const lastDrawing = selectedDrawings.filter((drawing) => drawing.matchId === record.id && drawing.roundNumber === round.number)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))[0];
    if (!lastDrawing) return;
    try {
      await deleteCs2StudioDrawing(lastDrawing.id);
      const drawings = await listCs2StudioDrawings(record.id);
      setDrawingsByMatchId((current) => ({ ...current, [record.id]: drawings }));
    } catch {
      setLibraryError(copy.errorProcessing);
    }
  };

  const persistPlaylist = async (playlist: Cs2StudioPlaylist) => {
    const updated = { ...playlist, updatedAt: new Date().toISOString() };
    try {
      await saveCs2StudioPlaylist(updated);
      setPlaylists((current) => current.map((item) => item.id === updated.id ? updated : item));
      setPlaylistMessage(copy.playlistSaved);
    } catch {
      setPlaylistMessage(copy.playlistError);
    }
  };

  const createPlaylist = async (event: ChangeEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = playlistName.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 60);
    if (!name) return;
    const now = new Date().toISOString();
    const playlist: Cs2StudioPlaylist = { id: createId(), name, createdAt: now, updatedAt: now, clips: [] };
    try {
      await saveCs2StudioPlaylist(playlist);
      setPlaylists((current) => [playlist, ...current]);
      setSelectedPlaylistId(playlist.id);
      setPlaylistName('');
      setPlaylistMessage(copy.playlistSaved);
    } catch {
      setPlaylistMessage(copy.playlistError);
    }
  };

  const addCurrentMomentToPlaylist = async () => {
    const playlist = playlists.find((item) => item.id === selectedPlaylistId);
    if (!playlist || !selectedRecord || !selectedRound) {
      setPlaylistMessage(copy.playlistEmpty);
      return;
    }
    const rate = getRecordTickRate(selectedRecord);
    if (!rate || rate <= 0) {
      setPlaylistMessage(copy.errorProcessing);
      return;
    }
    const startTick = Math.max(selectedRound.startTick, Math.round(getRoundTickAtElapsed(selectedRound, selectedRecord.events, syncMode, elapsedMs, rate)));
    const endTick = Math.min(selectedRound.endTick, Math.round(startTick + rate * playlistLengthSeconds));
    if (endTick <= startTick) {
      setPlaylistMessage(copy.playlistError);
      return;
    }
    const clip: Cs2StudioPlaylistClip = {
      id: createId(), matchId: selectedRecord.id, roundNumber: selectedRound.number, startTick, endTick, comment: '',
    };
    await persistPlaylist({ ...playlist, clips: [...playlist.clips, clip] });
    setPlaylistMessage(copy.clipAdded);
  };

  const movePlaylistClip = (playlist: Cs2StudioPlaylist, index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= playlist.clips.length) return;
    const clips = [...playlist.clips];
    [clips[index], clips[target]] = [clips[target]!, clips[index]!];
    void persistPlaylist({ ...playlist, clips });
  };

  const updatePlaylistClip = (playlist: Cs2StudioPlaylist, clipId: string, update: Partial<Cs2StudioPlaylistClip>) => {
    const clips = playlist.clips.map((clip) => clip.id === clipId ? { ...clip, ...update } : clip);
    void persistPlaylist({ ...playlist, clips });
  };

  const removePlaylistClip = (playlist: Cs2StudioPlaylist, clipId: string) => {
    const index = playlist.clips.findIndex((clip) => clip.id === clipId);
    void persistPlaylist({ ...playlist, clips: playlist.clips.filter((clip) => clip.id !== clipId) });
    if (playlistPlayback?.playlistId === playlist.id) {
      if (playlistPlayback.index === index) setPlaylistPlayback(null);
      else if (playlistPlayback.index > index) setPlaylistPlayback((current) => current ? { ...current, index: current.index - 1 } : null);
      if (playlistPlayback.index === index) setIsPlaying(false);
    }
  };

  const updatePlaylistClipDuration = (playlist: Cs2StudioPlaylist, clip: Cs2StudioPlaylistClip, seconds: number) => {
    const record = records.find((item) => item.id === clip.matchId);
    const round = record?.rounds.find((item) => item.number === clip.roundNumber);
    const rate = record ? getRecordTickRate(record) : undefined;
    if (!round || !rate) return;
    const endTick = Math.min(round.endTick, Math.round(clip.startTick + Math.max(1, seconds) * rate));
    if (endTick > clip.startTick) updatePlaylistClip(playlist, clip.id, { endTick });
  };

  const deletePlaylist = async (playlist: Cs2StudioPlaylist) => {
    try {
      await deleteCs2StudioPlaylist(playlist.id);
      setPlaylists((current) => current.filter((item) => item.id !== playlist.id));
      if (selectedPlaylistId === playlist.id) {
        const next = playlists.find((item) => item.id !== playlist.id);
        setSelectedPlaylistId(next?.id ?? '');
      }
      if (playlistPlayback?.playlistId === playlist.id) {
        setPlaylistPlayback(null);
        setIsPlaying(false);
      }
      setPlaylistMessage('');
    } catch {
      setPlaylistMessage(copy.playlistError);
    }
  };

  const exportPlaylist = (playlist: Cs2StudioPlaylist) => {
    const file = {
      format: 'tools-cs2-demo-playlist',
      version: 1,
      exportedAt: new Date().toISOString(),
      name: playlist.name,
      clips: playlist.clips.map((clip) => ({
        ...clip,
        fileName: records.find((record) => record.id === clip.matchId)?.fileName,
        mapName: records.find((record) => record.id === clip.matchId)?.mapName,
      })),
    };
    const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${playlist.name.toLocaleLowerCase('en').replace(/[^a-z0-9-]+/g, '-') || 'cs2-playlist'}.cs2playlist.json`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    trackEvent('result_downloaded', { tool: TOOL_ID.cs2DemoStudio, locale, format: 'json' });
  };

  const exportWorkspace = () => {
    const panelMatchIds = new Set(panelRefs.filter((panel): panel is Cs2PanelReference => Boolean(panel)).map((panel) => panel.matchId));
    if (selectedMatchId) panelMatchIds.add(selectedMatchId);
    const includedNotes = notes.filter((note) => panelMatchIds.has(note.matchId));
    const workspace = buildWorkspaceFile(syncMode, panelRefs, includedNotes);
    const blob = new Blob([JSON.stringify(workspace, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'cs2-demo-workspace.cs2studio';
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setWorkspaceMessage(copy.workspaceExported);
    trackEvent('result_downloaded', { tool: TOOL_ID.cs2DemoStudio, locale, format: 'cs2studio' });
  };

  const importWorkspace = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 2_000_000) {
      setWorkspaceMessage(copy.workspaceTooLarge);
      return;
    }
    try {
      const parsed = parseWorkspaceFile(await file.text());
      setPanelRefs(parsed.panels);
      setSyncMode(parsed.syncMode);
      const knownMatchIds = new Set(records.map((record) => record.id));
      const noteKeys = new Set(notes.map((note) => [note.matchId, note.roundNumber, note.tick, note.createdAt, note.title, note.body].join('\u0000')));
      for (const item of parsed.notes) {
        if (!knownMatchIds.has(item.matchId)) continue;
        const noteKey = [item.matchId, item.roundNumber, item.tick, item.createdAt, item.title, item.body].join('\u0000');
        if (noteKeys.has(noteKey)) continue;
        const note: Cs2StudioNote = { ...item, id: createId() };
        noteKeys.add(noteKey);
        await saveNote(note);
        setNotes((current) => [note, ...current]);
      }
      const firstPanel = parsed.panels.find((item) => item && knownMatchIds.has(item.matchId));
      if (firstPanel) {
        const record = records.find((item) => item.id === firstPanel.matchId);
        if (record) {
          setSelectedMatchId(record.id);
          setSelectedRoundNumber(firstPanel.roundNumber);
        }
      }
      parsed.panels.forEach((panel) => { if (panel && knownMatchIds.has(panel.matchId)) void ensureSampleData(panel.matchId); });
      setWorkspaceMessage(copy.workspaceImported);
      setTab('compare');
    } catch (error) {
      setWorkspaceMessage(error instanceof Error && error.message === 'workspace_too_large' ? copy.workspaceTooLarge : copy.workspaceInvalid);
    }
  };

  const themeOptions = [
    { value: 'light', label: copy.themeOptions.light },
    { value: 'dark', label: copy.themeOptions.dark },
    { value: 'system', label: copy.themeOptions.system },
  ];
  const mainTabs: Array<{ id: MainTab; label: string }> = [
    { id: 'library', label: copy.tabs.library },
    { id: 'explore', label: copy.tabs.explore },
    { id: 'replay', label: copy.tabs.replay },
    { id: 'compare', label: copy.tabs.compare },
    { id: 'statistics', label: copy.tabs.statistics },
    { id: 'finder', label: copy.roundFinderTitle },
    { id: 'playlists', label: copy.tabs.playlists },
    { id: 'strategy', label: copy.tabs.strategy },
  ];

  return (
    <div className={'w-full min-w-0 overflow-hidden rounded-2xl border ' + surfaceClass} data-studio-theme={resolvedTheme}>
      <div className={'flex min-w-0 flex-col gap-3 border-b px-3 py-3 sm:px-5 ' + (isDark ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-slate-50')}>
        <nav className="flex min-w-0 flex-wrap gap-1" aria-label={copy.tabs.library}>
          {mainTabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => { setTab(item.id); setIsPlaying(false); }}
              className={'shrink-0 rounded-lg px-3 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ' + (tab === item.id
                ? 'bg-brand-600 text-white'
                : isDark ? 'text-slate-300 hover:bg-slate-800' : 'text-slate-600 hover:bg-white')}
              aria-pressed={tab === item.id}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="flex min-w-0 flex-wrap items-center gap-2 sm:justify-end">
          <label className={'text-xs font-medium ' + subtleClass} htmlFor="cs2-studio-theme">{copy.theme}</label>
          <Select id="cs2-studio-theme" widthMode="auto" surface={isDark ? 'media' : 'default'} className="h-9 min-w-[130px]" value={theme} onChange={(event) => setTheme(event.target.value as Cs2StudioTheme)}>
            {themeOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </Select>
          <Button variant={isDark ? 'media' : 'secondary'} className="h-9 px-3" onClick={exportWorkspace}>
            <Download className="mr-2 h-4 w-4" aria-hidden="true" />{copy.exportWorkspace}
          </Button>
          <Button variant={isDark ? 'media' : 'secondary'} className="h-9 px-3" onClick={() => workspaceInputRef.current?.click()}>
            <FileUp className="mr-2 h-4 w-4" aria-hidden="true" />{copy.importWorkspace}
          </Button>
          <input ref={workspaceInputRef} className="sr-only" type="file" accept=".cs2studio,application/json" onChange={importWorkspace} aria-label={copy.importWorkspace} />
        </div>
      </div>

      <div className="min-w-0 p-3 sm:p-5">
        {(workspaceMessage || libraryError || playlistMessage) && (
          <div className={'mb-4 flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm ' + (isDark ? 'border-slate-700 bg-slate-900 text-slate-200' : 'border-brand-200 bg-brand-50 text-brand-900')} role="status">
            <span className="min-w-0 break-words">{libraryError || playlistMessage || workspaceMessage}</span>
            <button type="button" onClick={() => { setWorkspaceMessage(''); setLibraryError(''); setPlaylistMessage(''); }} className="rounded px-2 py-1 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">{copy.close}</button>
          </div>
        )}

        <details className={'mb-4 rounded-lg border px-3 py-2 ' + insetClass}>
          <summary className={'cursor-pointer text-sm font-semibold ' + headingClass}>{copy.shortcutsTitle}</summary>
          <p className={'mt-2 text-sm leading-5 ' + subtleClass}>{copy.shortcutsHint}</p>
        </details>

        {tab === 'library' && (
          <Cs2DemoLibraryPanel
            locale={locale}
            theme={resolvedTheme}
            records={records}
            queue={queue}
            activeQueueId={activeQueueId}
            queuePaused={queuePaused}
            activeMatchId={selectedMatchId ?? undefined}
            storageUsed={storageUsed}
            onQueueFiles={queueFiles}
            onPauseQueue={pauseQueue}
            onResumeQueue={resumeQueue}
            onCancelActive={cancelActive}
            onRemoveQueue={removeQueueItem}
            onRetry={retryQueueItem}
            onMoveQueue={moveQueueItem}
            onOpenMatch={(record) => { void openRecord(record, 'replay'); }}
            onDeleteCache={(record) => { void deleteCache(record); }}
          />
        )}

        {tab === 'explore' && (
          <Cs2DemoExplorerPanel
            locale={locale}
            theme={resolvedTheme}
            onImportFiles={queueFiles}
          />
        )}

        {tab === 'replay' && (
          <section className="min-w-0 space-y-4" aria-labelledby="cs2-studio-replay-heading">
            <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 id="cs2-studio-replay-heading" className={'truncate text-lg font-semibold ' + headingClass}>{selectedRecord?.fileName ?? copy.replayTitle}</h2>
                {selectedRecord && <p className={'mt-1 text-sm ' + subtleClass}>{selectedRecord.mapName} · {selectedRecord.rounds.length} {copy.rounds} · {selectedRecord.players.length} {copy.players}</p>}
              </div>
              <Button variant={isDark ? 'media' : 'secondary'} onClick={() => setTab('library')}>
                <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />{copy.backToLibrary}
              </Button>
            </div>

            {!selectedRecord ? (
              <div className={'rounded-xl border border-dashed p-6 text-center ' + insetClass}>
                <p className={'mb-3 text-sm ' + subtleClass}>{copy.emptyLibraryHint}</p>
                <Button onClick={() => setTab('library')}>{copy.backToLibrary}</Button>
              </div>
            ) : (
              <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(220px,0.65fr)_minmax(0,1.7fr)]">
                <Cs2RoundPicker
                  record={selectedRecord}
                  locale={locale}
                  theme={resolvedTheme}
                  selectedRoundNumber={selectedRound?.number ?? 1}
                  onSelectRound={(round) => { setSelectedRoundNumber(round.number); setPlayhead(0); setIsPlaying(false); setPlaylistPlayback(null); setDrawingMode(null); }}
                  onAddToCompare={(round) => addRoundToCompare(selectedRecord, round)}
                />
                <div className="min-w-0 space-y-4">
                  {selectedSampleData && selectedRound ? (
                    <>
                      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                        <h3 className={'text-sm font-semibold ' + headingClass}>{copy.round} {selectedRound.number} · {formatDuration(getRoundDurationMs(selectedRound, selectedRecord) / 1000, copy.unknown)}</h3>
                        <Select widthMode="auto" surface={isDark ? 'media' : 'default'} className="h-9 min-w-[150px]" value={syncMode} onChange={(event) => { setSyncMode(event.target.value as Cs2StudioSyncMode); setPlayhead(0); }} aria-label={copy.syncLabel}>
                          {Object.entries(copy.syncOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                        </Select>
                      </div>
                      {getRoundAnchorTick(selectedRound, selectedRecord.events, syncMode).usedFallback && <p className={'text-xs ' + subtleClass}>{copy.syncFallback}</p>}
                      <CoordinatePlot
                        record={selectedRecord}
                        samples={selectedSampleData}
                        round={selectedRound}
                        locale={locale}
                        theme={resolvedTheme}
                        elapsedMs={elapsedMs}
                        syncMode={syncMode}
                        isPlaying={isPlaying}
                        showTrails={showTrails}
                        showDensity={showDensity}
                        showRoundOverlay={showRoundOverlay}
                        palette={palette}
                        selectedPlayerId={selectedPlayerId}
                        playbackDurationMs={activeDurationMs}
                        onSetPlaying={setIsPlaying}
                        drawings={drawingsByMatchId[selectedRecord.id] ?? []}
                        drawMode={drawingMode}
                        drawingColor={drawingColor}
                        drawingWidth={drawingWidth}
                        onDrawingComplete={(drawing) => { void saveMapDrawing(selectedRecord, selectedRound, drawing); }}
                      />
                      <div className={'flex min-w-0 flex-wrap items-center gap-2 rounded-lg border p-2 ' + insetClass}>
                        <Button variant={isDark ? 'media' : 'secondary'} shape="icon" aria-label={copy.previousRound} title={copy.previousRound} onClick={() => {
                          const index = selectedRecord.rounds.findIndex((round) => round.number === selectedRound.number);
                          const next = selectedRecord.rounds[Math.max(0, index - 1)];
                          if (next) { setSelectedRoundNumber(next.number); setPlayhead(0); setIsPlaying(false); }
                        }}><ArrowLeft size={16} aria-hidden="true" /></Button>
                        <Button variant="primary" shape="icon" className="h-10 w-10" aria-label={isPlaying ? copy.pause : copy.play} title={isPlaying ? copy.pause : copy.play} disabled={activeDurationMs <= 0} onClick={() => setIsPlaying((value) => !value)}>
                          {isPlaying ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
                        </Button>
                        <Button variant={isDark ? 'media' : 'secondary'} shape="icon" aria-label={copy.rewind} title={copy.rewind} onClick={() => { setPlayhead(Math.max(0, elapsedMs - 5000)); setIsPlaying(false); }}><SkipBack size={16} aria-hidden="true" /></Button>
                        <Button variant={isDark ? 'media' : 'secondary'} shape="icon" aria-label={copy.forward} title={copy.forward} onClick={() => { setPlayhead(Math.min(activeDurationMs, elapsedMs + 5000)); setIsPlaying(false); }}><SkipForward size={16} aria-hidden="true" /></Button>
                        <Button variant={isDark ? 'media' : 'secondary'} shape="icon" aria-label={copy.nextRound} title={copy.nextRound} onClick={() => {
                          const index = selectedRecord.rounds.findIndex((round) => round.number === selectedRound.number);
                          const next = selectedRecord.rounds[Math.min(selectedRecord.rounds.length - 1, index + 1)];
                          if (next) { setSelectedRoundNumber(next.number); setPlayhead(0); setIsPlaying(false); }
                        }}><ArrowRight size={16} aria-hidden="true" /></Button>
                        <Button variant={isDark ? 'media' : 'secondary'} shape="icon" aria-label={copy.restart} title={copy.restart} onClick={() => { setPlayhead(0); setIsPlaying(false); }}><RotateCcw size={16} aria-hidden="true" /></Button>
                        <label className={'ml-1 text-xs font-medium ' + subtleClass} htmlFor="cs2-playback-speed">{copy.playbackSpeed}</label>
                        <Select id="cs2-playback-speed" widthMode="auto" surface={isDark ? 'media' : 'default'} className="h-9" style={{ width: 84 }} value={speed} onChange={(event) => setSpeed(Number(event.target.value))}>
                          {[0.5, 1, 1.5, 2].map((value) => <option key={value} value={value}>{value}×</option>)}
                        </Select>
                        <span className={'ml-auto text-xs tabular-nums ' + subtleClass}>{Math.floor(elapsedMs / 1000)} s / {Math.ceil(activeDurationMs / 1000)} s</span>
                        <input className="h-2 w-full cursor-pointer accent-brand-600" type="range" min={0} max={activeDurationMs || 0} step={100} value={Math.min(elapsedMs, activeDurationMs)} disabled={activeDurationMs <= 0} onChange={(event) => setPlayhead(Number(event.target.value))} aria-label={copy.activePhase} />
                        <div className="flex w-full flex-wrap gap-3 text-xs">
                          <label className={'inline-flex items-center gap-2 ' + subtleClass}><input type="checkbox" checked={showTrails} onChange={(event) => setShowTrails(event.target.checked)} />{copy.trailLayer}</label>
                          <label className={'inline-flex items-center gap-2 ' + subtleClass}><input type="checkbox" checked={showDensity} onChange={(event) => setShowDensity(event.target.checked)} />{copy.heatmapLayer}</label>
                          {getCs2RadarMap(selectedRecord.mapName) && <label className={'inline-flex items-center gap-2 ' + subtleClass}><input type="checkbox" checked={showRoundOverlay} onChange={(event) => {
                            const enabled = event.target.checked;
                            setShowRoundOverlay(enabled);
                            trackEvent('parameter_changed', {
                              tool: TOOL_ID.cs2DemoStudio,
                              locale,
                              field: 'round_overlay',
                              action: enabled ? 'enabled' : 'disabled',
                            });
                          }} />{copy.roundOverlay}</label>}
                          <label className={'ml-auto text-xs ' + subtleClass}>{copy.teamPalette}</label>
                          <Select widthMode="auto" surface={isDark ? 'media' : 'default'} className="h-8 min-w-[138px]" value={palette} onChange={(event) => setPalette(event.target.value as 'default' | 'monochrome')}>
                            <option value="default">{copy.paletteDefault}</option><option value="monochrome">{copy.paletteMonochrome}</option>
                          </Select>
                        </div>
                      </div>
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <Select surface={isDark ? 'media' : 'default'} className="min-w-[160px] flex-1 sm:flex-none" value={selectedPlaylistId} onChange={(event) => setSelectedPlaylistId(event.target.value)} aria-label={copy.selectPlaylist}>
                          <option value="">{copy.selectPlaylist}</option>
                          {playlists.map((playlist) => <option key={playlist.id} value={playlist.id}>{playlist.name}</option>)}
                        </Select>
                        <Select surface={isDark ? 'media' : 'default'} className="min-w-[125px]" value={playlistLengthSeconds} onChange={(event) => setPlaylistLengthSeconds(Number(event.target.value))} aria-label={copy.clipLength}>
                          {[5, 10, 15, 20, 30].map((seconds) => <option key={seconds} value={seconds}>{seconds} s</option>)}
                        </Select>
                        <Button variant={isDark ? 'media' : 'secondary'} disabled={!selectedPlaylistId} onClick={() => { void addCurrentMomentToPlaylist(); }}>{copy.addClip}</Button>
                        <Button variant={isDark ? 'media' : 'ghost'} onClick={() => setTab('playlists')}>{copy.playlistsTitle}</Button>
                      </div>
                      {getCs2RadarMap(selectedRecord.mapName) && <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <Button variant={drawingMode === 'path' ? 'primary' : isDark ? 'media' : 'secondary'} aria-pressed={drawingMode === 'path'} onClick={() => setDrawingMode((mode) => mode === 'path' ? null : 'path')}>{copy.drawPath}</Button>
                        <Button variant={drawingMode === 'arrow' ? 'primary' : isDark ? 'media' : 'secondary'} aria-pressed={drawingMode === 'arrow'} onClick={() => setDrawingMode((mode) => mode === 'arrow' ? null : 'arrow')}>{copy.drawArrow}</Button>
                        <Select surface={isDark ? 'media' : 'default'} className="min-w-[130px]" value={drawingColor} onChange={(event) => setDrawingColor(event.target.value as 'brand' | 'accent')} aria-label={copy.drawingColor}>
                          <option value="brand">{copy.drawingColorBrand}</option><option value="accent">{copy.drawingColorAccent}</option>
                        </Select>
                        <Select surface={isDark ? 'media' : 'default'} className="min-w-[116px]" value={drawingWidth} onChange={(event) => setDrawingWidth(Number(event.target.value))} aria-label={copy.drawingWidth}>
                          {[2, 3, 5].map((width) => <option key={width} value={width}>{width} px</option>)}
                        </Select>
                        <Button variant={isDark ? 'media' : 'secondary'} disabled={selectedDrawings.length === 0} onClick={() => { void undoLastMapDrawing(selectedRecord, selectedRound); }}>{copy.undoDrawing}</Button>
                        <p className={'basis-full text-xs ' + subtleClass}>{copy.drawingHint}</p>
                      </div>}
                      <Cs2Scoreboard record={selectedRecord} locale={locale} theme={resolvedTheme} selectedPlayerId={selectedPlayerId} onSelectPlayer={(id) => setSelectedPlayerId((current) => current === id ? undefined : id)} />
                      <div className="grid min-w-0 gap-5 lg:grid-cols-2">
                        <section className="min-w-0" aria-labelledby="cs2-event-timeline-heading">
                          <h3 id="cs2-event-timeline-heading" className={'mb-2 text-sm font-semibold ' + headingClass}>{copy.timelineTitle}</h3>
                          {selectedRoundEvents.length === 0 ? <p className={'rounded-lg border px-3 py-4 text-sm ' + insetClass + ' ' + subtleClass}>{copy.noEvents}</p> : (
                            <ol className={'max-h-[340px] divide-y overflow-y-auto rounded-lg border ' + (isDark ? 'divide-slate-800 border-slate-800 bg-slate-900' : 'divide-slate-200 border-slate-200 bg-white')}>
                              {selectedRoundEvents.slice(0, 500).map((item) => (
                                <li key={item.id}>
                                  <button type="button" onClick={() => jumpToEvent(item.tick)} className={'flex w-full min-w-0 items-start gap-3 px-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 ' + (isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-50')}>
                                    <span className={'w-14 shrink-0 pt-0.5 font-mono text-xs tabular-nums ' + subtleClass}>{formatTickTime(item.tick, selectedRecord)}</span>
                                    <span className="min-w-0 flex-1">
                                      <span className={'block text-sm font-medium ' + headingClass}>{copy.eventLabels[item.type] ?? item.type}</span>
                                      <span className={'mt-0.5 block truncate text-xs ' + subtleClass}>{[item.actorName, item.targetName, item.weapon].filter(Boolean).join(' · ') || copy.unknown}</span>
                                    </span>
                                  </button>
                                </li>
                              ))}
                            </ol>
                          )}
                          {selectedRecord.eventsTruncated && <p className={'mt-2 text-xs ' + subtleClass}>{copy.eventsTruncated}</p>}
                        </section>
                        <section className="min-w-0 space-y-3" aria-labelledby="cs2-studio-notes-heading">
                          <h3 id="cs2-studio-notes-heading" className={'text-sm font-semibold ' + headingClass}>{copy.noteTitle}</h3>
                          <form className="space-y-2" onSubmit={saveCurrentNote}>
                            <Input id="cs2-note-title" surface={isDark ? 'media' : 'default'} value={noteTitle} onChange={(event) => setNoteTitle(event.target.value)} maxLength={120} placeholder={copy.notePlaceholder} aria-label={copy.notePlaceholder} required />
                            <Textarea surface={isDark ? 'media' : 'default'} value={noteBody} onChange={(event) => setNoteBody(event.target.value)} maxLength={2000} placeholder={copy.noteBodyPlaceholder} aria-label={copy.noteBodyPlaceholder} rows={3} required />
                            <div className="flex min-w-0 flex-wrap gap-2">
                              <Select surface={isDark ? 'media' : 'default'} className="min-w-[130px] flex-1" value={noteCategory} onChange={(event) => setNoteCategory(event.target.value as Cs2StudioNoteCategory)} aria-label={copy.noteCategory}>
                                {Object.entries(copy.noteCategories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                              </Select>
                              <Button type="submit">{copy.addNote}</Button>
                            </div>
                          </form>
                          {selectedNotes.length === 0 ? <p className={'rounded-lg border px-3 py-4 text-sm ' + insetClass + ' ' + subtleClass}>{copy.noNotes}</p> : (
                            <ul className="max-h-[300px] space-y-2 overflow-y-auto">
                              {selectedNotes.map((note) => (
                                <li key={note.id} className={'min-w-0 rounded-lg border p-3 ' + insetClass}>
                                  <div className="flex min-w-0 items-start justify-between gap-2">
                                    <div className="min-w-0"><p className={'break-words text-sm font-semibold ' + headingClass}>{note.title}</p><p className={'mt-1 whitespace-pre-wrap break-words text-sm ' + subtleClass}>{note.body}</p></div>
                                    <Button variant={isDark ? 'mediaDanger' : 'secondary'} shape="icon" className="h-8 w-8 shrink-0" aria-label={copy.deleteNote} title={copy.deleteNote} onClick={() => { void removeNote(note); }}><Trash2 size={14} aria-hidden="true" /></Button>
                                  </div>
                                  <button type="button" onClick={() => jumpToEvent(note.tick)} className="mt-2 text-xs font-medium text-brand-600 hover:underline">{formatTickTime(note.tick, selectedRecord)}</button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </section>
                      </div>
                    </>
                  ) : (
                    <div className={'rounded-xl border border-dashed p-6 text-center ' + insetClass}>
                      <p className={'text-sm ' + subtleClass}>{selectedRecord ? copy.noLocalDemos : copy.emptyLibraryHint}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {tab === 'compare' && (
          <section className="min-w-0 space-y-4" aria-labelledby="cs2-studio-compare-heading">
            <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
              <div className="min-w-0"><h2 id="cs2-studio-compare-heading" className={'text-lg font-semibold ' + headingClass}>{copy.compareTitle}</h2><p className={'mt-1 max-w-3xl text-sm ' + subtleClass}>{copy.compareHint}</p></div>
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <label htmlFor="cs2-sync-mode" className={'text-xs font-medium ' + subtleClass}>{copy.syncLabel}</label>
                <Select id="cs2-sync-mode" widthMode="auto" surface={isDark ? 'media' : 'default'} className="h-9 min-w-[180px]" value={syncMode} onChange={(event) => setSyncMode(event.target.value as Cs2StudioSyncMode)}>
                  {Object.entries(copy.syncOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </Select>
                <Button variant={isDark ? 'media' : 'secondary'} shape="icon" aria-label={isPlaying ? copy.pause : copy.play} title={isPlaying ? copy.pause : copy.play} disabled={activeDurationMs <= 0} onClick={() => setIsPlaying((value) => !value)}>{isPlaying ? <Pause size={16} /> : <Play size={16} />}</Button>
              </div>
            </div>
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              {panelRefs.map((reference, index) => (
                <Button key={index} variant={activePanel === index ? 'primary' : isDark ? 'media' : 'secondary'} className="h-9 px-3" onClick={() => setActivePanel(index)} aria-pressed={activePanel === index}>
                  {copy.panel} {index + 1}{reference ? ' · R' + reference.roundNumber : ''}
                </Button>
              ))}
              <span className={'ml-auto text-xs ' + subtleClass}>{Math.floor(elapsedMs / 1000)} s</span>
              <input className="h-2 w-full cursor-pointer accent-brand-600" type="range" min={0} max={activeDurationMs || 0} step={100} value={Math.min(elapsedMs, activeDurationMs)} disabled={activeDurationMs <= 0} onChange={(event) => setPlayhead(Number(event.target.value))} aria-label={copy.activePhase} />
            </div>
            {panelRefs.some((reference) => {
              if (!reference) return false;
              const record = records.find((item) => item.id === reference.matchId);
              const round = record?.rounds.find((item) => item.number === reference.roundNumber);
              return round ? getRoundAnchorTick(round, record?.events ?? [], syncMode).usedFallback : false;
            }) && <p className={'text-xs ' + subtleClass}>{copy.syncFallback}</p>}
            <div className="grid min-w-0 gap-4 lg:grid-cols-2">
              {panelRefs.map((reference, index) => {
                const record = reference ? records.find((item) => item.id === reference.matchId) : undefined;
                const round = record?.rounds.find((item) => item.number === reference?.roundNumber);
                const samples = reference ? sampleDataById[reference.matchId] : undefined;
                return (
                  <div
                    key={index}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => handlePanelDrop(event, index)}
                    className={'min-w-0 rounded-xl border p-3 sm:p-4 ' + (activePanel === index ? 'border-brand-400 ' : '') + (isDark ? 'bg-slate-950' : 'bg-white')}
                    onClick={() => setActivePanel(index)}
                  >
                    <div className="mb-3 flex min-w-0 items-center justify-between gap-2">
                      <h3 className={'min-w-0 truncate text-sm font-semibold ' + headingClass}>{copy.panel} {index + 1}{record && round ? ' · ' + record.mapName + ' · ' + copy.round + ' ' + round.number : ''}</h3>
                      {reference && <Button variant={isDark ? 'media' : 'ghost'} shape="icon" className="h-8 w-8 shrink-0" aria-label={copy.close} title={copy.close} onClick={(event) => { event.stopPropagation(); setPanelReference(index, null); }}><Trash2 size={14} aria-hidden="true" /></Button>}
                    </div>
                    {record && round && samples ? (
                      <CoordinatePlot record={record} samples={samples} round={round} locale={locale} theme={resolvedTheme} elapsedMs={elapsedMs} syncMode={syncMode} isPlaying={isPlaying} showTrails={showTrails} showDensity={showDensity} showRoundOverlay={showRoundOverlay} palette={palette} playbackDurationMs={activeDurationMs} onSetPlaying={setIsPlaying} allowVideoExport={false} drawings={drawingsByMatchId[record.id] ?? []} drawMode={null} drawingColor={drawingColor} drawingWidth={drawingWidth} onDrawingComplete={() => undefined} />
                    ) : (
                      <button type="button" onClick={() => setActivePanel(index)} className={'grid min-h-[280px] w-full place-items-center rounded-lg border border-dashed p-5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ' + (isDark ? 'border-slate-700 bg-slate-900 text-slate-400' : 'border-slate-300 bg-slate-50 text-slate-500')}>
                        <span><Layers2 className="mx-auto mb-2 h-6 w-6" aria-hidden="true" />{copy.panelEmpty}<span className="mt-1 block text-xs">{copy.placeRound}</span></span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {comparisonSourceRecord && <Cs2RoundPicker
              record={comparisonSourceRecord}
              locale={locale}
              theme={resolvedTheme}
              selectedRoundNumber={selectedRoundNumber}
              onSelectRound={(round) => { void openRecord(comparisonSourceRecord, 'replay', round.number); }}
              onAddToCompare={(round) => addRoundToCompare(comparisonSourceRecord, round)}
            />}
            {records.length > 1 && (
              <div className="min-w-0 space-y-2">
                <h3 className={'text-sm font-semibold ' + headingClass}>{copy.libraryTitle}</h3>
                <ul className="flex min-w-0 flex-wrap gap-2">
              {records.map((record) => <li key={record.id}><Button variant={isDark ? 'media' : 'secondary'} className="max-w-full truncate px-3" onClick={() => { setSelectedMatchId(record.id); setSelectedRoundNumber(record.rounds[0]?.number ?? 1); void ensureSampleData(record.id); }}>{record.mapName} · {record.fileName}</Button></li>)}
                </ul>
              </div>
            )}
          </section>
        )}

        {tab === 'finder' && (
          <section className="min-w-0 space-y-4" aria-labelledby="cs2-studio-finder-heading">
            <div>
              <h2 id="cs2-studio-finder-heading" className={'text-lg font-semibold ' + headingClass}>{copy.roundFinderTitle}</h2>
              <p className={'mt-1 text-sm ' + subtleClass}>{copy.roundFinderHint}</p>
            </div>
            {!finderRecord ? (
              <p className={'rounded-xl border border-dashed p-6 text-center text-sm ' + insetClass + ' ' + subtleClass}>{copy.emptyLibraryHint}</p>
            ) : (
              <>
                <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                  <Input
                    surface={isDark ? 'media' : 'default'}
                    value={finderQuery}
                    onChange={(event) => setFinderQuery(event.target.value)}
                    placeholder={copy.roundSearchLabel}
                    aria-label={copy.roundSearchLabel}
                  />
                  <Select
                    surface={isDark ? 'media' : 'default'}
                    value={finderEventType}
                    onChange={(event) => setFinderEventType(event.target.value)}
                    aria-label={copy.eventFilterLabel}
                  >
                    <option value="">{copy.allEvents}</option>
                    {Object.entries(copy.eventLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </Select>
                </div>
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                  <p className={'text-sm ' + subtleClass}>{finderRecord.fileName}</p>
                  <p className={'text-xs tabular-nums ' + subtleClass} role="status">{finderResults.length} {copy.matchingRounds}</p>
                </div>
                {finderResults.length === 0 ? (
                  <p className={'rounded-lg border px-3 py-4 text-sm ' + insetClass + ' ' + subtleClass}>{copy.noMatchingRounds}</p>
                ) : (
                  <ul className="grid min-w-0 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                    {finderResults.map(({ round, events, preview }) => (
                      <li key={round.id} className="min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            void (async () => {
                              await openRecord(finderRecord, 'replay', round.number);
                              if (events[0]) {
                                const rate = getRecordTickRate(finderRecord);
                                if (rate && rate > 0) {
                                  const anchor = getRoundAnchorTick(round, finderRecord.events, syncMode).tick;
                                  setPlayhead(((events[0].tick - anchor) / rate) * 1000);
                                }
                              }
                            })();
                          }}
                          className={'block min-h-[92px] w-full min-w-0 rounded-lg border p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ' + insetClass}
                        >
                          <span className={'block truncate text-sm font-semibold ' + headingClass}>{copy.round} {round.number} · {formatDuration(getRoundDurationMs(round, finderRecord) / 1000, copy.unknown)}</span>
                          {preview ? (
                            <span className={'mt-2 block min-w-0 text-xs ' + subtleClass}>
                              <span className="block truncate font-medium">{copy.eventLabels[preview.type] ?? preview.type}</span>
                              <span className="mt-0.5 block truncate">{[preview.actorName, preview.targetName, preview.weapon].filter(Boolean).join(' · ') || formatTickTime(preview.tick, finderRecord)}</span>
                            </span>
                          ) : <span className={'mt-2 block text-xs ' + subtleClass}>{copy.noEvents}</span>}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </section>
        )}

        {tab === 'statistics' && (
          <section className="min-w-0 space-y-5" aria-labelledby="cs2-studio-statistics-heading">
            <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
              <div className="min-w-0"><h2 id="cs2-studio-statistics-heading" className={'text-lg font-semibold ' + headingClass}>{copy.tabs.statistics}</h2><p className={'mt-1 text-sm ' + subtleClass}>{selectedRecord?.fileName ?? copy.emptyLibraryHint}</p></div>
              <Select widthMode="auto" surface={isDark ? 'media' : 'default'} className="min-w-[220px]" value={selectedMatchId ?? ''} onChange={(event) => {
                const id = event.target.value;
                const record = records.find((item) => item.id === id);
                if (record) void openRecord(record, 'statistics');
              }} aria-label={copy.libraryTitle}>
                <option value="">{copy.libraryTitle}</option>
                {records.map((record) => <option key={record.id} value={record.id}>{record.mapName} · {record.fileName}</option>)}
              </Select>
            </div>
            {!selectedRecord ? (
              <p className={'rounded-xl border border-dashed p-6 text-center text-sm ' + insetClass + ' ' + subtleClass}>{copy.emptyLibraryHint}</p>
            ) : (
              <>
                <dl className="grid min-w-0 grid-cols-2 gap-3 md:grid-cols-4">
                  {[
                    [copy.rounds, String(selectedRecord.rounds.length)],
                    [copy.players, String(selectedRecord.players.length)],
                    [copy.duration, formatDuration(selectedRecord.durationSeconds, copy.unknown)],
                    [copy.sampleCount, selectedRecord.samplesCount.toLocaleString(locale)],
                  ].map(([label, value]) => <div key={label} className={'min-w-0 rounded-lg border p-3 ' + insetClass}><dt className={'truncate text-xs ' + subtleClass}>{label}</dt><dd className={'mt-1 break-words text-lg font-semibold ' + headingClass}>{value}</dd></div>)}
                </dl>
                {selectedRecord.samplesTruncated && <p className={'text-sm ' + subtleClass}>{copy.samplesTruncated}</p>}
                {selectedRecord.eventsTruncated && <p className={'text-sm ' + subtleClass}>{copy.eventsTruncated}</p>}
                {selectedRecord.parseStatus === 'incomplete' && <p className={'text-sm ' + subtleClass}>{copy.incompleteParse}</p>}
                <Cs2Scoreboard record={selectedRecord} locale={locale} theme={resolvedTheme} selectedPlayerId={selectedPlayerId} onSelectPlayer={(id) => setSelectedPlayerId((current) => current === id ? undefined : id)} />
                <div className="min-w-0">
                  <h3 className={'mb-2 text-sm font-semibold ' + headingClass}>{copy.rounds}</h3>
                  <div className="grid min-w-0 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                    {selectedRecord.rounds.map((round) => <button key={round.id} type="button" onClick={() => { setSelectedRoundNumber(round.number); void openRecord(selectedRecord, 'replay', round.number); }} className={'min-w-0 rounded-lg border p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ' + insetClass}>
                      <span className={'block truncate text-sm font-semibold ' + headingClass}>{copy.round} {round.number} · {formatDuration(getRoundDurationMs(round, selectedRecord) / 1000, copy.unknown)}</span>
                      <span className={'mt-1 block text-xs ' + subtleClass}>{round.winnerTeamNumber ? (selectedRecord.teams.find((team) => team.id === round.winnerTeamNumber)?.name ?? copy.unknown) : copy.unknown}</span>
                    </button>)}
                  </div>
                </div>
              </>
            )}
          </section>
        )}

        {tab === 'playlists' && (
          <section className="min-w-0 space-y-4" aria-labelledby="cs2-studio-playlists-heading">
            <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 id="cs2-studio-playlists-heading" className={'text-lg font-semibold ' + headingClass}>{copy.playlistsTitle}</h2>
                <p className={'mt-1 text-sm ' + subtleClass}>{copy.playlistEmpty}</p>
              </div>
              <form className="flex min-w-0 flex-wrap gap-2" onSubmit={createPlaylist}>
                <Input surface={isDark ? 'media' : 'default'} value={playlistName} onChange={(event) => setPlaylistName(event.target.value)} maxLength={60} placeholder={copy.playlistNamePlaceholder} aria-label={copy.playlistNamePlaceholder} required />
                <Button type="submit">{copy.createPlaylist}</Button>
              </form>
            </div>
            {playlists.length === 0 ? (
              <p className={'rounded-xl border border-dashed p-6 text-center text-sm ' + insetClass + ' ' + subtleClass}>{copy.playlistEmpty}</p>
            ) : (
              <>
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <Select surface={isDark ? 'media' : 'default'} className="min-w-[180px] flex-1 sm:flex-none" value={selectedPlaylistId} onChange={(event) => setSelectedPlaylistId(event.target.value)} aria-label={copy.selectPlaylist}>
                    {playlists.map((playlist) => <option key={playlist.id} value={playlist.id}>{playlist.name}</option>)}
                  </Select>
                  {selectedPlaylist && <>
                    <Button variant="primary" disabled={selectedPlaylist.clips.length === 0} onClick={() => { void playPlaylistClip(selectedPlaylist.id, 0); }}>{copy.playPlaylist}</Button>
                    <Button variant={isDark ? 'media' : 'secondary'} onClick={() => exportPlaylist(selectedPlaylist)}>{copy.exportPlaylist}</Button>
                    <Button variant={isDark ? 'mediaDanger' : 'secondary'} onClick={() => {
                      if (window.confirm(`${copy.deletePlaylist}: ${selectedPlaylist.name}?`)) void deletePlaylist(selectedPlaylist);
                    }}>{copy.deletePlaylist}</Button>
                  </>}
                </div>
                {!selectedPlaylist || selectedPlaylist.clips.length === 0 ? (
                  <p className={'rounded-lg border px-3 py-4 text-sm ' + insetClass + ' ' + subtleClass}>{copy.playlistNoClips}</p>
                ) : (
                  <ol className="min-w-0 space-y-2">
                    {selectedPlaylist.clips.map((clip, index) => {
                      const record = records.find((item) => item.id === clip.matchId);
                      const clipRound = record?.rounds.find((item) => item.number === clip.roundNumber);
                      const rate = record ? getRecordTickRate(record) : undefined;
                      const clipSeconds = rate ? Math.max(1, Math.round((clip.endTick - clip.startTick) / rate)) : 10;
                      const isActive = playlistPlayback?.playlistId === selectedPlaylist.id && playlistPlayback.index === index;
                      return (
                        <li key={clip.id} className={'min-w-0 rounded-lg border p-3 ' + (isActive ? 'border-brand-400 ' : '') + insetClass}>
                          <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <p className={'break-words text-sm font-semibold ' + headingClass}>{index + 1}. {record ? `${record.mapName} · ${record.fileName}` : copy.noLocalDemos}</p>
                              <p className={'mt-1 text-xs ' + subtleClass}>{copy.round} {clip.roundNumber} · {record ? `${formatTickTime(clip.startTick, record)} – ${formatTickTime(clip.endTick, record)}` : `${clip.startTick}–${clip.endTick}`}</p>
                            </div>
                            <div className="flex shrink-0 flex-wrap gap-1.5">
                              <Button variant="primary" className="h-8 px-2.5 text-xs" onClick={() => { void playPlaylistClip(selectedPlaylist.id, index); }}>{copy.playClip}</Button>
                              <Button variant={isDark ? 'media' : 'secondary'} shape="icon" className="h-8 w-8" aria-label={copy.moveClipUp} title={copy.moveClipUp} disabled={index === 0 || playlistPlayback?.playlistId === selectedPlaylist.id} onClick={() => movePlaylistClip(selectedPlaylist, index, -1)}>↑</Button>
                              <Button variant={isDark ? 'media' : 'secondary'} shape="icon" className="h-8 w-8" aria-label={copy.moveClipDown} title={copy.moveClipDown} disabled={index === selectedPlaylist.clips.length - 1 || playlistPlayback?.playlistId === selectedPlaylist.id} onClick={() => movePlaylistClip(selectedPlaylist, index, 1)}>↓</Button>
                              <Button variant={isDark ? 'mediaDanger' : 'secondary'} shape="icon" className="h-8 w-8" aria-label={copy.removeClip} title={copy.removeClip} onClick={() => removePlaylistClip(selectedPlaylist, clip.id)}>×</Button>
                            </div>
                          </div>
                          <div className="mt-3 grid min-w-0 gap-2 sm:grid-cols-[160px_minmax(0,1fr)]">
                            <label className={'text-xs ' + subtleClass}>{copy.clipLength}
                              <Input surface={isDark ? 'media' : 'default'} type="number" min={1} max={60} step={1} defaultValue={clipSeconds} disabled={!clipRound || !rate} onBlur={(event) => {
                                const seconds = Number(event.target.value);
                                if (Number.isFinite(seconds) && seconds >= 1 && seconds <= 60) updatePlaylistClipDuration(selectedPlaylist, clip, seconds);
                              }} aria-label={copy.clipLength} className="mt-1" />
                            </label>
                            <label className={'text-xs ' + subtleClass}>{copy.clipComment}
                              <Textarea surface={isDark ? 'media' : 'default'} defaultValue={clip.comment} maxLength={500} rows={1} onBlur={(event) => updatePlaylistClip(selectedPlaylist, clip.id, { comment: event.target.value })} aria-label={copy.clipComment} className="mt-1" />
                            </label>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </>
            )}
          </section>
        )}

        {tab === 'strategy' && <Cs2StrategyBoard locale={locale} theme={resolvedTheme} />}
      </div>

      <div className={'flex min-w-0 flex-wrap items-center justify-between gap-2 border-t px-3 py-2 text-xs sm:px-5 ' + (isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500')}>
        <span className="inline-flex items-center gap-2"><Upload size={13} aria-hidden="true" />{copy.storageNote}</span>
        <span>{copy.localProcessing}{storageUsed ? ' · ' + copy.storageUsed + ': ' + formatBytes(storageUsed) : ''}</span>
      </div>
    </div>
  );
}
