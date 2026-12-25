'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { ToolCard } from '@/components/tools/tool-card';
import { ToolCatalogSections } from '@/components/tools/tool-catalog-sections';
import { catalogLabels } from '@/data/i18n/catalog-labels';
import { isNewTool } from '@/data/new-tools';
import { cn } from '@/lib/cn';
import { localizePath, pickLocale, type AppLocale } from '@/lib/i18n/config';
import {
  filterToolsCatalog,
  isToolCategoryFilter,
  isToolGameFilter,
  sortToolsCatalog,
  type ToolCategoryFilter,
  type ToolGameFilter,
} from '@/lib/tools/catalog';
import type { ToolCatalogEntry } from '@/types/tool';

type ToolCatalogExplorerProps = Readonly<{
  tools: ToolCatalogEntry[];
  locale: AppLocale;
  initialQuery: string;
  initialCategory: ToolCategoryFilter;
  initialGame: ToolGameFilter;
  searchLabel: string;
  searchPlaceholder: string;
  resultsLabel: {
    singular: string;
    plural: string;
  };
  emptyMessage: string;
  emptyHints: string[];
  sectionHeadingLevel?: 2 | 3;
  isHome?: boolean;
  popularity?: Readonly<Record<string, number>>;
  viewAllLabel?: string;
}>;

const categoryChips = ['all', 'gaming', 'documents', 'utility', 'dev', 'crypto'] as const satisfies readonly ToolCategoryFilter[];
const gameChips = ['all', 'cs2', 'gta', 'other'] as const satisfies readonly ToolGameFilter[];

export function ToolCatalogExplorer({
  tools,
  locale,
  initialQuery,
  initialCategory,
  initialGame,
  searchLabel,
  searchPlaceholder,
  resultsLabel,
  emptyMessage,
  emptyHints,
  sectionHeadingLevel = 2,
  isHome = false,
  popularity,
  viewAllLabel,
}: ToolCatalogExplorerProps) {
  const labels = pickLocale(catalogLabels, locale);
  const pathname = usePathname();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<ToolCategoryFilter>(initialCategory);
  const [game, setGame] = useState<ToolGameFilter>(
    initialCategory === 'all' || initialCategory === 'gaming' ? initialGame : 'all',
  );
  const [filtersReady, setFiltersReady] = useState(false);

  useEffect(() => {
    const readFiltersFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const nextCategory = params.get('category') ?? 'all';
      const nextGame = params.get('game') ?? 'all';
      setQuery(params.get('search')?.trim() ?? '');
      setCategory(isToolCategoryFilter(nextCategory) ? nextCategory : 'all');
      setGame(
        isToolCategoryFilter(nextCategory) && nextCategory !== 'all' && nextCategory !== 'gaming'
          ? 'all'
          : isToolGameFilter(nextGame) ? nextGame : 'all',
      );
      setFiltersReady(true);
    };

    readFiltersFromUrl();
    window.addEventListener('popstate', readFiltersFromUrl);
    return () => window.removeEventListener('popstate', readFiltersFromUrl);
  }, []);

  const trimmedQuery = query.trim();
  const filteredTools = useMemo(
    () => filterToolsCatalog(tools, { query: trimmedQuery, category, game }),
    [tools, trimmedQuery, category, game],
  );
  const sortedTools = useMemo(
    () => sortToolsCatalog(filteredTools, trimmedQuery, popularity),
    [filteredTools, trimmedQuery, popularity],
  );
  const visibleLimit = isHome ? 12 : sortedTools.length;
  const visibleTools = sortedTools.slice(0, visibleLimit);

  useEffect(() => {
    if (!filtersReady) return;

    const handle = window.setTimeout(() => {
      const params = new URLSearchParams();
      if (trimmedQuery) params.set('search', trimmedQuery);
      if (category !== 'all') params.set('category', category);
      if (game !== 'all') params.set('game', game);

      const queryString = params.toString();
      window.history.replaceState(
        null,
        '',
        queryString ? `${pathname}?${queryString}` : pathname,
      );
    }, 180);

    return () => window.clearTimeout(handle);
  }, [filtersReady, trimmedQuery, category, game, pathname]);


  const handleCategoryChange = (nextCategory: ToolCategoryFilter) => {
    setCategory(nextCategory);
    if (nextCategory !== 'all' && nextCategory !== 'gaming') {
      setGame('all');
    }
  };

  const fullCatalogParams = new URLSearchParams();
  if (trimmedQuery) fullCatalogParams.set('search', trimmedQuery);
  if (category !== 'all') fullCatalogParams.set('category', category);
  if (game !== 'all') fullCatalogParams.set('game', game);
  const fullCatalogQuery = fullCatalogParams.toString();
  const fullCatalogPath = localizePath(locale, '/tools');
  const fullCatalogHref = fullCatalogQuery
    ? `${fullCatalogPath}?${fullCatalogQuery}`
    : fullCatalogPath;

  const chipClass = (active: boolean) =>
    cn(
      'shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
      active
        ? 'border-brand-300 bg-brand-50 text-brand-800'
        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50',
    );
  const hasFilters = Boolean(trimmedQuery) || category !== 'all' || game !== 'all';

  return (
    <div className="space-y-4 md:space-y-5">
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <Input
            id="search-tools"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchPlaceholder}
            autoComplete="off"
            aria-label={searchLabel}
            className="pl-10"
          />
        </div>
        <div role="group" aria-label={labels.categoryGroup} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          {categoryChips.map((value) => (
            <button key={value} type="button" aria-pressed={category === value} onClick={() => handleCategoryChange(value)} className={chipClass(category === value)}>
              {labels.category[value]}
            </button>
          ))}
        </div>
        {category === 'gaming' ? (
          <div role="group" aria-label={labels.gameGroup} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            {gameChips.map((value) => (
              <button key={value} type="button" aria-pressed={game === value} onClick={() => setGame(value)} className={chipClass(game === value)}>
                {labels.game[value]}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {hasFilters ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
          <p aria-live="polite" aria-atomic="true">
            <strong className="text-slate-900">{filteredTools.length}</strong>{' '}
            {filteredTools.length === 1 ? resultsLabel.singular : resultsLabel.plural}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
              setGame('all');
            }}
            className="font-semibold text-brand-700 hover:text-brand-900"
          >
            {labels.clearFilters}
          </button>
        </div>
      ) : null}

      {isHome || trimmedQuery ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visibleTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} headingLevel={3} badge={isNewTool(tool.id) ? labels.newBadge : undefined} />
          ))}
        </div>
      ) : (
        <ToolCatalogSections
          tools={visibleTools}
          headingLevel={sectionHeadingLevel}
          labelsCategory={labels.category}
          labelsGame={labels.game}
          labelsSection={labels.section}
          newBadge={labels.newBadge}
        />
      )}

      {filteredTools.length === 0 ? (
        <p className="text-sm text-slate-700" role="status">
          {emptyMessage}{' '}
          {emptyHints.map((hint, index) => (
            <span key={hint}>
              {index > 0 ? ', ' : ''}
              <button type="button" onClick={() => { setQuery(hint); setCategory('all'); setGame('all'); }} className="font-semibold text-brand-700 underline underline-offset-2">
                {hint}
              </button>
            </span>
          ))}
          .
        </p>
      ) : null}

      {isHome && filteredTools.length > visibleTools.length && viewAllLabel ? (
        <Link
          href={fullCatalogHref}
          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:w-auto"
        >
          {viewAllLabel} ({filteredTools.length})
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}
