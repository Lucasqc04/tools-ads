'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Download, ExternalLink, FileUp, FolderPlus, Heart, Search, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { getCs2DemoExplorerCopy } from '@/data/i18n/cs2-demo-explorer-ui';
import { DEMO_EXPLORER_COLLECTION_LIMITS, parseDemoExplorerCollections } from '@/features/cs2-demo-studio/core/collections';
import { trackEvent, TOOL_ID } from '@/lib/analytics';
import {
  addMatchToDemoExplorerCollection,
  createDemoExplorerCollection,
  deleteDemoExplorerCollection,
  deleteDemoExplorerFavorite,
  getDemoExplorerCache,
  importDemoExplorerCollections,
  listDemoExplorerCollections,
  listDemoExplorerFavorites,
  removeMatchFromDemoExplorerCollection,
  saveDemoExplorerCollection,
  saveDemoExplorerCache,
  saveDemoExplorerFavorite,
} from '@/features/cs2-demo-studio/core/storage';
import { getFaceitMatchIdFromUrl, getSafeFaceitUrl, getSafeHltvMatchUrl } from '@/features/cs2-demo-studio/core/source-links';
import type { DemoExplorerCollection, DemoExplorerFavorite, DemoExplorerMatch, DemoExplorerSearchItem, DemoExplorerSearchKind } from '@/features/cs2-demo-studio/providers/types';
import type { AppLocale } from '@/lib/i18n/config';

type Props = {
  locale: AppLocale;
  theme: 'light' | 'dark';
  onImportFiles: (files: File[]) => void;
};

type ApiEnvelope<T> = { success: true; data: T } | { success: false; error?: { code?: string } };
type MatchPage = { items: DemoExplorerMatch[]; hasMore: boolean };
type ManualSource = { url: string; provider: 'faceit' | 'hltv' };
type MatchListReference = { kind: 'player' | 'tournament'; id: string };

const SEARCH_CACHE_TTL = 24 * 60 * 60 * 1_000;
const EMPTY_SEARCH_CACHE_TTL = 5 * 60 * 1_000;
const MATCH_CACHE_TTL = 15 * 60 * 1_000;

const readCache = async <T,>(key: string): Promise<T | undefined> => {
  try { return await getDemoExplorerCache<T>(key); } catch { return undefined; }
};

const writeCache = async (key: string, value: unknown, ttl: number) => {
  try { await saveDemoExplorerCache(key, value, ttl); } catch { /* Local caching is optional. */ }
};

const formatPlayedAt = (timestamp: number | undefined, locale: AppLocale): string | undefined => {
  if (!timestamp) return undefined;
  const date = new Date(timestamp * 1_000);
  if (!Number.isFinite(date.getTime())) return undefined;
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date);
  } catch {
    return new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(date);
  }
};

export function Cs2DemoExplorerPanel({ locale, theme, onImportFiles }: Props) {
  const copy = getCs2DemoExplorerCopy(locale);
  const [kind, setKind] = useState<DemoExplorerSearchKind>('player');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<DemoExplorerSearchItem[]>([]);
  const [matches, setMatches] = useState<DemoExplorerMatch[]>([]);
  const [activeMatchList, setActiveMatchList] = useState<MatchListReference | null>(null);
  const [activeSection, setActiveSection] = useState<'matches' | 'teams'>('matches');
  const [hasMore, setHasMore] = useState(false);
  const [pageOffset, setPageOffset] = useState(0);
  const [matchDetails, setMatchDetails] = useState<Record<string, DemoExplorerMatch>>({});
  const [favorites, setFavorites] = useState<DemoExplorerFavorite[]>([]);
  const [collections, setCollections] = useState<DemoExplorerCollection[]>([]);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [activeCollectionId, setActiveCollectionId] = useState('');
  const [collectionName, setCollectionName] = useState('');
  const [collectionNotice, setCollectionNotice] = useState('');
  const [providerAvailable, setProviderAvailable] = useState<boolean | null>(null);
  const [manualSource, setManualSource] = useState<ManualSource | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [inputError, setInputError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const collectionFileInputRef = useRef<HTMLInputElement>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const searchGenerationRef = useRef(0);
  const startedRef = useRef(false);
  const isDark = theme === 'dark';
  const panelClass = isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white';
  const insetClass = isDark ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-slate-50';
  const headingClass = isDark ? 'text-slate-100' : 'text-slate-900';
  const mutedClass = isDark ? 'text-slate-400' : 'text-slate-600';

  const favoriteIds = useMemo(() => new Set(favorites.map((favorite) => favorite.id)), [favorites]);

  const trackExplorerStarted = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent('tool_started', { tool: TOOL_ID.cs2DemoStudio, locale, mode: 'demo_explorer' });
  }, [locale]);

  useEffect(() => {
    let mounted = true;
    void Promise.all([
      fetch('/api/cs2/demo-explorer/providers', { cache: 'no-store' })
        .then((response) => response.json() as Promise<{ providers?: Array<{ id: string; available: boolean }> }>)
        .then((value) => value.providers?.find((provider) => provider.id === 'faceit-data')?.available === true)
        .catch(() => false),
      listDemoExplorerFavorites().catch(() => [] as DemoExplorerFavorite[]),
      listDemoExplorerCollections().catch(() => [] as DemoExplorerCollection[]),
    ]).then(([available, storedFavorites, storedCollections]) => {
      if (!mounted) return;
      setProviderAvailable(available);
      setFavorites(storedFavorites);
      setCollections(storedCollections);
      setActiveCollectionId(storedCollections[0]?.id ?? '');
      setCollectionsOpen(storedCollections.length === 0);
    });
    return () => { mounted = false; controllerRef.current?.abort(); };
  }, []);

  const requestJson = useCallback(async <T,>(url: string, init: RequestInit = {}): Promise<T> => {
    const controller = new AbortController();
    controllerRef.current?.abort();
    controllerRef.current = controller;
    const response = await fetch(url, { ...init, signal: controller.signal, cache: 'no-store' });
    const payload = await response.json() as ApiEnvelope<T>;
    if (!response.ok || !payload.success) {
      const code = 'error' in payload ? payload.error?.code : undefined;
      const failure = new Error(code || 'request_failed');
      Object.assign(failure, { status: response.status });
      throw failure;
    }
    return payload.data;
  }, []);

  const openMatchUrl = useCallback(async (matchId: string) => {
    const operation = ++searchGenerationRef.current;
    controllerRef.current?.abort();
    trackExplorerStarted();
    setError('');
    const cached = await readCache<{ match: DemoExplorerMatch | null }>(`cs2-demo-explorer:match:${matchId}`);
    if (operation !== searchGenerationRef.current) return;
    const setDetails = (match: DemoExplorerMatch | null) => {
      if (match) {
        setMatchDetails((current) => ({ ...current, [match.id]: match }));
        setMatches((current) => current.map((item) => item.id === match.id ? { ...item, ...match } : item));
      }
    };
    if (cached) {
      setDetails(cached.match);
      if (cached.match) trackEvent('tool_completed', { tool: TOOL_ID.cs2DemoStudio, locale, result_count: 1, source: 'local_cache' });
      return;
    }
    setBusy(`match:${matchId}`);
    try {
      const value = await requestJson<{ match: DemoExplorerMatch | null }>(`/api/cs2/demo-explorer/matches/${encodeURIComponent(matchId)}`);
      if (operation !== searchGenerationRef.current) return;
      setDetails(value.match);
      await writeCache(`cs2-demo-explorer:match:${matchId}`, value, MATCH_CACHE_TTL);
      if (!value.match) setError(copy.noResults);
      if (value.match) trackEvent('tool_completed', { tool: TOOL_ID.cs2DemoStudio, locale, result_count: 1, source: 'faceit_data' });
    } catch (requestError) {
      if (operation !== searchGenerationRef.current || (requestError instanceof Error && requestError.name === 'AbortError')) return;
      const status = Number((requestError as Error & { status?: number }).status);
      setError(status === 429 ? copy.rateLimited : status === 503 ? copy.faceitUnavailable : copy.searchError);
      trackEvent('tool_error', { tool: TOOL_ID.cs2DemoStudio, locale, error_type: status === 429 ? 'rate_limited' : status === 503 ? 'provider_unavailable' : 'network_error' });
    } finally {
      if (operation === searchGenerationRef.current) setBusy('');
    }
  }, [copy.faceitUnavailable, copy.noResults, copy.rateLimited, copy.searchError, locale, requestJson, trackExplorerStarted]);

  const loadMatchPage = useCallback(async (url: string, cacheKey: string, offset: number, append: boolean) => {
    const operation = ++searchGenerationRef.current;
    controllerRef.current?.abort();
    setError('');
    setBusy(append ? 'more' : 'matches');
    const pageCacheKey = `${cacheKey}:${offset}`;
    try {
      const cached = await readCache<MatchPage>(pageCacheKey);
      if (operation !== searchGenerationRef.current) return;
      const value = cached ?? await requestJson<MatchPage>(url);
      if (operation !== searchGenerationRef.current) return;
      if (!cached) await writeCache(pageCacheKey, value, MATCH_CACHE_TTL);
      setActiveSection('matches');
      setMatches((current) => append ? [...current, ...value.items] : value.items);
      setHasMore(value.hasMore);
      setPageOffset(offset);
      if (value.items.length === 0 && !append) setError(copy.noMatches);
    } catch (requestError) {
      if (operation !== searchGenerationRef.current || (requestError instanceof Error && requestError.name === 'AbortError')) return;
      setError(copy.searchError);
    } finally {
      if (operation === searchGenerationRef.current) setBusy('');
    }
  }, [copy.noMatches, copy.searchError, requestJson]);

  const loadPlayerMatches = useCallback((playerId: string, offset = 0, append = false) => {
    setActiveMatchList({ kind: 'player', id: playerId });
    return loadMatchPage(`/api/cs2/demo-explorer/players/${encodeURIComponent(playerId)}/matches?offset=${offset}`, `cs2-demo-explorer:player-matches:${playerId}`, offset, append);
  }, [loadMatchPage]);

  const loadTournamentMatches = useCallback((tournamentId: string, offset = 0, append = false) => {
    setActiveMatchList({ kind: 'tournament', id: tournamentId });
    return loadMatchPage(`/api/cs2/demo-explorer/tournaments/${encodeURIComponent(tournamentId)}/matches?offset=${offset}`, `cs2-demo-explorer:tournament-matches:${tournamentId}`, offset, append);
  }, [loadMatchPage]);

  const loadTeamTournaments = useCallback(async (teamId: string) => {
    const operation = ++searchGenerationRef.current;
    controllerRef.current?.abort();
    setError('');
    setBusy(`team:${teamId}`);
    try {
      const key = `cs2-demo-explorer:team-tournaments:${teamId}:0`;
      const cached = await readCache<{ items: DemoExplorerSearchItem[]; hasMore: boolean }>(key);
      if (operation !== searchGenerationRef.current) return;
      const value = cached ?? await requestJson<{ items: DemoExplorerSearchItem[]; hasMore: boolean }>(`/api/cs2/demo-explorer/teams/${encodeURIComponent(teamId)}/tournaments?offset=0`);
      if (operation !== searchGenerationRef.current) return;
      if (!cached) await writeCache(key, value, MATCH_CACHE_TTL);
      setActiveSection('teams');
      setActiveMatchList(null);
      setResults(value.items);
      if (!value.items.length) setError(copy.noTournaments);
    } catch (requestError) {
      if (operation !== searchGenerationRef.current || (requestError instanceof Error && requestError.name === 'AbortError')) return;
      setError(copy.searchError);
    } finally {
      if (operation === searchGenerationRef.current) setBusy('');
    }
  }, [copy.noTournaments, copy.searchError, requestJson]);

  const submitSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const searchGeneration = ++searchGenerationRef.current;
    controllerRef.current?.abort();
    setBusy('');
    const normalizedQuery = query.trim();
    setInputError('');
    setError('');
    setManualSource(null);
    setResults([]);
    setMatches([]);
    setActiveMatchList(null);
    setMatchDetails({});
    setPageOffset(0);
    setHasMore(false);
    if (normalizedQuery.length < 2) { setInputError(copy.minChars); return; }

    const faceitMatchId = getFaceitMatchIdFromUrl(normalizedQuery);
    if (faceitMatchId) {
      setResults([]);
      setActiveSection('matches');
      setHasMore(false);
      setMatches([{ id: faceitMatchId, provider: 'faceit', teams: [], sourceUrl: `https://www.faceit.com/en/cs2/room/${encodeURIComponent(faceitMatchId)}` }]);
      await openMatchUrl(faceitMatchId);
      return;
    }
    const hltvUrl = getSafeHltvMatchUrl(normalizedQuery);
    if (hltvUrl) { trackExplorerStarted(); setResults([]); setManualSource({ url: hltvUrl, provider: 'hltv' }); return; }
    if (/^https?:\/\//i.test(normalizedQuery)) { setInputError(copy.unsupportedUrl); return; }
    if (normalizedQuery.length > 80) { setInputError(copy.queryTooLong); return; }

    const cacheKey = `cs2-demo-explorer:search:${kind}:${normalizedQuery.toLocaleLowerCase('en')}`;
    setBusy('search');
    trackExplorerStarted();
    try {
      const cached = await readCache<DemoExplorerSearchItem[]>(cacheKey);
      if (searchGeneration !== searchGenerationRef.current) return;
      let items = cached;
      if (!items) {
        const response = await requestJson<{ items: DemoExplorerSearchItem[] }>('/api/cs2/demo-explorer/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind, query: normalizedQuery }),
        });
        items = response.items;
      }
      if (searchGeneration !== searchGenerationRef.current) return;
      if (!cached) await writeCache(cacheKey, items, items.length ? SEARCH_CACHE_TTL : EMPTY_SEARCH_CACHE_TTL);
      setResults(items);
      setActiveSection('matches');
      if (items.length === 0) setError(copy.noResults);
      trackEvent('tool_completed', { tool: TOOL_ID.cs2DemoStudio, locale, result_count: items.length, source: 'faceit_data' });
    } catch (requestError) {
      if (searchGeneration !== searchGenerationRef.current || (requestError instanceof Error && requestError.name === 'AbortError')) return;
      const status = Number((requestError as Error & { status?: number }).status);
      const code = requestError instanceof Error ? requestError.message : '';
      setError(status === 429 || code === 'rate_limited' ? copy.rateLimited : status === 503 ? copy.faceitUnavailable : copy.searchError);
      const errorType = status === 429 ? 'rate_limited' : status === 503 ? 'provider_unavailable' : 'network_error';
      trackEvent('tool_error', { tool: TOOL_ID.cs2DemoStudio, locale, error_type: errorType });
    } finally {
      if (searchGeneration === searchGenerationRef.current) setBusy('');
    }
  };

  const toggleFavorite = async (match: DemoExplorerMatch) => {
    try {
      if (favoriteIds.has(match.id)) {
        await deleteDemoExplorerFavorite(match.id);
        setFavorites((current) => current.filter((favorite) => favorite.id !== match.id));
      } else {
        await saveDemoExplorerFavorite(match);
        const stored = await listDemoExplorerFavorites();
        setFavorites(stored);
      }
    } catch {
      setError(copy.searchError);
    }
  };

  const refreshCollections = async (preferredId?: string) => {
    const stored = await listDemoExplorerCollections();
    setCollections(stored);
    setActiveCollectionId((current) => {
      const next = preferredId ?? current;
      return stored.some((collection) => collection.id === next) ? next : (stored[0]?.id ?? '');
    });
  };

  const createCollection = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    trackExplorerStarted();
    try {
      const collection = await createDemoExplorerCollection(collectionName);
      await refreshCollections(collection.id);
      setCollectionName('');
      setCollectionNotice(copy.collectionCreated);
    } catch {
      setCollectionNotice(copy.collectionImportError);
    }
  };

  const renameCollection = async () => {
    const current = collections.find((collection) => collection.id === activeCollectionId);
    const name = collectionName.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 60);
    if (!current || !name) return;
    try {
      await saveDemoExplorerCollection({ ...current, name, updatedAt: new Date().toISOString() });
      await refreshCollections(current.id);
      setCollectionName('');
      setCollectionNotice(copy.collectionUpdated);
    } catch {
      setCollectionNotice(copy.collectionImportError);
    }
  };

  const removeCollection = async () => {
    const current = collections.find((collection) => collection.id === activeCollectionId);
    if (!current || !window.confirm(copy.confirmDeleteCollection)) return;
    try {
      await deleteDemoExplorerCollection(current.id);
      await refreshCollections();
      setCollectionNotice(copy.collectionDeleted);
    } catch {
      setCollectionNotice(copy.collectionImportError);
    }
  };

  const addToCollection = async (match: DemoExplorerMatch) => {
    if (!activeCollectionId) return;
    trackExplorerStarted();
    try {
      const updated = await addMatchToDemoExplorerCollection(activeCollectionId, match);
      setCollections((current) => current.map((collection) => collection.id === updated.id ? updated : collection));
      setCollectionNotice(copy.collectionUpdated);
    } catch {
      setCollectionNotice(copy.collectionImportError);
    }
  };

  const removeFromCollection = async (matchId: string) => {
    if (!activeCollectionId) return;
    try {
      const updated = await removeMatchFromDemoExplorerCollection(activeCollectionId, matchId);
      setCollections((current) => current.map((collection) => collection.id === updated.id ? updated : collection));
    } catch {
      setCollectionNotice(copy.collectionImportError);
    }
  };

  const exportCollections = () => {
    if (!collections.length) return;
    trackEvent('result_downloaded', { tool: TOOL_ID.cs2DemoStudio, locale, format: 'json', action: 'collection_export' });
    const blob = new Blob([JSON.stringify({ schemaVersion: 1, collections }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cs2-demo-collections.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
  };

  const importCollections = async (file?: File) => {
    if (!file) return;
    if (file.size > DEMO_EXPLORER_COLLECTION_LIMITS.importBytes) {
      setCollectionNotice(copy.collectionImportError);
      return;
    }
    try {
      const parsed = parseDemoExplorerCollections(await file.text());
      const imported = await importDemoExplorerCollections(parsed);
      await refreshCollections(imported[0]?.id);
      setCollectionNotice(copy.collectionImported);
    } catch {
      setCollectionNotice(copy.collectionImportError);
    }
  };

  const itemsHeading = activeSection === 'teams' ? copy.tournamentsHeading : copy.matchesHeading;

  const renderMatch = (match: DemoExplorerMatch) => {
    const details = matchDetails[match.id];
    const current = details ?? match;
    const matchUrl = getSafeFaceitUrl(current.sourceUrl);
    const date = formatPlayedAt(current.playedAt, locale);
    return (
      <li key={match.id} className={'min-w-0 rounded-lg border p-3 ' + insetClass}>
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className={'break-words text-sm font-semibold ' + headingClass}>
              {current.teams.length ? current.teams.join(' vs ') : copy.sourceFaceit}
              {current.score ? <span className="ml-2 whitespace-nowrap tabular-nums">{current.score}</span> : null}
            </p>
            <div className={'mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs ' + mutedClass}>
              {current.event ? <span>{copy.event}: {current.event}</span> : null}
              {current.region ? <span>{copy.region}: {current.region}</span> : null}
              {date ? <span>{copy.played}: {date}</span> : null}
              {current.bestOf ? <span>BO{current.bestOf}</span> : null}
              {typeof current.demoCount === 'number' ? <span>{copy.demos}: {current.demoCount}</span> : null}
            </div>
            {details ? (
              <p className={'mt-2 text-xs ' + (details.demoCount ? (isDark ? 'text-emerald-300' : 'text-emerald-700') : mutedClass)} role="status">
                {typeof details.demoCount !== 'number' ? copy.demosUnknown : details.demoCount > 0 ? copy.demosAvailable : copy.demosUnavailable}
              </p>
            ) : null}
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button variant={isDark ? 'media' : 'secondary'} className="h-8 px-2 text-xs" disabled={busy === `match:${match.id}`} onClick={() => void openMatchUrl(match.id)}>
              {copy.matchDetails}
            </Button>
            <Button variant={isDark ? 'media' : 'ghost'} shape="icon" className="h-8 w-8" title={favoriteIds.has(match.id) ? copy.unfavorite : copy.favorite} aria-label={favoriteIds.has(match.id) ? copy.unfavorite : copy.favorite} onClick={() => void toggleFavorite(current)}>
              <Heart size={15} fill={favoriteIds.has(match.id) ? 'currentColor' : 'none'} aria-hidden="true" />
            </Button>
            <Button variant={isDark ? 'media' : 'secondary'} className="h-8 px-2 text-xs" disabled={!activeCollectionId} title={!activeCollectionId ? copy.noCollections : undefined} onClick={() => void addToCollection(current)}>
              <FolderPlus className="mr-1 h-3.5 w-3.5" aria-hidden="true" />{copy.addToCollection}
            </Button>
          </div>
        </div>
        {matchUrl ? <a className={'mt-2 inline-flex items-center gap-1 text-xs font-medium hover:underline ' + (isDark ? 'text-brand-300' : 'text-brand-700')} href={matchUrl} target="_blank" rel="noreferrer noopener">{copy.openSource}<ExternalLink size={12} aria-hidden="true" /></a> : null}
      </li>
    );
  };

  return (
    <div className="min-w-0 space-y-5">
      <section className={'min-w-0 rounded-xl border p-4 sm:p-5 ' + panelClass} aria-labelledby="cs2-demo-explorer-title">
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="cs2-demo-explorer-title" className={'text-lg font-semibold ' + headingClass}>{copy.title}</h2>
            <p className={'mt-1 max-w-3xl text-sm leading-5 ' + mutedClass}>{copy.intro}</p>
          </div>
          <span className={'rounded-full border px-2.5 py-1 text-xs font-medium ' + (providerAvailable ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : isDark ? 'border-slate-700 bg-slate-950 text-slate-300' : 'border-slate-200 bg-slate-50 text-slate-600')}>
            {copy.providerName}: {copy.sourceFaceit}
          </span>
        </div>
        <p className={'mt-3 rounded-lg border px-3 py-2 text-xs leading-5 ' + insetClass + ' ' + mutedClass} role="status">
          {providerAvailable === true ? copy.faceitReady : copy.faceitUnavailable}
        </p>
        <p className={'mt-2 text-xs leading-5 ' + mutedClass}>{copy.searchPrivacy}</p>
        <form className="mt-4 grid min-w-0 gap-3 md:grid-cols-[minmax(0,1fr)_190px_auto]" onSubmit={submitSearch}>
          <div className="min-w-0">
            <label className={'mb-1 block text-xs font-medium ' + mutedClass} htmlFor="cs2-explorer-query">{copy.queryLabel}</label>
            <Input id="cs2-explorer-query" value={query} onChange={(event) => setQuery(event.target.value)} maxLength={500} surface={isDark ? 'media' : 'default'} placeholder={copy.queryPlaceholder} aria-invalid={Boolean(inputError)} aria-describedby={inputError ? 'cs2-explorer-input-error' : undefined} />
            {inputError ? <p id="cs2-explorer-input-error" className={'mt-1 text-xs ' + (isDark ? 'text-rose-300' : 'text-rose-700')} role="alert">{inputError}</p> : null}
          </div>
          <div className="min-w-0">
            <label className={'mb-1 block text-xs font-medium ' + mutedClass} htmlFor="cs2-explorer-kind">{copy.searchKindLabel}</label>
            <Select id="cs2-explorer-kind" value={kind} onChange={(event) => setKind(event.target.value as DemoExplorerSearchKind)} surface={isDark ? 'media' : 'default'}>
              {Object.entries(copy.kinds).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </Select>
          </div>
          <div className="flex items-end">
            <Button type="submit" className="w-full md:w-auto" disabled={Boolean(busy)}>
              <Search className="mr-2 h-4 w-4" aria-hidden="true" />{busy === 'search' ? copy.searching : copy.searchButton}
            </Button>
          </div>
        </form>
      </section>

      {manualSource ? (
        <section className={'min-w-0 rounded-xl border p-4 ' + panelClass} aria-live="polite">
          <p className={'text-sm font-semibold ' + headingClass}>{manualSource.provider === 'hltv' ? copy.hltvManual : copy.manualDownload}</p>
          <a className={'mt-2 inline-flex max-w-full items-center gap-2 break-all text-sm font-medium hover:underline ' + (isDark ? 'text-brand-300' : 'text-brand-700')} href={manualSource.url} target="_blank" rel="noreferrer noopener">{manualSource.provider === 'hltv' ? copy.sourceHltv : copy.sourceFaceit}<ExternalLink size={14} aria-hidden="true" /></a>
        </section>
      ) : null}

      {error ? <p className={'rounded-lg border px-3 py-2 text-sm ' + (isDark ? 'border-slate-700 bg-slate-950 text-slate-300' : 'border-amber-200 bg-amber-50 text-amber-900')} role="status">{error}</p> : null}

      {results.length > 0 ? (
        <section className="min-w-0 space-y-3" aria-labelledby="cs2-explorer-results-heading">
          <h3 id="cs2-explorer-results-heading" className={'text-sm font-semibold ' + headingClass}>{itemsHeading}</h3>
          <ul className="grid min-w-0 gap-2 sm:grid-cols-2">
            {results.map((item) => (
              <li key={`${item.kind}:${item.id}`} className={'flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-lg border p-3 ' + insetClass}>
                <div className="min-w-0 flex-1">
                  <p className={'break-words text-sm font-semibold ' + headingClass}>{item.name}</p>
                  {item.detail ? <p className={'mt-1 break-words text-xs ' + mutedClass}>{item.detail}</p> : null}
                </div>
                {activeSection === 'teams' ? (
                  <Button variant={isDark ? 'media' : 'secondary'} className="h-8 px-2 text-xs" disabled={Boolean(busy)} onClick={() => void loadTournamentMatches(item.id)}>{busy === 'matches' ? copy.loading : copy.loadMatches}</Button>
                ) : item.kind === 'player' ? (
                  <Button variant={isDark ? 'media' : 'secondary'} className="h-8 px-2 text-xs" disabled={Boolean(busy)} onClick={() => void loadPlayerMatches(item.id)}>{busy === 'matches' ? copy.loading : copy.loadMatches}</Button>
                ) : item.kind === 'team' ? (
                  <Button variant={isDark ? 'media' : 'secondary'} className="h-8 px-2 text-xs" disabled={Boolean(busy)} onClick={() => void loadTeamTournaments(item.id)}>{busy === `team:${item.id}` ? copy.loading : copy.loadTournaments}</Button>
                ) : (
                  <Button variant={isDark ? 'media' : 'secondary'} className="h-8 px-2 text-xs" disabled={Boolean(busy)} onClick={() => void loadTournamentMatches(item.id)}>{busy === 'matches' ? copy.loading : copy.loadMatches}</Button>
                )}
                {item.sourceUrl && getSafeFaceitUrl(item.sourceUrl) ? <a className={'inline-flex min-h-8 items-center gap-1 text-xs font-medium hover:underline ' + (isDark ? 'text-brand-300' : 'text-brand-700')} href={getSafeFaceitUrl(item.sourceUrl)} target="_blank" rel="noreferrer noopener" aria-label={copy.openFaceitProfile}><ExternalLink size={14} aria-hidden="true" /></a> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {matches.length > 0 ? (
        <section className="min-w-0 space-y-3" aria-labelledby="cs2-explorer-matches-heading">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
            <h3 id="cs2-explorer-matches-heading" className={'text-sm font-semibold ' + headingClass}>{copy.matchesHeading}</h3>
            <span className={'text-xs ' + mutedClass}>{matches.length} · {copy.pageNumber} {Math.floor(pageOffset / 20) + 1}</span>
          </div>
          <ul className="grid min-w-0 gap-2">{matches.map(renderMatch)}</ul>
          {hasMore ? <Button variant={isDark ? 'media' : 'secondary'} className="w-full sm:w-auto" disabled={Boolean(busy)} onClick={() => {
            const nextOffset = pageOffset + 20;
            if (activeMatchList?.kind === 'tournament') void loadTournamentMatches(activeMatchList.id, nextOffset, true);
            else if (activeMatchList?.kind === 'player') void loadPlayerMatches(activeMatchList.id, nextOffset, true);
          }}>{copy.nextPage}</Button> : null}
        </section>
      ) : null}

      <details className={'min-w-0 rounded-xl border ' + panelClass} open={collectionsOpen} onToggle={(event) => setCollectionsOpen(event.currentTarget.open)}>
        <summary className={'cursor-pointer px-4 py-3 text-sm font-semibold ' + headingClass}>{copy.collectionsHeading} <span className={'font-normal ' + mutedClass}>({collections.length})</span></summary>
        <div className={'space-y-4 border-t p-4 ' + (isDark ? 'border-slate-800' : 'border-slate-200')}>
          {!collections.length ? <p className={'text-sm ' + mutedClass}>{copy.noCollections}</p> : null}
          <form className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]" onSubmit={createCollection}>
            <div className="min-w-0">
              <label className={'mb-1 block text-xs font-medium ' + mutedClass} htmlFor="cs2-explorer-collection-name">{copy.collectionNameLabel}</label>
              <Input id="cs2-explorer-collection-name" value={collectionName} onChange={(event) => setCollectionName(event.target.value)} maxLength={60} surface={isDark ? 'media' : 'default'} placeholder={copy.collectionNamePlaceholder} />
            </div>
            <Button type="submit" className="w-full self-end sm:w-auto" disabled={!collectionName.trim()}>{copy.createCollection}</Button>
            <Button type="button" variant={isDark ? 'media' : 'secondary'} className="w-full self-end sm:w-auto" disabled={!activeCollectionId || !collectionName.trim()} onClick={() => void renameCollection()}>{copy.renameCollection}</Button>
          </form>
          {collections.length ? (
            <div className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:items-end">
              <div className="min-w-0">
                <label className={'mb-1 block text-xs font-medium ' + mutedClass} htmlFor="cs2-explorer-collection-select">{copy.selectCollection}</label>
                <Select id="cs2-explorer-collection-select" value={activeCollectionId} onChange={(event) => setActiveCollectionId(event.target.value)} surface={isDark ? 'media' : 'default'}>
                  {collections.map((collection) => <option key={collection.id} value={collection.id}>{collection.name} ({collection.matches.length})</option>)}
                </Select>
              </div>
              <Button variant={isDark ? 'media' : 'secondary'} className="w-full sm:w-auto" onClick={exportCollections}><Download className="mr-2 h-4 w-4" aria-hidden="true" />{copy.exportCollections}</Button>
              <input ref={collectionFileInputRef} className="sr-only" type="file" accept="application/json,.json" aria-label={copy.importCollections} onChange={(event) => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ''; void importCollections(file); }} />
              <Button variant={isDark ? 'media' : 'secondary'} className="w-full sm:w-auto" onClick={() => collectionFileInputRef.current?.click()}><Upload className="mr-2 h-4 w-4" aria-hidden="true" />{copy.importCollections}</Button>
              <Button variant={isDark ? 'media' : 'ghost'} className="w-full sm:w-auto" onClick={() => void removeCollection()}><Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />{copy.deleteCollection}</Button>
            </div>
          ) : null}
          {collectionNotice ? <p className={'text-xs ' + mutedClass} role="status">{collectionNotice}</p> : null}
          {collections.find((collection) => collection.id === activeCollectionId)?.matches.length ? (
            <ul className="grid min-w-0 gap-2">
              {collections.find((collection) => collection.id === activeCollectionId)?.matches.map((match) => (
                <li key={match.id} className={'flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-lg border p-3 ' + insetClass}>
                  <span className={'min-w-0 break-words text-sm font-medium ' + headingClass}>{match.teams.length ? match.teams.join(' vs ') : match.id}</span>
                  <Button variant={isDark ? 'media' : 'ghost'} shape="icon" className="h-8 w-8" title={copy.removeFromCollection} aria-label={copy.removeFromCollection} onClick={() => void removeFromCollection(match.id)}><Trash2 size={14} aria-hidden="true" /></Button>
                </li>
              ))}
            </ul>
          ) : collections.length ? <p className={'text-sm ' + mutedClass}>{copy.emptyCollection}</p> : null}
        </div>
      </details>

      <details className={'min-w-0 rounded-xl border ' + panelClass}>
        <summary className={'cursor-pointer px-4 py-3 text-sm font-semibold ' + headingClass}>{copy.favoritesHeading} <span className={'font-normal ' + mutedClass}>({favorites.length})</span></summary>
        <div className={'border-t p-4 ' + (isDark ? 'border-slate-800' : 'border-slate-200')}>
          {favorites.length ? <ul className="grid min-w-0 gap-2">{favorites.map(renderMatch)}</ul> : <p className={'text-sm ' + mutedClass}>{copy.emptyFavorites}</p>}
        </div>
      </details>

      <section className={'min-w-0 rounded-xl border p-4 ' + panelClass} aria-labelledby="cs2-explorer-local-import-title">
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 id="cs2-explorer-local-import-title" className={'text-sm font-semibold ' + headingClass}>{copy.localImportTitle}</h3>
            <p className={'mt-1 text-sm leading-5 ' + mutedClass}>{copy.localImportHint}</p>
            <p className={'mt-2 text-xs leading-5 ' + mutedClass}>{copy.manualDownload}</p>
          </div>
          <input ref={fileInputRef} className="sr-only" type="file" accept=".dem,application/octet-stream" onChange={(event) => {
            const files = event.currentTarget.files ? Array.from(event.currentTarget.files) : [];
            event.currentTarget.value = '';
            if (files.length) onImportFiles(files);
          }} aria-label={copy.importFile} />
          <Button variant={isDark ? 'media' : 'secondary'} className="w-full sm:w-auto" onClick={() => fileInputRef.current?.click()}>
            <FileUp className="mr-2 h-4 w-4" aria-hidden="true" />{copy.importFile}
          </Button>
        </div>
      </section>
    </div>
  );
}
