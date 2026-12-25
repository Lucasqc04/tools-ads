import {
  cryptoConversionPages,
  getCryptoConversionLocalePathMap,
} from '@/data/crypto-conversion-pages';
import {
  gamerUsernamePlatformPages,
  getGamerUsernamePlatformLocalePathMap,
} from '@/data/gamer-username-platform-pages';
import { getGtaSeoLocalePathMap, getLocalizedGtaSeoLabel, gtaSeoPages } from '@/data/gta/gta-seo-pages';
import {
  getImageConversionLocalePathMap,
  imageConversionPages,
  isIndexableImageConversionPage,
} from '@/data/image-conversion-pages';
import { getInvisiblePlatformLocalePathMap, invisiblePlatformPages } from '@/data/invisible-platform-pages';
import {
  getKeyboardShortcutsAppLocalePathMap,
  keyboardShortcutsAppPages,
  toLocalizedKeyboardShortcutsAppLink,
} from '@/data/keyboard-shortcuts-app-pages';
import { getTranslatedLocalePaths } from '@/data/locale-coverage';
import {
  getMultiplicationTableLocalePathMap,
  multiplicationTablePages,
  toLocalizedMultiplicationTableLink,
} from '@/data/multiplication-table-pages';
import {
  getNicknameSymbolPlatformLocalePathMap,
  nicknameSymbolPlatformPages,
} from '@/data/nickname-symbol-platform-pages';
import {
  getSymbolCategoryLocalePathMap,
  symbolCategoryPages,
  toLocalizedSymbolCategoryLink,
} from '@/data/symbol-category-pages';
import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';

export type HubLink = { path: string; label: string };
export type HubLinkGroup = { title: string; links: HubLink[] };

type LocalePaths = Partial<Record<AppLocale, string>>;

const titles = {
  nickname: { 'pt-br': 'Símbolos por jogo', en: 'Symbols by game', es: 'Símbolos por juego', zh: '按游戏查看符号', fr: 'Symboles par jeu' },
  invisible: { 'pt-br': 'Caractere invisível por jogo e app', en: 'Invisible character by game and app', es: 'Carácter invisible por juego y app', zh: '按游戏和应用查看隐藏字符', fr: 'Caractère invisible par jeu et application' },
  username: { 'pt-br': 'Nicks por jogo', en: 'Usernames by game', es: 'Nombres por juego', zh: '按游戏查看昵称', fr: 'Pseudos par jeu' },
  symbols: { 'pt-br': 'Símbolos por tipo', en: 'Symbols by type', es: 'Símbolos por tipo', zh: '按类型查看符号', fr: 'Symboles par type' },
  conversions: { 'pt-br': 'Todas as conversões', en: 'All conversions', es: 'Todas las conversiones', zh: '全部转换', fr: 'Toutes les conversions' },
  tables: { 'pt-br': 'Todas as tabuadas', en: 'All times tables', es: 'Todas las tablas', zh: '全部乘法表', fr: 'Toutes les tables' },
  gta: { 'pt-br': 'Códigos por jogo e tipo', en: 'Cheats by game and type', es: 'Códigos por juego y tipo', zh: '按游戏和类型查看作弊码', fr: 'Codes par jeu et par type' },
  shortcuts: { 'pt-br': 'Atalhos por programa', en: 'Shortcuts by app', es: 'Atajos por programa', zh: '按应用查看快捷键', fr: 'Raccourcis par application' },
} satisfies Record<string, Localized<string>>;

const toLinks = <Page,>(
  pages: Page[],
  locale: AppLocale,
  toPaths: (page: Page) => LocalePaths,
  toLabel: (page: Page) => string,
): HubLink[] =>
  pages.flatMap((page) => {
    const path = getTranslatedLocalePaths(toPaths(page))[locale];
    return path ? [{ path, label: toLabel(page) }] : [];
  });

const groupsByToolSlug: Record<string, (locale: AppLocale) => HubLinkGroup> = {
  'nickname-symbol-generator': (locale) => ({
    title: pickLocale(titles.nickname, locale),
    links: toLinks(nicknameSymbolPlatformPages, locale, getNicknameSymbolPlatformLocalePathMap, (page) => page.platformName),
  }),
  'invisible-character': (locale) => ({
    title: pickLocale(titles.invisible, locale),
    links: toLinks(invisiblePlatformPages, locale, getInvisiblePlatformLocalePathMap, (page) => page.platformName),
  }),
  'gamer-username-generator': (locale) => ({
    title: pickLocale(titles.username, locale),
    links: toLinks(gamerUsernamePlatformPages, locale, getGamerUsernamePlatformLocalePathMap, (page) => page.gameName),
  }),
  'symbols-to-copy': (locale) => ({
    title: pickLocale(titles.symbols, locale),
    links: toLinks(symbolCategoryPages, locale, getSymbolCategoryLocalePathMap, (page) => toLocalizedSymbolCategoryLink(page, locale).name),
  }),
  'image-converter': (locale) => ({
    title: pickLocale(titles.conversions, locale),
    links: toLinks(
      imageConversionPages.filter(isIndexableImageConversionPage),
      locale,
      getImageConversionLocalePathMap,
      (page) => `${page.fromLabel} → ${page.toLabel}`,
    ),
  }),
  'crypto-unit-converter': (locale) => ({
    title: pickLocale(titles.conversions, locale),
    links: toLinks(cryptoConversionPages, locale, getCryptoConversionLocalePathMap, (page) => `${page.fromLabel} → ${page.toLabel}`),
  }),
  'multiplication-table-quiz': (locale) => ({
    title: pickLocale(titles.tables, locale),
    links: toLinks(multiplicationTablePages, locale, getMultiplicationTableLocalePathMap, (page) => toLocalizedMultiplicationTableLink(page, locale).name),
  }),
  'gta-cheat-codes': (locale) => ({
    title: pickLocale(titles.gta, locale),
    links: toLinks(gtaSeoPages, locale, getGtaSeoLocalePathMap, (page) => getLocalizedGtaSeoLabel(page, locale)),
  }),
  'keyboard-shortcuts': (locale) => ({
    title: pickLocale(titles.shortcuts, locale),
    links: toLinks(keyboardShortcutsAppPages, locale, getKeyboardShortcutsAppLocalePathMap, (page) => toLocalizedKeyboardShortcutsAppLink(page, locale).name),
  }),
};

/** Every landing page of a tool, so that none depends only on the sitemap to be found. */
export const getHubLinkGroup = (toolSlug: string, locale: AppLocale): HubLinkGroup | null => {
  const group = groupsByToolSlug[toolSlug]?.(locale);
  return group?.links.length ? group : null;
};
