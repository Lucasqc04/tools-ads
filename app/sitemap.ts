import type { MetadataRoute } from 'next';
import { cryptoConversionPages, getCryptoConversionLocalePathMap } from '@/data/crypto-conversion-pages';
import {
  getImageConversionLocalePathMap,
  imageConversionPages,
  isIndexableImageConversionPage,
} from '@/data/image-conversion-pages';
import { getInvisiblePlatformLocalePathMap, invisiblePlatformPages } from '@/data/invisible-platform-pages';
import { getTranslatedLocalePaths } from '@/data/locale-coverage';
import {
  getNicknameSymbolPlatformLocalePathMap,
  nicknameSymbolPlatformPages,
} from '@/data/nickname-symbol-platform-pages';
import { getSymbolCategoryLocalePathMap, symbolCategoryPages } from '@/data/symbol-category-pages';
import { getMultiplicationTableLocalePathMap, multiplicationTablePages } from '@/data/multiplication-table-pages';
import {
  getKeyboardShortcutsAppLocalePathMap,
  keyboardShortcutsAppPages,
} from '@/data/keyboard-shortcuts-app-pages';
import {
  gamerUsernamePlatformPages,
  getGamerUsernamePlatformLocalePathMap,
} from '@/data/gamer-username-platform-pages';
import { getGtaSeoLocalePathMap, gtaSeoPages } from '@/data/gta/gta-seo-pages';
import { getVideoDownloaderPlatformLocalePathMap, videoDownloaderPlatformPages } from '@/data/video-downloader-pages';
import { getToolAliasLocalePathMap, toolAliasPages } from '@/data/tool-alias-pages';
import { getToolLocalePathMap, toolsRegistry } from '@/data/tools-registry';
import { buildLocalePathMap, defaultLocale, localeMetadata, type AppLocale } from '@/lib/i18n/config';
import { makeAbsoluteUrl } from '@/lib/site-config';

type LocalePaths = Partial<Record<AppLocale, string>>;

/** Date of the last content revision. Update it when the copy changes, never on every build. */
const contentLastModified = new Date('2026-12-25T00:00:00.000Z');

const institutionalPaths = ['/', '/tools', '/about', '/contact', '/privacy-policy', '/terms'];

/** One entry per translated language, each listing every language version (hreflang). */
const toEntries = (localePaths: LocalePaths): MetadataRoute.Sitemap => {
  const translated = Object.entries(getTranslatedLocalePaths(localePaths)) as Array<[AppLocale, string]>;
  const languages: Record<string, string> = Object.fromEntries(
    translated.map(([locale, path]) => [localeMetadata[locale].hreflang, makeAbsoluteUrl(path)]),
  );
  const defaultPath = Object.fromEntries(translated)[defaultLocale];
  if (defaultPath) languages['x-default'] = makeAbsoluteUrl(defaultPath);

  return translated.map(([, path]) => ({
    url: makeAbsoluteUrl(path),
    lastModified: contentLastModified,
    ...(translated.length > 1 ? { alternates: { languages } } : {}),
  }));
};

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: LocalePaths[] = [
    ...institutionalPaths.map(buildLocalePathMap),
    ...toolsRegistry.map(getToolLocalePathMap),
    ...nicknameSymbolPlatformPages.map(getNicknameSymbolPlatformLocalePathMap),
    ...invisiblePlatformPages.map(getInvisiblePlatformLocalePathMap),
    ...videoDownloaderPlatformPages.map(getVideoDownloaderPlatformLocalePathMap),
    ...symbolCategoryPages.map(getSymbolCategoryLocalePathMap),
    ...gamerUsernamePlatformPages.map(getGamerUsernamePlatformLocalePathMap),
    ...gtaSeoPages.map(getGtaSeoLocalePathMap),
    ...keyboardShortcutsAppPages.map(getKeyboardShortcutsAppLocalePathMap),
    ...multiplicationTablePages.map(getMultiplicationTableLocalePathMap),
    ...imageConversionPages.filter(isIndexableImageConversionPage).map(getImageConversionLocalePathMap),
    ...cryptoConversionPages.map(getCryptoConversionLocalePathMap),
    ...toolAliasPages.map(getToolAliasLocalePathMap),
  ];

  return Array.from(new Map(pages.flatMap(toEntries).map((entry) => [entry.url, entry])).values());
}
