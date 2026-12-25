import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/shared/json-ld';
import { ToolPageShell } from '@/components/tools/tool-page-shell';
import { VideoDownloaderPlatformLinks } from '@/components/tools/video-downloader-platform-links';
import { VideoDownloaderTool } from '@/components/tools/video-downloader-tool';
import {
  getLocalizedVideoDownloaderPlatformContent,
  getVideoDownloaderPlatformLinks,
  getVideoDownloaderPlatformLocalePathMap,
  getVideoDownloaderPlatformPage,
  getVideoDownloaderPlatformPath,
  getVideoDownloaderStaticParams,
} from '@/data/video-downloader-pages';
import { getLocalizedRelatedTools, getLocalizedToolBySlug } from '@/data/tools-registry';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSoftwareApplicationJsonLd,
  buildToolWebPageJsonLd,
} from '@/lib/json-ld';
import { localizePath, locales, type Localized, pickLocale } from '@/lib/i18n/config';
import { getPlatformDisplayName } from '@/lib/video-downloader/platforms';
import { getDictionary } from '@/lib/i18n/dictionary';
import { resolveLocale } from '@/lib/i18n/resolve-locale';
import { buildLocalizedMetadata } from '@/lib/seo';
import type { ToolDefinition } from '@/types/tool';

// Only platform pages and direct-file pages with a working extractor are listed.
export const dynamicParams = false;

const toolSlug = 'video-downloader';

const localizedSearchIntent: Localized< string> = {
  'pt-br': 'Pessoas que têm um link público de vídeo ou o endereço direto de um arquivo e querem salvá-lo no aparelho.',
  en: 'People with a public video link or a direct file address who want to save it on their device.',
  es: 'Personas con un enlace público de video o la dirección directa de un archivo que quieren guardar en su dispositivo.',
  zh: 'People with a public video link or a direct file address who want to save it on their device.',
};

const linksSectionCopy: Localized< { title: string; description: string; general: string }> = {
  'pt-br': {
    title: 'Outros tipos de link',
    description: 'A mesma ferramenta, com instruções para cada tipo de link.',
    general: 'Ferramenta geral de download de vídeo',
  },
  en: {
    title: 'Other link types',
    description: 'The same tool, with instructions for each link type.',
    general: 'General video downloader',
  },
  es: {
    title: 'Otros tipos de enlace',
    description: 'La misma herramienta, con instrucciones para cada tipo de enlace.',
    general: 'Descargador de videos general',
  },
  zh: {
    title: '其他链接类型',
    description: '同一个工具，附各类链接的使用说明。',
    general: '通用视频下载工具',
  },
  fr: {
    title: 'Autres types de lien',
    description: 'Le même outil, avec des consignes pour chaque type de lien.',
    general: 'Téléchargeur de vidéos général',
  },
};

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getVideoDownloaderStaticParams().map((item) => ({ locale, platformSlug: item.platformSlug })),
  );
}

type VideoDownloaderPlatformPageProps = Readonly<{
  params: Promise<{ locale: string; platformSlug: string }>;
}>;

export async function generateMetadata({ params }: VideoDownloaderPlatformPageProps): Promise<Metadata> {
  const { locale: localeParam, platformSlug } = await params;
  const locale = resolveLocale(localeParam);
  const page = getVideoDownloaderPlatformPage(platformSlug);

  if (!page) {
    notFound();
  }

  const content = getLocalizedVideoDownloaderPlatformContent(page, locale);

  return buildLocalizedMetadata({
    locale,
    title: content.seoTitle,
    description: content.seoDescription,
    localePaths: getVideoDownloaderPlatformLocalePathMap(page),
    keywords: content.keywords,
  });
}

export default async function VideoDownloaderPlatformPage({ params }: VideoDownloaderPlatformPageProps) {
  const { locale: localeParam, platformSlug } = await params;
  const locale = resolveLocale(localeParam);
  const dictionary = getDictionary(locale);
  const page = getVideoDownloaderPlatformPage(platformSlug);
  const baseTool = getLocalizedToolBySlug(locale, toolSlug);

  if (!page || !baseTool) {
    notFound();
  }

  const content = getLocalizedVideoDownloaderPlatformContent(page, locale);
  const canonicalPath = getVideoDownloaderPlatformPath(page, locale);
  const generalPath = localizePath(locale, '/tools/video-downloader');
  const copy = pickLocale(linksSectionCopy, locale);

  const landingTool: ToolDefinition = {
    ...baseTool,
    name: content.title,
    h1: content.title,
    intro: content.intro,
    seoTitle: content.seoTitle,
    seoDescription: content.seoDescription,
    canonicalPath,
    primaryKeyword: content.keywords[0] ?? baseTool.primaryKeyword,
    secondaryKeywords: content.keywords.slice(1),
    searchIntent: pickLocale(localizedSearchIntent, locale),
    contentBlocks: content.contentBlocks,
    faq: content.faq,
  };

  const links = [
    {
      slug: 'general',
      path: generalPath,
      name: baseTool.name,
      description: copy.general,
    },
    ...getVideoDownloaderPlatformLinks(locale, page.slug),
  ];

  return (
    <>
      <JsonLd
        data={buildToolWebPageJsonLd({
          name: landingTool.name,
          description: landingTool.seoDescription,
          path: landingTool.canonicalPath,
          locale,
          keywords: [landingTool.primaryKeyword, ...landingTool.secondaryKeywords],
        })}
      />
      <JsonLd
        data={buildSoftwareApplicationJsonLd({
          name: landingTool.name,
          description: landingTool.seoDescription,
          path: landingTool.canonicalPath,
          category: 'UtilitiesApplication',
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: dictionary.common.home, path: localizePath(locale, '/') },
          { name: dictionary.common.tools, path: localizePath(locale, '/tools') },
          { name: baseTool.name, path: generalPath },
          { name: getPlatformDisplayName(page.platformId, locale), path: canonicalPath },
        ])}
      />
      <JsonLd data={buildFaqJsonLd(landingTool.faq)} />

      <ToolPageShell
        locale={locale}
        tool={landingTool}
        relatedTools={getLocalizedRelatedTools(locale, baseTool.id)}
        toolUi={
          <VideoDownloaderTool
            locale={locale}
            platform={page.platformId}
            placeholder={content.placeholder}
            hint={content.hint}
          />
        }
        afterContentSection={
          <VideoDownloaderPlatformLinks title={copy.title} description={copy.description} links={links} />
        }
      />
    </>
  );
}
