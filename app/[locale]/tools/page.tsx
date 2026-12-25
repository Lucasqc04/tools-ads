import type { Metadata } from 'next';
import { Container } from '@/components/layout/container';
import { Breadcrumbs } from '@/components/shared/breadcrumbs';
import { ToolCatalogExplorer } from '@/components/tools/tool-catalog-explorer';
import { getLocalizedToolsCatalog } from '@/data/tools-registry';
import { buildLocalePathMap, localizePath } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionary';
import { getToolPopularity } from '@/data/tool-popularity-snapshot';
import { resolveLocale } from '@/lib/i18n/resolve-locale';
import { buildLocalizedMetadata } from '@/lib/seo';

type ToolsIndexPageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export async function generateMetadata({
  params,
}: ToolsIndexPageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale = resolveLocale(localeParam);
  const dictionary = getDictionary(locale);

  return buildLocalizedMetadata({
    locale,
    title: dictionary.seo.tools.title,
    description: dictionary.seo.tools.description,
    localePaths: buildLocalePathMap('/tools'),
    keywords: dictionary.seo.tools.keywords,
  });
}

export default async function ToolsIndexPage({
  params,
}: Readonly<ToolsIndexPageProps>) {
  const { locale: localeParam } = await params;
  const locale = resolveLocale(localeParam);
  const dictionary = getDictionary(locale);

  const tools = getLocalizedToolsCatalog(locale);
  const popularity = getToolPopularity(locale);


  return (
    <Container className="py-4 md:py-8">
      <Breadcrumbs
        items={[
          { name: dictionary.common.home, href: localizePath(locale, '/') },
          { name: dictionary.common.tools },
        ]}
      />

      <header className="max-w-reading space-y-2">
        <h1 className="text-2xl font-bold leading-tight tracking-tight text-slate-900 md:text-3xl">
          {dictionary.toolsIndex.h1}
        </h1>
        <p className="text-sm leading-6 text-slate-700 md:text-base md:leading-7">
          {dictionary.toolsIndex.intro}
        </p>
      </header>

      <div className="mt-4" aria-label="Available tools">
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
        />
      </div>

      {/* Ads temporariamente desativados
      <div className="mt-8 flex justify-center">
        <MediumRectangleAd />
      </div>
      */}

    </Container>
  );
}
