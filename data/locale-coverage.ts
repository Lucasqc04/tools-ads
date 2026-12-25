import { getGamerUsernamePlatformResolutionBySlug, getLocalizedGamerUsernamePlatformContent } from '@/data/gamer-username-platform-pages';
import { getGtaSeoPageBySlug, getLocalizedGtaSeoContent } from '@/data/gta/gta-seo-pages';
import { getInvisiblePlatformResolutionBySlug } from '@/data/invisible-platform-pages';
import { getKeyboardShortcutsAppResolutionBySlug, getLocalizedKeyboardShortcutsAppContent } from '@/data/keyboard-shortcuts-app-pages';
import { getLocalizedMultiplicationTableContent, getMultiplicationTableResolutionBySlug } from '@/data/multiplication-table-pages';
import { getNicknameSymbolPlatformResolutionBySlug } from '@/data/nickname-symbol-platform-pages';
import { getLocalizedSymbolCategoryContent, getSymbolCategoryResolutionBySlug } from '@/data/symbol-category-pages';
import { getToolAliasPageBySlug } from '@/data/tool-alias-pages';
import { getLocalizedToolById, toolsRegistry } from '@/data/tools-registry';
import { locales, stripLocaleFromPathname, type AppLocale } from '@/lib/i18n/config';

/**
 * A page only competes in a language it is really written in. Chinese and French still fall back to
 * English in some tools: those addresses keep working, but their canonical is the English page and
 * they stay out of hreflang and the sitemap, so search engines never see duplicated English copy.
 */
type LocalePaths = Partial<Record<AppLocale, string>>;

const alwaysTranslated: ReadonlySet<AppLocale> = new Set<AppLocale>(['pt-br', 'en', 'es']);
const allLocales: ReadonlySet<AppLocale> = new Set<AppLocale>(locales);

const isOwnCopy = (locale: AppLocale, copy: string, englishCopy: string): boolean =>
  alwaysTranslated.has(locale) || (locale === 'zh' ? /[\u4e00-\u9fff]/.test(copy) : copy !== englishCopy);

const localesByCopy = (getIntro: (locale: AppLocale) => string): ReadonlySet<AppLocale> => {
  const englishCopy = getIntro('en');
  return new Set(locales.filter((locale) => isOwnCopy(locale, getIntro(locale), englishCopy)));
};

const toolLocalesCache = new Map<string, ReadonlySet<AppLocale>>();

export const getToolLocales = (toolId: string): ReadonlySet<AppLocale> => {
  const cached = toolLocalesCache.get(toolId);
  if (cached) return cached;
  const result = localesByCopy((locale) => getLocalizedToolById(locale, toolId)?.intro ?? '');
  toolLocalesCache.set(toolId, result);
  return result;
};

export const isToolTranslated = (toolId: string, locale: AppLocale): boolean => getToolLocales(toolId).has(locale);

const toolIdByPath = new Map<string, string>(
  toolsRegistry.flatMap((tool) => [
    [tool.canonicalPath, tool.id] as const,
    ...(tool.canonicalPathByLocale?.en ? [[tool.canonicalPathByLocale.en, tool.id] as const] : []),
  ]),
);

const getLandingLocales = (slug: string): ReadonlySet<AppLocale> => {
  if (getNicknameSymbolPlatformResolutionBySlug(slug) || getInvisiblePlatformResolutionBySlug(slug)) return allLocales;

  const symbols = getSymbolCategoryResolutionBySlug(slug);
  if (symbols) return localesByCopy((locale) => getLocalizedSymbolCategoryContent(symbols.page, locale).intro);

  const tables = getMultiplicationTableResolutionBySlug(slug);
  if (tables) return localesByCopy((locale) => getLocalizedMultiplicationTableContent(tables.page, locale).intro);

  const shortcuts = getKeyboardShortcutsAppResolutionBySlug(slug);
  if (shortcuts) return localesByCopy((locale) => getLocalizedKeyboardShortcutsAppContent(shortcuts.page, locale).intro);

  const usernames = getGamerUsernamePlatformResolutionBySlug(slug);
  if (usernames) return localesByCopy((locale) => getLocalizedGamerUsernamePlatformContent(usernames.page, locale).intro);

  const gta = getGtaSeoPageBySlug(slug);
  if (gta) return localesByCopy((locale) => getLocalizedGtaSeoContent(gta, locale).intro);

  const alias = getToolAliasPageBySlug(slug);
  const aliasTool = alias && toolsRegistry.find((tool) => tool.slug === alias.toolSlug);
  if (aliasTool) return getToolLocales(aliasTool.id);

  return allLocales;
};

/** Drops the languages this page is not translated into. Paths are matched by the page's first address. */
export const getTranslatedLocalePaths = (localePaths: LocalePaths): LocalePaths => {
  const reference = localePaths.en ?? Object.values(localePaths)[0];
  if (!reference) return localePaths;

  const path = stripLocaleFromPathname(reference);
  const segments = path.split('/').filter(Boolean);
  const translated =
    segments[0] === 'tools' && segments[1]
      ? getToolLocales(toolIdByPath.get(`/tools/${segments[1]}`) ?? '')
      : segments.length === 1
        ? getLandingLocales(segments[0])
        : allLocales;

  return Object.fromEntries(
    Object.entries(localePaths).filter(([locale]) => translated.has(locale as AppLocale)),
  ) as LocalePaths;
};
