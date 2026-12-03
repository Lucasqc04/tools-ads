'use client';

import { memo, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type WheelEvent as ReactWheelEvent } from 'react';
import type { Cs2DemoRecord, Cs2SampleData, Cs2StudioDrawing, Cs2StudioRound, Cs2StudioSyncMode } from '@/features/cs2-demo-studio/core/types';
import { Button } from '@/components/ui/button';
import { buildPlayerTracks, findTrackPosition, type PlayerTrack } from '@/features/cs2-demo-studio/core/samples';
import { getRoundAnchorTick, getRoundTickAtElapsed } from '@/features/cs2-demo-studio/core/playback';
import { getCs2RadarMap, isPositionOnRadarFloor, radarPixelsToWorld, worldToRadarPixels } from '@/features/cs2-demo-studio/core/maps';
import { getCs2DemoStudioCopy } from '@/data/content/cs2-demo-studio';
import type { AppLocale } from '@/lib/i18n/config';
import { trackEvent, TOOL_ID } from '@/lib/analytics';

type TeamPalette = 'default' | 'monochrome';

type CoordinatePlotProps = {
  record: Cs2DemoRecord;
  samples: Cs2SampleData;
  round: Cs2StudioRound;
  locale: AppLocale;
  theme: 'light' | 'dark';
  elapsedMs: number;
  syncMode: Cs2StudioSyncMode;
  isPlaying: boolean;
  showTrails: boolean;
  showDensity: boolean;
  showRoundOverlay: boolean;
  palette: TeamPalette;
  selectedPlayerId?: string;
  playbackDurationMs: number;
  onSetPlaying: (playing: boolean) => void;
  allowVideoExport?: boolean;
  drawings: Cs2StudioDrawing[];
  drawMode: DrawMode;
  drawingColor: 'brand' | 'accent';
  drawingWidth: number;
  onDrawingComplete: (drawing: Omit<Cs2StudioDrawing, 'id' | 'matchId' | 'mapName' | 'roundNumber' | 'createdAt'>) => void;
};

type PlotView = { zoom: number; panX: number; panY: number };

type Bounds = { minX: number; maxX: number; minY: number; maxY: number };
type DrawMode = 'path' | 'arrow' | null;

const COLORS = {
  brand: 'rgb(29, 103, 214)',
  accent: 'rgb(249, 115, 22)',
  slate: 'rgb(51, 65, 85)',
  slateLight: 'rgb(148, 163, 184)',
  slateDark: 'rgb(30, 41, 59)',
  gridLight: 'rgb(226, 232, 240)',
  gridDark: 'rgb(51, 65, 85)',
  textLight: 'rgb(71, 85, 105)',
  textDark: 'rgb(203, 213, 225)',
  backgroundLight: 'rgb(248, 250, 252)',
  backgroundDark: 'rgb(15, 23, 42)',
  heat: 'rgba(249, 115, 22, 0.09)',
  heatMonochrome: 'rgba(148, 163, 184, 0.11)',
};

const playerTrackCache = new WeakMap<Cs2SampleData, PlayerTrack[]>();

const getCachedPlayerTracks = (record: Cs2DemoRecord, data: Cs2SampleData): PlayerTrack[] => {
  const cached = playerTrackCache.get(data);
  if (cached) return cached;
  const tracks = buildPlayerTracks(record, data);
  playerTrackCache.set(data, tracks);
  return tracks;
};

const rowBounds = (tracks: PlayerTrack[], round: Cs2StudioRound): Bounds | null => {
  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  tracks.forEach((track) => {
    track.samples.forEach((sample) => {
      if (sample.tick < round.startTick || sample.tick > round.endTick) return;
      minX = Math.min(minX, sample.x);
      maxX = Math.max(maxX, sample.x);
      minY = Math.min(minY, sample.y);
      maxY = Math.max(maxY, sample.y);
    });
  });

  if (!Number.isFinite(minX)) return null;
  const padX = Math.max((maxX - minX) * 0.08, 128);
  const padY = Math.max((maxY - minY) * 0.08, 128);
  return { minX: minX - padX, maxX: maxX + padX, minY: minY - padY, maxY: maxY + padY };
};

const getRoundTracks = (tracks: PlayerTrack[], round: Cs2StudioRound): PlayerTrack[] =>
  tracks
    .map((track) => ({
      playerIndex: track.playerIndex,
      samples: samplesInRange(track.samples, round.startTick, round.endTick),
    }))
    .filter((track) => track.samples.length > 0);

const getRoundOverlayTracks = (
  tracks: PlayerTrack[],
  rounds: Cs2StudioRound[],
  selectedRoundNumber: number,
  radarMap: ReturnType<typeof getCs2RadarMap>,
): PlayerTrack[] => {
  if (!radarMap) return [];

  const overlays: PlayerTrack[] = [];
  rounds.forEach((otherRound) => {
    if (otherRound.number === selectedRoundNumber) return;

    tracks.forEach((track) => {
      const samples = samplesInRange(track.samples, otherRound.startTick, otherRound.endTick);
      let segment: PlayerTrack['samples'] = [];
      const saveSegment = () => {
        if (segment.length >= 2) {
          const step = Math.max(1, Math.ceil(segment.length / 96));
          const reduced = segment.filter((_, index) => index % step === 0);
          if (reduced[reduced.length - 1] !== segment[segment.length - 1]) reduced.push(segment[segment.length - 1]!);
          overlays.push({ playerIndex: track.playerIndex, samples: reduced });
        }
        segment = [];
      };

      samples.forEach((sample) => {
        if (!sample.alive || !isPositionOnRadarFloor(radarMap, sample.z)) {
          saveSegment();
          return;
        }
        segment.push(sample);
      });
      saveSegment();
    });
  });
  return overlays;
};

const samplesInRange = (samples: PlayerTrack['samples'], startTick: number, endTick: number) => {
  let low = 0;
  let high = samples.length;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (samples[middle]!.tick < startTick) low = middle + 1;
    else high = middle;
  }
  const start = low;
  high = samples.length;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (samples[middle]!.tick <= endTick) low = middle + 1;
    else high = middle;
  }
  return samples.slice(start, low);
};

const getCoordinateMapper = (bounds: Bounds, width: number, height: number, view: PlotView) => {
  const padding = { left: 48, right: 18, top: 18, bottom: 40 };
  const plotWidth = Math.max(1, width - padding.left - padding.right);
  const plotHeight = Math.max(1, height - padding.top - padding.bottom);
  const scale = Math.min(plotWidth / (bounds.maxX - bounds.minX), plotHeight / (bounds.maxY - bounds.minY)) * view.zoom;
  const centerX = (bounds.minX + bounds.maxX) / 2;
  const centerY = (bounds.minY + bounds.maxY) / 2;
  const originX = padding.left + plotWidth / 2 + view.panX;
  const originY = padding.top + plotHeight / 2 + view.panY;

  return {
    padding,
    plotWidth,
    plotHeight,
    map: (x: number, y: number): [number, number] => [originX + (x - centerX) * scale, originY - (y - centerY) * scale],
  };
};

const drawPlayer = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  isTerrorist: boolean,
  isSelected: boolean,
  size: number,
) => {
  context.beginPath();
  if (isTerrorist) {
    context.moveTo(x, y - size);
    context.lineTo(x + size, y + size * 0.82);
    context.lineTo(x - size, y + size * 0.82);
    context.closePath();
  } else {
    context.arc(x, y, size * 0.8, 0, Math.PI * 2);
  }
  context.fillStyle = color;
  context.fill();
  context.lineWidth = isSelected ? 2.5 : 1.5;
  context.strokeStyle = isSelected ? COLORS.backgroundLight : 'rgba(255,255,255,0.88)';
  context.stroke();
};

function CoordinatePlotComponent({
  record,
  samples,
  round,
  locale,
  theme,
  elapsedMs,
  syncMode,
  isPlaying,
  showTrails,
  showDensity,
  showRoundOverlay,
  palette,
  selectedPlayerId,
  playbackDurationMs,
  onSetPlaying,
  allowVideoExport = true,
  drawings,
  drawMode,
  drawingColor,
  drawingWidth,
  onDrawingComplete,
}: CoordinatePlotProps) {
  const copy = getCs2DemoStudioCopy(locale);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const densityCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mapImageRef = useRef<HTMLImageElement | null>(null);
  const densityCacheKeyRef = useRef('');
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const draftDrawingRef = useRef<Array<{ x: number; y: number }>>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const exportMountedRef = useRef(true);
  const exportStartElapsedRef = useRef(0);
  const exportCancelledRef = useRef(false);
  const [view, setView] = useState<PlotView>({ zoom: 1, panX: 0, panY: 0 });
  const [mapAssetState, setMapAssetState] = useState<'loading' | 'ready' | 'failed' | 'unsupported'>('loading');
  const [videoExporting, setVideoExporting] = useState(false);
  const [videoExportProgress, setVideoExportProgress] = useState(0);
  const [videoExportMessage, setVideoExportMessage] = useState('');
  const radarMap = useMemo(() => getCs2RadarMap(record.mapName), [record.mapName]);
  const tracks = useMemo(() => getCachedPlayerTracks(record, samples), [record, samples]);
  const roundTracks = useMemo(() => getRoundTracks(tracks, round), [tracks, round]);
  const roundOverlayTracks = useMemo(
    () => showRoundOverlay ? getRoundOverlayTracks(tracks, record.rounds, round.number, radarMap) : [],
    [radarMap, record.rounds, round.number, showRoundOverlay, tracks],
  );
  const bounds = useMemo(() => rowBounds(roundTracks, round), [roundTracks, round]);
  const playerIndexById = useMemo(
    () => new Map(record.players.map((player, index) => [player.id, index])),
    [record.players],
  );
  const selectedPlayerIndex = selectedPlayerId ? playerIndexById.get(selectedPlayerId) : undefined;
  const roundSampleCount = roundTracks.reduce((sum, track) => sum + track.samples.length, 0);
  const roundEvents = useMemo(() => record.events.filter((event) => event.roundNumber === round.number), [record.events, round.number]);
  const detonationEvents = useMemo(
    () => roundEvents.filter((event) => event.type === 'grenade_detonated' && event.x !== undefined && event.y !== undefined),
    [roundEvents],
  );
  const estimatedRate = record.tickRate ?? (
    record.durationSeconds && record.durationTicks > 0 ? record.durationTicks / record.durationSeconds : undefined
  );

  const stopVideoExport = useCallback((cancelled: boolean) => {
    exportCancelledRef.current = cancelled;
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    onSetPlaying(false);
  }, [onSetPlaying]);

  const startVideoExport = useCallback(() => {
    const canvas = canvasRef.current;
    const remainingMs = playbackDurationMs - elapsedMs;
    if (!canvas || !allowVideoExport || remainingMs <= 0) {
      setVideoExportMessage(copy.videoExportRestart);
      return;
    }
    if (typeof MediaRecorder === 'undefined' || typeof canvas.captureStream !== 'function') {
      setVideoExportMessage(copy.videoExportUnsupported);
      trackEvent('tool_error', { tool: TOOL_ID.cs2DemoStudio, locale, error_type: 'unsupported_format' });
      return;
    }

    const mimeType = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']
      .find((type) => MediaRecorder.isTypeSupported(type));
    if (!mimeType) {
      setVideoExportMessage(copy.videoExportUnsupported);
      trackEvent('tool_error', { tool: TOOL_ID.cs2DemoStudio, locale, error_type: 'unsupported_format' });
      return;
    }

    const stream = canvas.captureStream(30);
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, { mimeType });
    } catch {
      stream.getTracks().forEach((track) => track.stop());
      setVideoExportMessage(copy.videoExportUnsupported);
      trackEvent('tool_error', { tool: TOOL_ID.cs2DemoStudio, locale, error_type: 'unsupported_format' });
      return;
    }

    const chunks: BlobPart[] = [];
    exportCancelledRef.current = false;
    exportStartElapsedRef.current = elapsedMs;
    mediaRecorderRef.current = recorder;
    mediaStreamRef.current = stream;
    setVideoExporting(true);
    setVideoExportProgress(0);
    setVideoExportMessage(copy.videoExporting);

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onerror = () => {
      setVideoExportMessage(copy.videoExportFailed);
      stopVideoExport(true);
    };
    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
      mediaRecorderRef.current = null;
      if (!exportMountedRef.current) return;
      setVideoExporting(false);
      const cancelled = exportCancelledRef.current;
      if (!cancelled && chunks.length > 0) {
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const safeMap = record.mapName.toLocaleLowerCase('en').replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') || 'map';
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `cs2-${safeMap}-round-${round.number}.webm`;
        anchor.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        setVideoExportProgress(100);
        setVideoExportMessage(copy.videoExportComplete);
        trackEvent('result_downloaded', { tool: TOOL_ID.cs2DemoStudio, locale, format: 'webm' });
      } else if (cancelled) {
        setVideoExportMessage(copy.videoExportCancelled);
      } else {
        setVideoExportMessage(copy.videoExportFailed);
        trackEvent('tool_error', { tool: TOOL_ID.cs2DemoStudio, locale, error_type: 'processing_failed' });
      }
    };

    try {
      recorder.start(250);
      onSetPlaying(true);
    } catch {
      stream.getTracks().forEach((track) => track.stop());
      mediaRecorderRef.current = null;
      mediaStreamRef.current = null;
      setVideoExporting(false);
      setVideoExportMessage(copy.videoExportFailed);
      trackEvent('tool_error', { tool: TOOL_ID.cs2DemoStudio, locale, error_type: 'processing_failed' });
    }
  }, [allowVideoExport, copy.videoExportCancelled, copy.videoExportComplete, copy.videoExportFailed, copy.videoExportRestart, copy.videoExportUnsupported, copy.videoExporting, elapsedMs, locale, onSetPlaying, playbackDurationMs, record.mapName, round.number, stopVideoExport]);

  const exportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) {
        setVideoExportMessage(copy.imageExportFailed);
        return;
      }
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `cs2-${record.mapName.toLocaleLowerCase('en').replace(/[^a-z0-9-]+/g, '-')}-round-${round.number}.png`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setVideoExportMessage(copy.imageExportComplete);
      trackEvent('result_downloaded', { tool: TOOL_ID.cs2DemoStudio, locale, format: 'png' });
    }, 'image/png');
  };

  useEffect(() => {
    exportMountedRef.current = true;
    return () => {
      exportMountedRef.current = false;
      exportCancelledRef.current = true;
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== 'inactive') recorder.stop();
      mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    if (!videoExporting) return;
    const elapsed = Math.max(0, elapsedMs - exportStartElapsedRef.current);
    const duration = Math.max(1, playbackDurationMs - exportStartElapsedRef.current);
    setVideoExportProgress(Math.min(100, Math.round((elapsed / duration) * 100)));
    if (elapsedMs >= playbackDurationMs - 1) stopVideoExport(false);
  }, [elapsedMs, playbackDurationMs, stopVideoExport, videoExporting]);

  useEffect(() => {
    mapImageRef.current = null;
    if (!radarMap) {
      setMapAssetState('unsupported');
      return;
    }

    let active = true;
    const image = new Image();
    setMapAssetState('loading');
    image.onload = () => {
      if (!active) return;
      mapImageRef.current = image;
      setMapAssetState('ready');
    };
    image.onerror = () => {
      if (active) setMapAssetState('failed');
    };
    image.src = theme === 'dark' ? radarMap.darkAsset : radarMap.lightAsset;
    return () => {
      active = false;
      image.onload = null;
      image.onerror = null;
    };
  }, [radarMap, theme]);

  const renderPlot = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !container || !context) return;

    const ratio = Math.max(1, window.devicePixelRatio || 1);
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(280, container.clientHeight);
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.fillStyle = theme === 'dark' ? COLORS.backgroundDark : COLORS.backgroundLight;
    context.fillRect(0, 0, width, height);

    if (!radarMap && !bounds) {
      context.fillStyle = theme === 'dark' ? COLORS.textDark : COLORS.textLight;
      context.font = '14px system-ui, sans-serif';
      context.textAlign = 'center';
      context.fillText(copy.emptyLibraryHint, width / 2, height / 2);
      return;
    }

    let mapPoint: (x: number, y: number) => [number, number] | null;
    let padding: { left: number; top: number };
    let clippedToMap = false;

    if (radarMap) {
      if (mapAssetState !== 'ready' || !mapImageRef.current) {
        context.fillStyle = theme === 'dark' ? COLORS.textDark : COLORS.textLight;
        context.font = '14px system-ui, sans-serif';
        context.textAlign = 'center';
        context.fillText(mapAssetState === 'failed' ? copy.mapAssetFailed : copy.mapAssetLoading, width / 2, height / 2);
        return;
      }

      const mapSize = Math.max(1, Math.min(width - 24, height - 48) * view.zoom);
      const mapLeft = (width - mapSize) / 2 + view.panX;
      const mapTop = (height - mapSize) / 2 + view.panY;
      context.drawImage(mapImageRef.current, mapLeft, mapTop, mapSize, mapSize);
      context.save();
      context.beginPath();
      context.rect(mapLeft, mapTop, mapSize, mapSize);
      context.clip();
      clippedToMap = true;
      mapPoint = (x, y) => {
        const [radarX, radarY] = worldToRadarPixels(radarMap, x, y);
        if (radarX < 0 || radarY < 0 || radarX > radarMap.radarSize || radarY > radarMap.radarSize) return null;
        return [mapLeft + (radarX / radarMap.radarSize) * mapSize, mapTop + (radarY / radarMap.radarSize) * mapSize];
      };
      padding = { left: mapLeft, top: mapTop };

      const renderDrawing = (points: Array<{ x: number; y: number }>, kind: 'path' | 'arrow', color: 'brand' | 'accent', lineWidth: number) => {
        if (points.length < 2) return;
        context.beginPath();
        let started = false;
        let firstPoint: [number, number] | null = null;
        let lastPoint: [number, number] | null = null;
        points.forEach((position) => {
          const point = mapPoint(position.x, position.y);
          if (!point) {
            started = false;
            return;
          }
          if (!firstPoint) firstPoint = point;
          if (!started) context.moveTo(point[0], point[1]);
          else context.lineTo(point[0], point[1]);
          lastPoint = point;
          started = true;
        });
        context.strokeStyle = color === 'brand' ? COLORS.brand : COLORS.accent;
        context.globalAlpha = 0.9;
        context.lineWidth = lineWidth;
        context.lineCap = 'round';
        context.lineJoin = 'round';
        context.stroke();
        if (kind === 'arrow' && firstPoint && lastPoint) {
          const angle = Math.atan2(lastPoint[1] - firstPoint[1], lastPoint[0] - firstPoint[0]);
          const head = Math.max(8, lineWidth * 3);
          context.beginPath();
          context.moveTo(lastPoint[0], lastPoint[1]);
          context.lineTo(lastPoint[0] - head * Math.cos(angle - Math.PI / 6), lastPoint[1] - head * Math.sin(angle - Math.PI / 6));
          context.moveTo(lastPoint[0], lastPoint[1]);
          context.lineTo(lastPoint[0] - head * Math.cos(angle + Math.PI / 6), lastPoint[1] - head * Math.sin(angle + Math.PI / 6));
          context.stroke();
        }
        context.globalAlpha = 1;
      };
      drawings.filter((drawing) => drawing.matchId === record.id && drawing.mapName === record.mapName && drawing.roundNumber === round.number)
        .forEach((drawing) => renderDrawing(drawing.points, drawing.kind, drawing.color, drawing.width));
      if (draftDrawingRef.current.length > 1 && drawMode) renderDrawing(draftDrawingRef.current, drawMode, drawingColor, drawingWidth);

      if (showRoundOverlay) {
        roundOverlayTracks.forEach((track) => {
          const segment = track.samples;
          const isT = segment[segment.length - 1]!.teamNumber === 2;
          context.beginPath();
          let hasStart = false;
          segment.forEach((sample) => {
            const point = mapPoint(sample.x, sample.y);
            if (!point) {
              hasStart = false;
              return;
            }
            if (!hasStart) context.moveTo(point[0], point[1]);
            else context.lineTo(point[0], point[1]);
            hasStart = true;
          });
          context.strokeStyle = palette === 'monochrome'
            ? (isT ? COLORS.slateLight : COLORS.slate)
            : (isT ? COLORS.accent : COLORS.brand);
          context.globalAlpha = 0.24;
          context.lineWidth = 1.25;
          context.setLineDash([3, 4]);
          context.stroke();
          context.setLineDash([]);
          context.globalAlpha = 1;
        });
      }
    } else {
      const mapper = getCoordinateMapper(bounds!, width, height, view);
      const { padding: plotPadding, plotWidth, plotHeight } = mapper;
      padding = plotPadding;
      mapPoint = (x, y) => mapper.map(x, y);
      context.strokeStyle = theme === 'dark' ? COLORS.gridDark : COLORS.gridLight;
      context.lineWidth = 1;
      context.font = '10px system-ui, sans-serif';
      context.fillStyle = theme === 'dark' ? COLORS.textDark : COLORS.textLight;
      context.textAlign = 'center';
      context.textBaseline = 'middle';

      for (let step = 0; step <= 4; step += 1) {
        const fraction = step / 4;
        const x = plotPadding.left + fraction * plotWidth;
        const y = plotPadding.top + fraction * plotHeight;
        context.beginPath();
        context.moveTo(x, plotPadding.top);
        context.lineTo(x, plotPadding.top + plotHeight);
        context.stroke();
        context.beginPath();
        context.moveTo(plotPadding.left, y);
        context.lineTo(plotPadding.left + plotWidth, y);
        context.stroke();
        context.fillText(String(Math.round(bounds!.minX + fraction * (bounds!.maxX - bounds!.minX))), x, height - 19);
        context.fillText(String(Math.round(bounds!.maxY - fraction * (bounds!.maxY - bounds!.minY))), 23, y);
      }
    }

    if (showDensity) {
      const cacheKey = `${record.id}:${round.number}:${radarMap?.id ?? 'coordinates'}:${canvas.width}:${canvas.height}:${palette}:${view.zoom}:${view.panX}:${view.panY}:${theme}`;
      if (!densityCanvasRef.current || densityCanvasRef.current.width !== canvas.width || densityCanvasRef.current.height !== canvas.height) {
        const densityLayer = document.createElement('canvas');
        densityLayer.width = canvas.width;
        densityLayer.height = canvas.height;
        densityCanvasRef.current = densityLayer;
        densityCacheKeyRef.current = '';
      }
      const densityLayer = densityCanvasRef.current;
      const densityContext = densityLayer.getContext('2d');
      if (densityContext) {
        if (densityCacheKeyRef.current !== cacheKey) {
          densityContext.setTransform(ratio, 0, 0, ratio, 0, 0);
          densityContext.clearRect(0, 0, width, height);
          densityContext.save();
          if (radarMap) {
            densityContext.beginPath();
            densityContext.rect(padding.left, padding.top, Math.min(width - 24, height - 48) * view.zoom, Math.min(width - 24, height - 48) * view.zoom);
            densityContext.clip();
          }
          densityContext.fillStyle = palette === 'monochrome' ? COLORS.heatMonochrome : COLORS.heat;
          roundTracks.forEach((track) => track.samples.forEach((sample) => {
            if (radarMap && !isPositionOnRadarFloor(radarMap, sample.z)) return;
            const point = mapPoint(sample.x, sample.y);
            if (!point) return;
            const [x, y] = point;
            densityContext.beginPath();
            densityContext.arc(x, y, 7, 0, Math.PI * 2);
            densityContext.fill();
          }));
          densityContext.restore();
          densityCacheKeyRef.current = cacheKey;
        }
        context.drawImage(densityLayer, 0, 0, width, height);
      }
    } else densityCacheKeyRef.current = '';

    const anchor = getRoundAnchorTick(round, record.events, syncMode).tick;
    const rate = estimatedRate ?? 0;
    const currentTick = getRoundTickAtElapsed(round, record.events, syncMode, elapsedMs, rate);
    const trailTicks = rate > 0 ? rate * 5 : 0;
    if (showTrails) {
      roundTracks.forEach((track) => {
        const player = record.players[track.playerIndex];
        const trail = samplesInRange(track.samples, currentTick - trailTicks, currentTick).filter((sample) =>
          sample.alive && (!radarMap || isPositionOnRadarFloor(radarMap, sample.z)));
        if (trail.length < 2) return;
        const isT = trail[trail.length - 1]!.teamNumber === 2;
        const color = palette === 'monochrome' ? (isT ? COLORS.slateLight : COLORS.slate) : (isT ? COLORS.accent : COLORS.brand);
        context.beginPath();
        let hasTrailStart = false;
        trail.forEach((sample) => {
          const point = mapPoint(sample.x, sample.y);
          if (!point) {
            hasTrailStart = false;
            return;
          }
          if (!hasTrailStart) context.moveTo(point[0], point[1]);
          else context.lineTo(point[0], point[1]);
          hasTrailStart = true;
        });
        context.strokeStyle = color;
        context.globalAlpha = player?.id === selectedPlayerId ? 0.78 : 0.38;
        context.lineWidth = player?.id === selectedPlayerId ? 2.5 : 1.5;
        context.stroke();
        context.globalAlpha = 1;
      });
    }

    roundTracks.forEach((track) => {
      const position = findTrackPosition(track.samples, currentTick);
      if (!position) return;
      if (radarMap && !isPositionOnRadarFloor(radarMap, position.z)) return;
      const player = record.players[track.playerIndex];
      const point = mapPoint(position.x, position.y);
      if (!point) return;
      const [x, y] = point;
      const isT = position.teamNumber === 2;
      const color = palette === 'monochrome' ? (isT ? COLORS.slateLight : COLORS.slate) : (isT ? COLORS.accent : COLORS.brand);
      const isSelected = player?.id === selectedPlayerId;
      drawPlayer(context, x, y, color, isT, isSelected, isSelected ? 9 : 7);

      if (player) {
        const label = player.name.slice(0, 18);
        context.font = isSelected ? '600 11px system-ui, sans-serif' : '10px system-ui, sans-serif';
        context.lineWidth = 3;
        context.strokeStyle = theme === 'dark' ? 'rgba(15,23,42,0.95)' : 'rgba(248,250,252,0.95)';
        context.textAlign = 'left';
        context.textBaseline = 'middle';
        context.strokeText(label, x + 11, y, 92);
        context.fillStyle = theme === 'dark' ? COLORS.textDark : COLORS.textLight;
        context.fillText(label, x + 11, y, 92);
      }
    });

    detonationEvents.forEach((event) => {
        if (radarMap && event.z !== undefined && !isPositionOnRadarFloor(radarMap, event.z)) return;
        const point = mapPoint(event.x!, event.y!);
        if (!point) return;
        const [x, y] = point;
        context.beginPath();
        context.arc(x, y, 5, 0, Math.PI * 2);
        context.strokeStyle = theme === 'dark' ? COLORS.textDark : COLORS.textLight;
        context.lineWidth = 1.5;
        context.stroke();
    });

    if (clippedToMap) context.restore();

    context.fillStyle = theme === 'dark' ? COLORS.textDark : COLORS.textLight;
    context.font = '11px system-ui, sans-serif';
    context.textAlign = 'right';
    context.fillText(`tick ${Math.round(currentTick)} · z ${selectedPlayerIndex === undefined ? '—' : Math.round(findTrackPosition(roundTracks.find((track) => track.playerIndex === selectedPlayerIndex)?.samples ?? [], currentTick)?.z ?? 0)}`, width - 12, 13);
    context.textAlign = 'left';
    context.fillText(`+${Math.max(0, Math.round(currentTick - anchor))} ticks`, padding.left, height - 5);
  }, [bounds, copy.emptyLibraryHint, copy.mapAssetFailed, copy.mapAssetLoading, detonationEvents, drawMode, drawingColor, drawingWidth, drawings, elapsedMs, estimatedRate, mapAssetState, palette, radarMap, record.events, record.id, record.mapName, record.players, round, roundOverlayTracks, roundTracks, selectedPlayerId, selectedPlayerIndex, showDensity, showRoundOverlay, showTrails, syncMode, theme, view]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let animationFrame = 0;
    let lastDraw = 0;
    const render = (now: number) => {
      if (now - lastDraw > 30 || !isPlaying) {
        renderPlot();
        lastDraw = now;
      }
      if (isPlaying) animationFrame = window.requestAnimationFrame(render);
    };
    animationFrame = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(animationFrame);
  }, [isPlaying, renderPlot]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => renderPlot());
    observer.observe(container);
    return () => observer.disconnect();
  }, [renderPlot]);

  const handleWheel = (event: ReactWheelEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    const canvas = canvasRef.current;
    const rect = canvas?.getBoundingClientRect();
    if (!rect) return;
    const ratio = event.deltaY > 0 ? 0.88 : 1.12;
    const zoom = Math.min(8, Math.max(0.5, view.zoom * ratio));
    const factor = zoom / view.zoom - 1;
    const cursorX = event.clientX - rect.left - rect.width / 2;
    const cursorY = event.clientY - rect.top - rect.height / 2;
    setView({ zoom, panX: view.panX - cursorX * factor, panY: view.panY - cursorY * factor });
  };

  const getWorldPoint = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!radarMap || mapAssetState !== 'ready' || !canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mapSize = Math.max(1, Math.min(width - 24, height - 48) * view.zoom);
    const mapLeft = (width - mapSize) / 2 + view.panX;
    const mapTop = (height - mapSize) / 2 + view.panY;
    const radarX = ((event.clientX - rect.left - mapLeft) / mapSize) * radarMap.radarSize;
    const radarY = ((event.clientY - rect.top - mapTop) / mapSize) * radarMap.radarSize;
    if (radarX < 0 || radarY < 0 || radarX > radarMap.radarSize || radarY > radarMap.radarSize) return null;
    const [x, y] = radarPixelsToWorld(radarMap, radarX, radarY);
    return { x, y };
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (drawMode) {
      event.preventDefault();
      const point = getWorldPoint(event);
      if (!point) return;
      draftDrawingRef.current = [point];
      event.currentTarget.setPointerCapture(event.pointerId);
      renderPlot();
      return;
    }
    dragRef.current = { x: event.clientX, y: event.clientY, panX: view.panX, panY: view.panY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (draftDrawingRef.current.length > 0) {
      const point = getWorldPoint(event);
      if (!point) return;
      const points = draftDrawingRef.current;
      const previous = points[points.length - 1]!;
      if (Math.hypot(point.x - previous.x, point.y - previous.y) >= 12) {
        if (points.length < 256) points.push(point);
        else points[points.length - 1] = point;
        renderPlot();
      }
      return;
    }
    if (!dragRef.current) return;
    setView((current) => ({
      ...current,
      panX: dragRef.current!.panX + event.clientX - dragRef.current!.x,
      panY: dragRef.current!.panY + event.clientY - dragRef.current!.y,
    }));
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    dragRef.current = null;
    if (draftDrawingRef.current.length > 0 && drawMode) {
      const points = draftDrawingRef.current;
      const finalPoint = getWorldPoint(event);
      if (finalPoint && Math.hypot(finalPoint.x - points[points.length - 1]!.x, finalPoint.y - points[points.length - 1]!.y) > 1 && points.length < 256) points.push(finalPoint);
      draftDrawingRef.current = [];
      if (points.length >= 2) onDrawingComplete({ kind: drawMode, points: [...points], color: drawingColor, width: drawingWidth });
      renderPlot();
    }
  };

  const handlePointerCancel = () => {
    dragRef.current = null;
    draftDrawingRef.current = [];
    renderPlot();
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLCanvasElement>) => {
    const panStep = 32;
    if (event.key === 'ArrowLeft') setView((current) => ({ ...current, panX: current.panX - panStep }));
    else if (event.key === 'ArrowRight') setView((current) => ({ ...current, panX: current.panX + panStep }));
    else if (event.key === 'ArrowUp') setView((current) => ({ ...current, panY: current.panY - panStep }));
    else if (event.key === 'ArrowDown') setView((current) => ({ ...current, panY: current.panY + panStep }));
    else if (event.key === '+' || event.key === '=') setView((current) => ({ ...current, zoom: Math.min(8, current.zoom * 1.15) }));
    else if (event.key === '-') setView((current) => ({ ...current, zoom: Math.max(0.5, current.zoom / 1.15) }));
    else return;
    event.preventDefault();
  };

  return (
    <div className="min-w-0 space-y-1.5">
      <div ref={containerRef} className={`relative h-[340px] min-w-0 overflow-hidden rounded-lg border sm:h-[420px] ${theme === 'dark' ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-slate-50'}`}>
        <canvas
          ref={canvasRef}
          aria-label={`${copy.coordinatesTitle}: ${record.mapName}, round ${round.number}`}
          aria-description={copy.coordinatesNotice}
          tabIndex={0}
          className={'block h-full w-full touch-none ' + (drawMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing')}
          onKeyDown={handleKeyDown}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        />
        {radarMap && <div className={`pointer-events-none absolute left-2 top-2 rounded px-2 py-1 text-[11px] font-semibold ${theme === 'dark' ? 'bg-slate-950/85 text-slate-200' : 'bg-white/90 text-slate-700'}`}>
          {copy.radarTitle} · {radarMap.name}
        </div>}
        {radarMap && <button type="button" className={`absolute right-2 top-2 rounded px-2 py-1 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${theme === 'dark' ? 'bg-slate-950/90 text-slate-200 hover:bg-slate-800' : 'bg-white/95 text-slate-700 hover:bg-slate-100'}`} onClick={() => setView({ zoom: 1, panX: 0, panY: 0 })}>
          {copy.resetMapView}
        </button>}
        <div className={`pointer-events-none absolute bottom-2 right-3 rounded px-2 py-1 text-[10px] ${theme === 'dark' ? 'bg-slate-950/85 text-slate-300' : 'bg-white/85 text-slate-500'}`}>
          {copy.heatmapSamples}: {roundSampleCount}
        </div>
      </div>
      {allowVideoExport && <div className="flex min-w-0 flex-wrap items-center gap-2">
        <Button variant={theme === 'dark' ? 'media' : 'secondary'} className="h-8 px-2.5 text-xs" onClick={exportPng}>{copy.exportPng}</Button>
        <Button variant={theme === 'dark' ? 'media' : 'secondary'} className="h-8 px-2.5 text-xs" disabled={!videoExporting && playbackDurationMs <= elapsedMs} onClick={videoExporting ? () => stopVideoExport(true) : startVideoExport}>
          {videoExporting ? copy.cancelVideoExport : copy.exportWebm}
        </Button>
        {videoExporting && <progress className="h-2 min-w-[80px] max-w-[180px] flex-1 accent-brand-600" max={100} value={videoExportProgress} aria-label={copy.videoExporting} />}
        {videoExportMessage && <span className={`min-w-0 text-xs ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`} aria-live="polite">{videoExportMessage}</span>}
        <p className={`basis-full text-xs leading-5 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{copy.videoExportNote}</p>
      </div>}
      {radarMap ? (
        <div className={`space-y-1 text-xs leading-5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
          <p>{copy.mapCalibrationNotice}</p>
          {radarMap.upperFloorMinZ !== undefined && <p>{copy.mapFloorNotice}</p>}
          <a className="inline-block underline decoration-slate-400 underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" href="https://github.com/setposgg/cs2-minimaps" target="_blank" rel="noreferrer">{copy.mapAttribution}</a>
        </div>
      ) : (
        <p className={`text-xs leading-5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
          {copy.mapUnsupportedNotice.replace('{map}', record.mapName)}
        </p>
      )}
    </div>
  );
}

export const CoordinatePlot = memo(CoordinatePlotComponent);
