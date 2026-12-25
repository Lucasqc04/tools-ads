import {
  getCryptoConversionResolutionBySlug,
  type CryptoConversionPage,
} from '@/data/crypto-conversion-pages';
import {
  getImageConversionResolutionBySlug,
  isIndexableImageConversionPage,
  type ImageConversionPage,
} from '@/data/image-conversion-pages';
import {
  getUniversalConversionResolutionBySlug,
} from '@/data/universal-converter-pages';
import { invisiblePlatformPages } from '@/data/invisible-platform-pages';
import { isNewTool } from '@/data/new-tools';
import { toolAliasKeywordSeeds } from '@/data/tool-alias-keywords';
import { getLocalizedToolBySlug, toolsRegistry } from '@/data/tools-registry';
import { localizePath, locales, type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';
import { invisiblePlatforms } from '@/lib/invisible-character';
import type { UniversalConversionId, UniversalPresetId } from '@/lib/universal-converter';

type LocalizedText = Localized< string>;

export type ToolAliasPage = {
  slug: string;
  toolSlug: string;
  keywordByLocale: LocalizedText;
  sourceLocales: AppLocale[];
  imageConversionSlug?: string;
  cryptoConversionSlug?: string;
  universalConversionSlug?: string;
  universalConversionId?: UniversalConversionId;
  universalPresetId?: UniversalPresetId;
  invisiblePlatformId?: string;
  invisiblePlatformSlug?: string;
};

export type ToolAliasLinkItem = {
  slug: string;
  path: string;
  label: string;
};

export type LocalizedToolAliasContent = {
  title: string;
  h1: string;
  intro: string;
  seoTitle: string;
  seoDescription: string;
  primaryKeyword: string;
  searchIntent: string;
};

const ROOT_RESERVED_SLUGS = new Set<string>([
  'about',
  'contact',
  'tools',
  'privacy-policy',
  'terms',
  'api',
  'sitemap',
  'sitemap.xml',
  'robots',
  'robots.txt',
]);

const DEFAULT_MAX_ALIASES_PER_LOCALE = 4;
const MAX_ALIASES_BY_TOOL: Record<string, number> = {
  'cs2-demo-viewer': 3,
  'criador-de-timelapse': 7,
  'estourador-de-audio': 7,
  'transcricao-de-audio-e-video': 5,
};

const getMaxAliasesPerLocale = (toolSlug: string): number =>
  MAX_ALIASES_BY_TOOL[toolSlug] ?? DEFAULT_MAX_ALIASES_PER_LOCALE;

const TOOL_SLUGS_WITH_DEDICATED_LANDING_PAGES = new Set([
  'nickname-symbol-generator',
  'symbols-to-copy',
  'multiplication-table-quiz',
  'keyboard-shortcuts',
  'gamer-username-generator',
  // Rotas canônicas próprias (sem renderizador de alias); evita URLs de alias que retornam 404.
  'cs2-crosshair-codes',
  'gta-cheat-codes',
]);

const legacyZhToolAliases: Record<string, Array<{ slug: string; keyword: string }>> = {
  'html-viewer': [
    { slug: 'free-html-viewer-online', keyword: '免费在线 HTML 预览工具' },
    { slug: 'html-editor-with-preview-and-console', keyword: '带预览和控制台的 HTML 编辑器' },
    { slug: 'free-html-editor-with-css-js-preview-and-console', keyword: '支持 CSS 和 JavaScript 预览的免费 HTML 编辑器' },
    { slug: 'html-css-js-preview', keyword: 'HTML、CSS 和 JavaScript 在线预览' },
  ],
  'jwt-decoder': [
    { slug: 'jwt-decoder-online', keyword: 'JWT 在线解码' },
    { slug: 'jwt-decoder-online-for-header-and-payload-inspection', keyword: '查看 JWT Header 和 Payload' },
    { slug: 'decode-jwt', keyword: '解码 JWT 令牌' },
  ],
  'pix-decoder': [
    { slug: 'pix-qr-code-decoder-online', keyword: 'Pix 二维码解码器' },
    { slug: 'pix-qr-code-decoder-generator', keyword: 'Pix 二维码解码与生成' },
    { slug: 'pix-qr-code-decoder-generator-online', keyword: '在线 Pix 二维码解码与生成' },
    { slug: 'pix-emv-decoder', keyword: 'Pix EMV 解析器' },
  ],
};

const LEGACY_ALIAS_SUFFIXES = [
  'sem-cadastro',
  'sem-login',
  'no-sign-up',
  'no-login',
  'sin-registro',
  'sin-login',
  'online',
  'gratis',
  'free',
  'rapido',
  'fast',
] as const;

const invisiblePlatformSlugByAliasToken: Record<string, string> = {
  cod: 'cod-mobile',
  ff: 'free-fire',
  lol: 'league-of-legends',
  cs2: 'counter-strike-2',
  csgo: 'counter-strike-2',
  pubg: 'pubg-mobile',
};

const invisiblePlatformCandidates = [...invisiblePlatforms].sort(
  (a, b) => b.slug.length - a.slug.length,
);

const invisiblePageSlugSet = new Set(
  invisiblePlatformPages.flatMap((page) => [page.slugPtBr, page.slugEn, page.slugEs]),
);

const sanitizeSlug = (value: string): string =>
  value
    .trim()
    .replaceAll('μ', 'u')
    .normalize('NFD')
    .replaceAll(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-+|-+$/g, '');

/** True when the address cannot represent the phrase, as with Chinese text. */
const hasLostCharacters = (value: string): boolean => /[\u3000-\u9fff\uff00-\uffef]/.test(value);

const normalizePhrase = (value: string): string =>
  value
    .replaceAll(/\s+/g, ' ')
    .replaceAll('\u00a0', ' ')
    .trim();

const humanizeSlug = (slug: string): string => slug.replaceAll('-', ' ');

const dedupe = <T,>(items: T[]): T[] => Array.from(new Set(items));

const pickKeywordForLocale = (
  locale: AppLocale,
  byLocale: Partial<Localized< string>>,
  slug: string,
): string =>
  byLocale[locale] ??
  byLocale['pt-br'] ??
  byLocale.en ??
  byLocale.es ??
  humanizeSlug(slug);

const collectToolKeywordSeeds = (toolSlug: string, locale: AppLocale): string[] => {
  const localizedTool = getLocalizedToolBySlug(locale, toolSlug);
  if (!localizedTool) {
    return [];
  }

  // French falls back to the English copy in tools not translated yet; do not mint pages for those.
  if (locale === 'fr' && localizedTool.intro === getLocalizedToolBySlug('en', toolSlug)?.intro) {
    return [];
  }

  // Newer tools only get two pages, each for a search that the main page does not already answer.
  if (isNewTool(toolSlug)) {
    return localizedTool.secondaryKeywords.slice(0, 2).map((phrase) => normalizePhrase(phrase));
  }

  const customSeeds = toolAliasKeywordSeeds[toolSlug]?.[locale] ?? [];

  return dedupe(
    [
      localizedTool.primaryKeyword,
      ...customSeeds,
      localizedTool.name,
      localizedTool.h1,
      ...localizedTool.secondaryKeywords,
    ]
      .map((phrase) => normalizePhrase(phrase))
      .filter(Boolean),
  );
};

const detectInvisiblePlatform = (
  slug: string,
): { invisiblePlatformId: string; invisiblePlatformSlug: string } | undefined => {
  const exact = invisiblePlatformCandidates.find(
    (platform) =>
      slug === platform.slug ||
      slug.endsWith(`-${platform.slug}`) ||
      slug.includes(`-${platform.slug}-`),
  );

  if (exact) {
    return {
      invisiblePlatformId: exact.id,
      invisiblePlatformSlug: exact.slug,
    };
  }

  const aliasMatch = Object.entries(invisiblePlatformSlugByAliasToken).find(
    ([token]) => slug === token || slug.endsWith(`-${token}`) || slug.includes(`-${token}-`),
  );

  if (!aliasMatch) {
    return undefined;
  }

  const [, platformSlug] = aliasMatch;
  const platform = invisiblePlatforms.find((item) => item.slug === platformSlug);
  if (!platform) {
    return undefined;
  }

  return {
    invisiblePlatformId: platform.id,
    invisiblePlatformSlug: platform.slug,
  };
};

const detectImageConversionSlug = (slug: string): string | undefined => {
  const resolution = getImageConversionResolutionBySlug(slug);
  return resolution && isIndexableImageConversionPage(resolution.page)
    ? resolution.page.slug
    : undefined;
};

const detectCryptoConversionSlug = (slug: string): string | undefined => {
  const resolution = getCryptoConversionResolutionBySlug(slug);
  return resolution?.page.slug;
};

const detectUniversalConversionSlug = (slug: string): string | undefined => {
  const resolution = getUniversalConversionResolutionBySlug(slug);
  return resolution?.page.slug;
};

const detectUniversalPresetId = (slug: string): UniversalPresetId | undefined => {
  if (slug.includes('gerador-md5') || slug.includes('gerador-sha')) {
    return 'all-hashes';
  }

  if (slug.includes('conversor-de-bases')) {
    return 'all-bases';
  }

  if (slug.includes('conversor-de-cifras')) {
    return 'all-classic-ciphers';
  }

  return undefined;
};

const shouldKeepAliasSlug = (slug: string): boolean => {
  if (!slug || slug.length < 4 || slug.length > 96) {
    return false;
  }

  if (ROOT_RESERVED_SLUGS.has(slug)) {
    return false;
  }

  if (invisiblePageSlugSet.has(slug)) {
    return false;
  }

  if (slug.startsWith('tools-')) {
    return false;
  }

  return true;
};

const aliasEnrichers: Record<string, (basePage: ToolAliasPage) => void> = {
  'image-converter': (basePage) => {
    const imageConversionSlug = detectImageConversionSlug(basePage.slug);
    if (imageConversionSlug) {
      basePage.imageConversionSlug = imageConversionSlug;
    }
  },
  'crypto-unit-converter': (basePage) => {
    const cryptoConversionSlug = detectCryptoConversionSlug(basePage.slug);
    if (cryptoConversionSlug) {
      basePage.cryptoConversionSlug = cryptoConversionSlug;
    }
  },
  'conversor-universal': (basePage) => {
    const universalConversionSlug = detectUniversalConversionSlug(basePage.slug);
    if (universalConversionSlug) {
      const resolution = getUniversalConversionResolutionBySlug(universalConversionSlug);
      if (resolution) {
        basePage.universalConversionSlug = universalConversionSlug;
        basePage.universalConversionId = resolution.conversionId;
      }
    }

    const universalPresetId = detectUniversalPresetId(basePage.slug);
    if (universalPresetId) {
      basePage.universalPresetId = universalPresetId;
    }
  },
  'invisible-character': (basePage) => {
    const platformMatch = detectInvisiblePlatform(basePage.slug);
    if (platformMatch) {
      basePage.invisiblePlatformId = platformMatch.invisiblePlatformId;
      basePage.invisiblePlatformSlug = platformMatch.invisiblePlatformSlug;
    }
  },
};

const enrichAliasByTool = (basePage: ToolAliasPage): ToolAliasPage => {
  const enricher = aliasEnrichers[basePage.toolSlug];
  if (enricher) {
    enricher(basePage);
  }

  return basePage;
};

const buildToolAliasPages = (): ToolAliasPage[] => {
  const usedSlugs = new Set<string>();
  const pages: ToolAliasPage[] = [];

  toolsRegistry.forEach((tool) => {
    if (TOOL_SLUGS_WITH_DEDICATED_LANDING_PAGES.has(tool.slug)) {
      return;
    }

    const keywordBucket = new Map<string, Partial<Localized< string>>>();

    legacyZhToolAliases[tool.slug]?.forEach(({ slug, keyword }) => {
      keywordBucket.set(slug, { zh: keyword });
    });

    locales.forEach((locale) => {
      const phrases = collectToolKeywordSeeds(tool.slug, locale).slice(0, getMaxAliasesPerLocale(tool.slug));

      phrases.forEach((phrase) => {
        const slug = sanitizeSlug(phrase);
        // A Chinese phrase leaves only its Latin words in the address (/zh/fortnite); those pages mean nothing.
        if (!shouldKeepAliasSlug(slug) || hasLostCharacters(phrase)) {
          return;
        }

        // Do not publish a second page with the tool's own name. Older pages of this kind stay online.
        const repeatsToolName = slug === sanitizeSlug(getLocalizedToolBySlug(locale, tool.slug)?.name ?? '');
        if (repeatsToolName && (locale === 'fr' || tool.slug === 'video-downloader')) {
          return;
        }

        const current = keywordBucket.get(slug) ?? {};
        if (!current[locale]) {
          current[locale] = phrase;
          keywordBucket.set(slug, current);
        }
      });
    });

    const sortedAliases = Array.from(keywordBucket.entries());

    sortedAliases.forEach(([slug, byLocale]) => {
      if (usedSlugs.has(slug)) {
        return;
      }

      const keywordByLocale: LocalizedText = {
        'pt-br':
          byLocale['pt-br'] ??
          getLocalizedToolBySlug('pt-br', tool.slug)?.primaryKeyword ??
          pickKeywordForLocale('pt-br', byLocale, slug),
        en:
          byLocale.en ??
          getLocalizedToolBySlug('en', tool.slug)?.primaryKeyword ??
          pickKeywordForLocale('en', byLocale, slug),
        es:
          byLocale.es ??
          getLocalizedToolBySlug('es', tool.slug)?.primaryKeyword ??
          pickKeywordForLocale('es', byLocale, slug),
        zh:
          byLocale.zh ??
          getLocalizedToolBySlug('zh', tool.slug)?.primaryKeyword ??
          pickKeywordForLocale('zh', byLocale, slug),
        fr:
          byLocale.fr ??
          getLocalizedToolBySlug('fr', tool.slug)?.primaryKeyword ??
          pickKeywordForLocale('fr', byLocale, slug),
      };

      const basePage: ToolAliasPage = {
        slug,
        toolSlug: tool.slug,
        keywordByLocale,
        sourceLocales: locales.filter((locale) => Boolean(byLocale[locale])),
      };

      pages.push(enrichAliasByTool(basePage));
      usedSlugs.add(slug);
    });
  });

  return pages.sort((a, b) => a.slug.localeCompare(b.slug));
};

export const toolAliasPages: ToolAliasPage[] = buildToolAliasPages();

const toolAliasPageBySlug = new Map(toolAliasPages.map((page) => [page.slug, page]));
const explicitAliasToolSlugBySlug = new Map<string, string>();

toolsRegistry.forEach((tool) => {
  if (TOOL_SLUGS_WITH_DEDICATED_LANDING_PAGES.has(tool.slug)) {
    return;
  }

  locales.forEach((locale) => {
    collectToolKeywordSeeds(tool.slug, locale).forEach((phrase) => {
      const slug = sanitizeSlug(phrase);
      if (shouldKeepAliasSlug(slug) && !explicitAliasToolSlugBySlug.has(slug)) {
        explicitAliasToolSlugBySlug.set(slug, tool.slug);
      }
    });
  });
});

export const getToolAliasPageBySlug = (slug: string): ToolAliasPage | undefined =>
  toolAliasPageBySlug.get(slug);

export const getLegacyToolAliasPageBySlug = (slug: string): ToolAliasPage | undefined => {
  for (const suffix of LEGACY_ALIAS_SUFFIXES) {
    const suffixToken = `-${suffix}`;
    if (!slug.endsWith(suffixToken)) {
      continue;
    }

    const baseSlug = slug.slice(0, -suffixToken.length);
    const page = getToolAliasPageBySlug(baseSlug);
    if (page) {
      return page;
    }
  }

  return undefined;
};

export const getLegacyToolAliasToolSlugBySlug = (slug: string): string | undefined => {
  const exactToolSlug = explicitAliasToolSlugBySlug.get(slug);
  if (exactToolSlug) {
    return exactToolSlug;
  }

  for (const suffix of LEGACY_ALIAS_SUFFIXES) {
    const suffixToken = `-${suffix}`;
    if (!slug.endsWith(suffixToken)) {
      continue;
    }

    const baseSlug = slug.slice(0, -suffixToken.length);
    const toolSlug = explicitAliasToolSlugBySlug.get(baseSlug);
    if (toolSlug) {
      return toolSlug;
    }
  }

  return undefined;
};

export const getToolAliasStaticParamsByLocale = (
  locale: AppLocale,
): Array<{ platformPageSlug: string }> => {
  if (!locale) {
    return [];
  }

  return toolAliasPages
    .filter((page) => page.sourceLocales.includes(locale))
    .map((page) => ({
      platformPageSlug: page.slug,
    }));
};

export const getToolAliasPathByLocale = (
  page: ToolAliasPage,
  locale: AppLocale,
): string => localizePath(locale, `/${page.slug}`);

export const getToolAliasLocalePathMap = (
  page: ToolAliasPage,
): Partial<Localized< string>> =>
  Object.fromEntries(
    page.sourceLocales.map((locale) => [locale, getToolAliasPathByLocale(page, locale)]),
  );

export const getLocalizedToolAliasLabel = (
  page: ToolAliasPage,
  locale: AppLocale,
): string => toDisplayPhrase(pickLocale(page.keywordByLocale, locale));

const DISPLAY_WORDS: Record<string, string> = Object.fromEntries(
  (
    'AI API ASCII AVIF BMP BOLT11 CNPJ COD CPF CPS CS2 CSS CSV DNS DPI EMV EXIF FPS GIF GTA HEIC HEX HTML HTTP HTTPS IA ID IP ' +
    'ISO JPEG JPG JS JSON JWT LNURL MD5 MP3 MP4 OBS OTP PC PDF PNG QA QR RGB ROT13 SEO SHA SHA256 SQL SVG TOTP TXT URL URLs UTC ' +
    'UTF UUID UUIDs WAV WebM WebP Wi-Fi XML YAML ZIP ZPL 2FA ' +
    'Android Bitcoin Brasil Bluetooth CapCut Chrome CoinGecko Discord DoH Excel Facebook Figma Fortnite GitHub Google Gmail ' +
    'Instagram iPhone Java JavaScript Lightning LinkedIn Markdown Minecraft Pix Pinterest Pokemon PowerPoint Python ' +
    'Reddit Roblox Telegram TikTok Twitch Twitter TypeScript Unicode Unix Valorant VSCode WhatsApp Windows YouTube Zalgo'
  )
    .split(' ')
    .map((word) => [word.toLowerCase(), word]),
);

/** Search phrases are stored in lower case. Titles need "JWT", "WhatsApp" and a capital first letter. */
const toDisplayPhrase = (value: string): string => {
  const phrase = value.replace(/[\p{L}\p{N}][\p{L}\p{N}-]*/gu, (word) =>
    word === word.toLowerCase() ? (DISPLAY_WORDS[word] ?? word) : word,
  );
  return phrase.startsWith('iPhone') ? phrase : phrase.charAt(0).toLocaleUpperCase() + phrase.slice(1);
};

const toComparable = (value: string): string => sanitizeSlug(value).replaceAll('-', '');

const TITLE_LIMIT = 60;
const DESCRIPTION_LIMIT = 160;

const joinWithinLimit = (first: string, second: string, separator: string, limit: number): string => {
  const isRepeated =
    toComparable(first).includes(toComparable(second)) || toComparable(second).startsWith(toComparable(first));
  const joined = `${first}${separator}${second}`;
  return isRepeated || joined.length > limit ? first : joined;
};

/** Keeps the phrase and whole sentences of the summary that fit in a search snippet. */
const joinDescription = (keyword: string, summary: string): string => {
  const full = `${keyword}: ${summary}`;
  if (full.length <= DESCRIPTION_LIMIT) return full;
  if (summary.length <= DESCRIPTION_LIMIT) return summary;

  const cut = summary.slice(0, DESCRIPTION_LIMIT);
  const sentenceEnd = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('。'));
  return sentenceEnd > 60 ? cut.slice(0, sentenceEnd + 1) : `${cut.slice(0, cut.lastIndexOf(' '))}…`;
};

export const getLocalizedToolAliasContent = (
  page: ToolAliasPage,
  locale: AppLocale,
  toolName: string,
): LocalizedToolAliasContent => {
  const keyword = getLocalizedToolAliasLabel(page, locale);
  const tool = getLocalizedToolBySlug(locale, page.toolSlug);
  const summary = tool?.shortDescription ?? toolName;

  return {
    title: keyword,
    h1: keyword,
    intro: tool?.intro ?? summary,
    seoTitle: joinWithinLimit(keyword, toolName, ' | ', TITLE_LIMIT),
    seoDescription: joinDescription(keyword, summary),
    primaryKeyword: keyword,
    searchIntent: tool?.searchIntent ?? summary,
  };
};

export const getRelatedToolAliasPages = (
  toolSlug: string,
  currentSlug: string,
  locale: AppLocale,
  limit = 4,
): ToolAliasPage[] => {
  const preferredSlugs = (toolAliasKeywordSeeds[toolSlug]?.[locale] ?? []).map(sanitizeSlug);
  const priority = new Map(preferredSlugs.map((slug, index) => [slug, index]));

  const siblings = toolAliasPages
    .filter((page) => page.toolSlug === toolSlug && page.sourceLocales.includes(locale))
    .sort((left, right) =>
      (priority.get(left.slug) ?? Number.MAX_SAFE_INTEGER) -
      (priority.get(right.slug) ?? Number.MAX_SAFE_INTEGER),
    );

  // Start after the current page and wrap around, so that every sibling is linked from somewhere.
  const start = siblings.findIndex((page) => page.slug === currentSlug) + 1;
  return [...siblings.slice(start), ...siblings.slice(0, start)]
    .filter((page) => page.slug !== currentSlug)
    .slice(0, limit);
};

export const toLocalizedToolAliasLink = (
  page: ToolAliasPage,
  locale: AppLocale,
): ToolAliasLinkItem => ({
  slug: page.slug,
  path: getToolAliasPathByLocale(page, locale),
  label: getLocalizedToolAliasLabel(page, locale),
});

export const getToolAliasImagePreset = (
  page: ToolAliasPage,
): Pick<ImageConversionPage, 'fromFormatId' | 'toFormatId'> | undefined => {
  if (!page.imageConversionSlug) {
    return undefined;
  }

  const resolution = getImageConversionResolutionBySlug(page.imageConversionSlug);
  if (!resolution) {
    return undefined;
  }

  return {
    fromFormatId: resolution.page.fromFormatId,
    toFormatId: resolution.page.toFormatId,
  };
};

export const getToolAliasCryptoPreset = (
  page: ToolAliasPage,
): Pick<CryptoConversionPage, 'assetId' | 'fromUnitId' | 'toUnitId'> | undefined => {
  if (!page.cryptoConversionSlug) {
    return undefined;
  }

  const resolution = getCryptoConversionResolutionBySlug(page.cryptoConversionSlug);
  if (!resolution) {
    return undefined;
  }

  return {
    assetId: resolution.page.assetId,
    fromUnitId: resolution.page.fromUnitId,
    toUnitId: resolution.page.toUnitId,
  };
};

export const getToolAliasUniversalPreset = (
  page: ToolAliasPage,
): {
  conversionId?: UniversalConversionId;
  presetId?: UniversalPresetId;
  exampleInput?: string;
} | undefined => {
  if (!page.universalConversionSlug && !page.universalPresetId) {
    return undefined;
  }

  let exampleInput: string | undefined;

  if (page.universalConversionSlug) {
    const resolution = getUniversalConversionResolutionBySlug(page.universalConversionSlug);
    exampleInput = resolution?.page.exampleInput;
  }

  return {
    conversionId: page.universalConversionId,
    presetId: page.universalPresetId,
    exampleInput,
  };
};
