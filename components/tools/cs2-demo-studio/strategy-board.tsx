'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { getCs2DemoStudioCopy } from '@/data/content/cs2-demo-studio';
import { getCs2RadarMaps, radarPixelsToWorld, worldToRadarPixels } from '@/features/cs2-demo-studio/core/maps';
import { deleteCs2StudioStrategy, listCs2StudioStrategies, saveCs2StudioStrategy } from '@/features/cs2-demo-studio/core/storage';
import type { Cs2StudioStrategy } from '@/features/cs2-demo-studio/core/types';
import type { AppLocale } from '@/lib/i18n/config';

type Props = { locale: AppLocale; theme: 'light' | 'dark' };

const createId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

const createEmptyStrategy = (name: string): Cs2StudioStrategy => ({
  id: createId(), name: '', mapId: 'mirage', side: 3,
  players: Array.from({ length: 5 }, (_, index) => ({ slot: index + 1, name: `${name} ${index + 1}`, role: '' })),
  routes: [], notes: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
});

export function Cs2StrategyBoard({ locale, theme }: Props) {
  const copy = getCs2DemoStudioCopy(locale);
  const maps = useMemo(() => getCs2RadarMaps(), []);
  const [strategies, setStrategies] = useState<Cs2StudioStrategy[]>([]);
  const [strategy, setStrategy] = useState<Cs2StudioStrategy>(() => createEmptyStrategy(copy.strategyPlayer));
  const [selectedStrategyId, setSelectedStrategyId] = useState('');
  const [activeSlot, setActiveSlot] = useState(1);
  const [routeMode, setRouteMode] = useState(false);
  const [draftRoute, setDraftRoute] = useState<Array<{ x: number; y: number }>>([]);
  const [message, setMessage] = useState('');
  const svgRef = useRef<SVGSVGElement>(null);
  const draggedSlotRef = useRef<number | null>(null);
  const isDark = theme === 'dark';
  const muted = isDark ? 'text-slate-400' : 'text-slate-500';
  const heading = isDark ? 'text-slate-100' : 'text-slate-900';
  const inset = isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-slate-50';
  const radarMap = maps.find((map) => map.id === strategy.mapId) ?? maps[0]!;
  const isSaved = strategies.some((item) => item.id === strategy.id);

  useEffect(() => {
    let active = true;
    void listCs2StudioStrategies().then((items) => {
      if (!active) return;
      setStrategies(items);
      if (items[0]) {
        setStrategy(items[0]);
        setSelectedStrategyId(items[0].id);
      }
    }).catch(() => { if (active) setMessage(copy.strategyError); });
    return () => { active = false; };
  }, [copy.strategyError]);

  const pointFromEvent = (event: ReactPointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const radarX = ((event.clientX - rect.left) / rect.width) * radarMap.radarSize;
    const radarY = ((event.clientY - rect.top) / rect.height) * radarMap.radarSize;
    return radarPixelsToWorld(radarMap, radarX, radarY);
  };

  const movePlayer = (slot: number, x: number, y: number) => {
    setStrategy((current) => ({
      ...current,
      players: current.players.map((player) => player.slot === slot ? { ...player, x, y } : player),
    }));
  };

  const onMapPointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (draggedSlotRef.current === null) return;
    const [x, y] = pointFromEvent(event);
    movePlayer(draggedSlotRef.current, x, y);
  };

  const onMapPointerUp = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (draggedSlotRef.current !== null) {
      draggedSlotRef.current = null;
      return;
    }
    const [x, y] = pointFromEvent(event);
    if (routeMode) setDraftRoute((points) => points.length < 256 ? [...points, { x, y }] : points);
    else movePlayer(activeSlot, x, y);
  };

  const updatePlayer = (slot: number, patch: Partial<Cs2StudioStrategy['players'][number]>) => {
    setStrategy((current) => ({
      ...current,
      players: current.players.map((player) => player.slot === slot ? { ...player, ...patch } : player),
    }));
  };

  const saveStrategy = async () => {
    if (!strategy.name.trim()) {
      setMessage(copy.strategyError);
      return;
    }
    try {
      const saved = { ...strategy, name: strategy.name.trim().slice(0, 80), updatedAt: new Date().toISOString() };
      await saveCs2StudioStrategy(saved);
      setStrategy(saved);
      setStrategies((current) => [saved, ...current.filter((item) => item.id !== saved.id)]);
      setSelectedStrategyId(saved.id);
      setMessage(copy.strategySaved);
    } catch {
      setMessage(copy.strategyError);
    }
  };

  const deleteStrategy = async () => {
    if (!isSaved) return;
    try {
      await deleteCs2StudioStrategy(strategy.id);
      const remaining = strategies.filter((item) => item.id !== strategy.id);
      setStrategies(remaining);
      setStrategy(remaining[0] ?? createEmptyStrategy(copy.strategyPlayer));
      setSelectedStrategyId(remaining[0]?.id ?? '');
      setMessage('');
    } catch {
      setMessage(copy.strategyError);
    }
  };

  const exportStrategy = () => {
    const file = { format: 'tools-cs2-strategy', version: 1, exportedAt: new Date().toISOString(), strategy };
    const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${strategy.name.toLowerCase().replace(/[^a-z0-9-]+/g, '-') || 'cs2-strategy'}.cs2strategy.json`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const finishRoute = () => {
    if (draftRoute.length < 2) return;
    setStrategy((current) => ({ ...current, routes: [...current.routes, { id: createId(), slot: activeSlot, points: draftRoute }] }));
    setDraftRoute([]);
    setRouteMode(false);
  };

  const clearBoard = () => setStrategy((current) => ({
    ...current,
    players: current.players.map((player) => ({ ...player, x: undefined, y: undefined })),
    routes: [],
  }));

  const handleBoardKey = (event: ReactKeyboardEvent<SVGSVGElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    const player = strategy.players[activeSlot - 1];
    const [centerX, centerY] = radarPixelsToWorld(radarMap, radarMap.radarSize / 2, radarMap.radarSize / 2);
    const x = player?.x ?? centerX;
    const y = player?.y ?? centerY;
    const step = radarMap.scale * 12;
    const nextX = event.key === 'ArrowLeft' ? x - step : event.key === 'ArrowRight' ? x + step : x;
    const nextY = event.key === 'ArrowUp' ? y + step : event.key === 'ArrowDown' ? y - step : y;
    movePlayer(activeSlot, nextX, nextY);
  };

  return (
    <section className="min-w-0 space-y-4" aria-labelledby="cs2-strategy-board-heading">
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id="cs2-strategy-board-heading" className={'text-lg font-semibold ' + heading}>{copy.tabs.strategy}</h2>
          <p className={'mt-1 max-w-3xl text-sm ' + muted}>{copy.strategyDisclaimer}</p>
        </div>
        <div className="flex min-w-0 flex-wrap gap-2">
          {strategies.length > 0 && <Select surface={isDark ? 'media' : 'default'} className="min-w-[170px]" value={selectedStrategyId} onChange={(event) => {
            const next = strategies.find((item) => item.id === event.target.value);
            if (next) { setStrategy(next); setSelectedStrategyId(next.id); setMessage(''); }
          }} aria-label={copy.strategyName}>
            {strategies.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </Select>}
          <Button variant={isDark ? 'media' : 'secondary'} onClick={() => {
            const next = createEmptyStrategy(copy.strategyPlayer);
            setStrategy(next);
            setSelectedStrategyId('');
            setRouteMode(false);
            setDraftRoute([]);
            setMessage('');
          }}>{copy.strategyNew}</Button>
        </div>
      </div>

      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(220px,0.65fr)_minmax(0,1.4fr)]">
        <div className="min-w-0 space-y-3">
          <Input surface={isDark ? 'media' : 'default'} value={strategy.name} onChange={(event) => setStrategy((current) => ({ ...current, name: event.target.value.slice(0, 80) }))} maxLength={80} placeholder={copy.strategyName} aria-label={copy.strategyName} />
          <div className="grid min-w-0 grid-cols-2 gap-2">
            <Select surface={isDark ? 'media' : 'default'} value={strategy.mapId} onChange={(event) => setStrategy((current) => ({ ...current, mapId: event.target.value }))} aria-label={copy.strategyMap}>
              {maps.map((map) => <option key={map.id} value={map.id}>{map.name}</option>)}
            </Select>
            <Select surface={isDark ? 'media' : 'default'} value={strategy.side} onChange={(event) => setStrategy((current) => ({ ...current, side: Number(event.target.value) as 2 | 3 }))} aria-label={copy.strategySide}>
              <option value={3}>{copy.strategyCT}</option><option value={2}>{copy.strategyT}</option>
            </Select>
          </div>
          <div className="grid min-w-0 grid-cols-5 gap-1" aria-label={copy.strategyPlayer}>
            {strategy.players.map((player) => <Button key={player.slot} variant={activeSlot === player.slot ? 'primary' : isDark ? 'media' : 'secondary'} className="min-w-0 px-1" aria-pressed={activeSlot === player.slot} onClick={() => setActiveSlot(player.slot)}>{player.slot}</Button>)}
          </div>
          <label className={'block text-xs ' + muted}>{copy.strategyPlayer}
            <Input surface={isDark ? 'media' : 'default'} className="mt-1" value={strategy.players[activeSlot - 1]?.name ?? ''} onChange={(event) => updatePlayer(activeSlot, { name: event.target.value.slice(0, 32) })} maxLength={32} aria-label={copy.strategyPlayer} />
          </label>
          <label className={'block text-xs ' + muted}>{copy.strategyRole}
            <Select surface={isDark ? 'media' : 'default'} className="mt-1" value={strategy.players[activeSlot - 1]?.role ?? ''} onChange={(event) => updatePlayer(activeSlot, { role: event.target.value })} aria-label={copy.strategyRole}>
              <option value="">—</option>{Object.entries(copy.strategyRoles).map(([key, value]) => <option key={key} value={value}>{value}</option>)}
            </Select>
          </label>
          <p className={'text-xs leading-5 ' + muted}>{copy.strategyPlaceHint}</p>
          <div className="flex min-w-0 flex-wrap gap-2">
            <Button variant={routeMode ? 'primary' : isDark ? 'media' : 'secondary'} aria-pressed={routeMode} onClick={() => { setRouteMode((current) => !current); setDraftRoute([]); }}>{copy.strategyRouteMode}</Button>
            {routeMode && <>
              <Button variant="primary" disabled={draftRoute.length < 2} onClick={finishRoute}>{copy.strategyFinishRoute}</Button>
              <Button variant={isDark ? 'media' : 'secondary'} onClick={() => { setDraftRoute([]); setRouteMode(false); }}>{copy.strategyCancelRoute}</Button>
            </>}
            <Button variant={isDark ? 'media' : 'secondary'} onClick={clearBoard}>{copy.strategyClear}</Button>
          </div>
          {strategy.routes.length > 0 && <ul className="max-h-28 min-w-0 space-y-1 overflow-y-auto">
            {strategy.routes.map((route, index) => <li key={route.id} className={'flex min-w-0 items-center justify-between gap-2 text-xs ' + muted}>
              <span className="truncate">{copy.strategyPlayer} {route.slot} · {route.points.length} pts</span>
              <button type="button" onClick={() => setStrategy((current) => ({ ...current, routes: current.routes.filter((item) => item.id !== route.id) }))} className="rounded px-2 py-1 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" aria-label={`${copy.removeClip} ${index + 1}`}>×</button>
            </li>)}
          </ul>}
          <label className={'block text-xs ' + muted}>{copy.strategyNotes}
            <Textarea surface={isDark ? 'media' : 'default'} className="mt-1" value={strategy.notes} onChange={(event) => setStrategy((current) => ({ ...current, notes: event.target.value.slice(0, 2000) }))} maxLength={2000} rows={3} aria-label={copy.strategyNotes} />
          </label>
          <div className="flex min-w-0 flex-wrap gap-2">
            <Button variant="primary" onClick={() => { void saveStrategy(); }}>{copy.strategySave}</Button>
            <Button variant={isDark ? 'media' : 'secondary'} onClick={exportStrategy}>{copy.strategyExport}</Button>
            {isSaved && <Button variant={isDark ? 'mediaDanger' : 'secondary'} onClick={() => { void deleteStrategy(); }}>{copy.strategyDelete}</Button>}
          </div>
          {message && <p className={'text-sm ' + muted} role="status">{message}</p>}
        </div>

        <div className="min-w-0">
          <div className={'aspect-square w-full max-w-[760px] overflow-hidden rounded-lg border ' + inset}>
            <svg ref={svgRef} viewBox="0 0 1024 1024" className={'block h-full w-full touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ' + (routeMode ? 'cursor-crosshair' : 'cursor-pointer')} role="group" tabIndex={0} aria-label={`${copy.strategyMap}: ${radarMap.name}`} onKeyDown={handleBoardKey} onPointerMove={onMapPointerMove} onPointerUp={onMapPointerUp}>
              <image href={isDark ? radarMap.darkAsset : radarMap.lightAsset} x="0" y="0" width="1024" height="1024" />
              {strategy.routes.map((route) => <polyline key={route.id} points={route.points.map((point) => worldToRadarPixels(radarMap, point.x, point.y).join(',')).join(' ')} fill="none" stroke={route.slot % 2 === 0 ? 'rgb(29, 103, 214)' : 'rgb(249, 115, 22)'} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" markerMid="none" />)}
              {draftRoute.length > 1 && <polyline points={draftRoute.map((point) => worldToRadarPixels(radarMap, point.x, point.y).join(',')).join(' ')} fill="none" stroke="rgb(29, 103, 214)" strokeWidth="4" strokeDasharray="8 8" strokeLinejoin="round" strokeLinecap="round" />}
              {strategy.players.map((player) => {
                if (player.x === undefined || player.y === undefined) return null;
                const [x, y] = worldToRadarPixels(radarMap, player.x, player.y);
                const markerColor = strategy.side === 3 ? 'rgb(29, 103, 214)' : 'rgb(249, 115, 22)';
                return <g key={player.slot} onPointerDown={(event) => { event.preventDefault(); event.stopPropagation(); draggedSlotRef.current = player.slot; svgRef.current?.setPointerCapture(event.pointerId); }}>
                  <circle cx={x} cy={y} r="18" fill={markerColor} stroke="white" strokeWidth="3" />
                  <text x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill="white">{player.slot}</text>
                </g>;
              })}
            </svg>
          </div>
          <p className={'mt-2 text-xs leading-5 ' + muted}>{radarMap.name} · {copy.mapAttribution}</p>
        </div>
      </div>
    </section>
  );
}
