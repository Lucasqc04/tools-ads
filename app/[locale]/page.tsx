import { Container } from '@/components/layout/container';
import { ToolCatalogExplorer } from '@/components/tools/tool-catalog-explorer';
import { ToolCard } from '@/components/tools/tool-card';
import { catalogLabels } from '@/data/i18n/catalog-labels';
import { newToolIds } from '@/data/new-tools';
import { getLocalizedToolsCatalog } from '@/data/tools-registry';
import { getToolPopularity } from '@/data/tool-popularity-snapshot';
import { buildLocalePathMap, pickLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionary';
import { resolveLocale } from '@/lib/i18n/resolve-locale';
import { buildLocalizedMetadata } from '@/lib/seo';

import type { Metadata } from 'next';

type HomePageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export async function generateMetadata({
  params,
}: HomePageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale = resolveLocale(localeParam);
  const dictionary = getDictionary(locale);

  return buildLocalizedMetadata({
    locale,
    title: dictionary.seo.home.title,
    description: dictionary.seo.home.description,
    localePaths: buildLocalePathMap('/'),
    keywords: dictionary.seo.home.keywords,
  });
}

export default async function HomePage({
  params,
}: Readonly<HomePageProps>) {
  const { locale: localeParam } = await params;
  const locale = resolveLocale(localeParam);
  const dictionary = getDictionary(locale);

  const tools = getLocalizedToolsCatalog(locale);
  const popularity = getToolPopularity(locale);
  const labels = pickLocale(catalogLabels, locale);
  const newTools = newToolIds.flatMap((id) => tools.find((tool) => tool.id === id) ?? []);


  return (
    <Container className="py-4 md:py-8">
      <div className="max-w-4xl">
        <span
          aria-hidden="true"
          className="mb-3 block h-1 w-10 rounded-full bg-brand-600 md:mb-4"
        />
        <h1 className="max-w-4xl text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl md:text-4xl">
          {dictionary.home.h1}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-5 text-slate-700 md:mt-3 md:text-base md:leading-7">
          {dictionary.home.intro}
        </p>
      </div>

      <section className="mt-6 md:mt-8" aria-labelledby="catalog-title">
        <h2
          id="catalog-title"
          className="mb-3 text-lg font-bold tracking-tight text-slate-900 md:mb-4 md:text-xl"
        >
          {dictionary.home.catalogTitle}
        </h2>

        <ToolCatalogExplorer
          tools={tools}
          locale={locale}
          initialQuery=""
          initialCategory="all"
          initialGame="all"
          searchLabel={dictionary.toolsIndex.searchLabel}
          searchPlaceholder={dictionary.toolsIndex.searchPlaceholder}
          resultsLabel={dictionary.toolsIndex.resultsLabel}
          emptyMessage={dictionary.toolsIndex.emptyMessage}
          emptyHints={dictionary.toolsIndex.emptyHints}
          popularity={popularity}
          viewAllLabel={dictionary.home.viewAllTools}
          isHome
          sectionHeadingLevel={3}
        />
      </section>

      <section className="mt-10 md:mt-12" aria-labelledby="new-tools-title">
        <h2 id="new-tools-title" className="mb-3 text-lg font-bold tracking-tight text-slate-900 md:mb-4 md:text-xl">
          {labels.newTools}
        </h2>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {newTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} headingLevel={3} />
          ))}
        </div>
      </section>

      {/* Ads temporariamente desativados
      <div className="mt-10 flex justify-center">
        <MediumRectangleAd />
      </div>
      */}

      <section className="prose-lite mt-12 max-w-4xl border-t border-slate-200 pt-8 md:mt-14 md:pt-10">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
          {dictionary.home.guideTitle}
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 md:gap-8">
          <p>{dictionary.home.guideParagraphs[0]}</p>
          <p>{dictionary.home.guideParagraphs[1]}</p>
        </div>
      </section>
    </Container>
  );
}
