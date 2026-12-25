import type { Metadata } from 'next';
import { getTranslatedLocalePaths } from '@/data/locale-coverage';
import { getToolBySlug } from '@/data/tools-registry';
import { makeAbsoluteUrl, siteConfig } from '@/lib/site-config';
import { defaultLocale, localeMetadata, locales, type AppLocale, type Localized } from '@/lib/i18n/config';

const MAX_TITLE_WITH_BRAND = 60;
const MAX_TITLE = 65;

/** Search results cut long titles, so the brand is only added while the whole title still fits. */
const withBrand = (fullTitle: string): string => {
  const separator = fullTitle.lastIndexOf(' | ');
  const title = fullTitle.length > MAX_TITLE && separator > 20 ? fullTitle.slice(0, separator) : fullTitle;
  const branded = `${title} | ${siteConfig.siteName}`;
  return title.includes(siteConfig.siteName) || branded.length > MAX_TITLE_WITH_BRAND ? title : branded;
};

/** Social apps ignore SVG previews, so every share image is a 1200×630 PNG picked by tool category. */
const getShareImagePath = (localePaths: Partial<Record<AppLocale, string>>): string => {
  const [, section, slug] = (localePaths.en ?? '').split('/').filter(Boolean);
  const category = section === 'tools' && slug ? getToolBySlug(slug)?.category : undefined;
  if (category) return `/og/${category}.png`;
  return /-(?:name-symbols|username-generator|cheats?)$|^(?:invisible-character|cs2|gta)-/.test(section ?? '') ? '/og/gaming.png' : '/og/default.png';
};

type BuildLocalizedMetadataInput = {
  locale: AppLocale;
  title: string;
  description: string;
  localePaths: Partial<Localized< string>>;
  keywords?: string[];
};

const buildLanguageAlternates = (
  localePaths: Partial<Localized< string>>,
): Record<string, string> => {
  const alternates: Record<string, string> = {};

  locales.forEach((locale) => {
    const path = localePaths[locale];
    if (path) {
      alternates[localeMetadata[locale].hreflang] = makeAbsoluteUrl(path);
    }
  });

  const defaultPath = localePaths[defaultLocale] ?? Object.values(localePaths)[0];
  if (defaultPath) {
    alternates['x-default'] = makeAbsoluteUrl(defaultPath);
  }

  return alternates;
};

export const buildLocalizedMetadata = ({
  locale,
  title,
  description,
  localePaths,
  keywords = [],
}: BuildLocalizedMetadataInput): Metadata => {
  const translatedPaths = getTranslatedLocalePaths(localePaths);
  const shareImage = makeAbsoluteUrl(getShareImagePath(localePaths));
  const canonicalPath = translatedPaths[locale] ?? translatedPaths[defaultLocale] ?? localePaths[locale] ?? localePaths[defaultLocale] ?? Object.values(localePaths)[0];
  if (!canonicalPath) {
    throw new Error(`Missing canonical path for locale: ${locale}`);
  }

  const canonical = makeAbsoluteUrl(canonicalPath);
  const localeInfo = localeMetadata[locale];

  return {
    title: { absolute: withBrand(title) },
    description,
    keywords,
    alternates: {
      canonical,
      languages: buildLanguageAlternates(translatedPaths),
    },
    openGraph: {
      type: 'website',
      locale: localeInfo.openGraphLocale,
      url: canonical,
      title,
      description,
      siteName: siteConfig.siteName,
      images: [
        {
          url: shareImage,
          width: 1200,
          height: 630,
          type: 'image/png',
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [shareImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
  };
};
