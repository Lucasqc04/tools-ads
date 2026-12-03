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
import { toolAliasKeywordSeeds } from '@/data/tool-alias-keywords';
import { getLocalizedToolBySlug, toolsRegistry } from '@/data/tools-registry';
import { localizePath, locales, type AppLocale } from '@/lib/i18n/config';
import { invisiblePlatforms } from '@/lib/invisible-character';
import type { UniversalConversionId, UniversalPresetId } from '@/lib/universal-converter';

type LocalizedText = Record<AppLocale, string>;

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

const normalizePhrase = (value: string): string =>
  value
    .replaceAll(/\s+/g, ' ')
    .replaceAll('\u00a0', ' ')
    .trim();

const humanizeSlug = (slug: string): string => slug.replaceAll('-', ' ');

const dedupe = <T,>(items: T[]): T[] => Array.from(new Set(items));

const pickKeywordForLocale = (
  locale: AppLocale,
  byLocale: Partial<Record<AppLocale, string>>,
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

    const keywordBucket = new Map<string, Partial<Record<AppLocale, string>>>();

    legacyZhToolAliases[tool.slug]?.forEach(({ slug, keyword }) => {
      keywordBucket.set(slug, { zh: keyword });
    });

    locales.forEach((locale) => {
      const phrases = collectToolKeywordSeeds(tool.slug, locale).slice(0, getMaxAliasesPerLocale(tool.slug));

      phrases.forEach((phrase) => {
        const slug = sanitizeSlug(phrase);
        if (!shouldKeepAliasSlug(slug)) {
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
): Partial<Record<AppLocale, string>> =>
  Object.fromEntries(
    page.sourceLocales.map((locale) => [locale, getToolAliasPathByLocale(page, locale)]),
  );

export const getLocalizedToolAliasLabel = (
  page: ToolAliasPage,
  locale: AppLocale,
): string => page.keywordByLocale[locale];

const aliasIntroByLocale: Record<AppLocale, (keyword: string, toolName: string) => string> = {
  'pt-br': (keyword, toolName) =>
    `Versao dedicada para ${keyword}. Use ${toolName} com o mesmo fluxo completo da ferramenta principal, sem cadastro e sem login.`,
  en: (keyword, toolName) =>
    `Dedicated variation for ${keyword}. Use ${toolName} with the full workflow from the main tool, with no sign-up and no login.`,
  es: (keyword, toolName) =>
    `Variacion dedicada para ${keyword}. Usa ${toolName} con el flujo completo de la herramienta principal, sin registro y sin login.`,
  zh: (keyword, toolName) =>
    `专为${keyword}打造的页面。使用${toolName},体验与主工具完全相同的完整流程,无需注册,无需登录。`,
};

const aliasSearchIntentByLocale: Record<
  AppLocale,
  (keyword: string, toolName: string) => string
> = {
  'pt-br': (keyword, toolName) =>
    `Usuarios buscando ${keyword} e querendo resolver a tarefa direto no ${toolName} com rapidez.`,
  en: (keyword, toolName) =>
    `Users searching for ${keyword} and expecting to complete the task quickly with ${toolName}.`,
  es: (keyword, toolName) =>
    `Usuarios que buscan ${keyword} y esperan resolver la tarea rapido con ${toolName}.`,
  zh: (keyword, toolName) => `搜索${keyword}并希望通过${toolName}快速完成任务的用户。`,
};

const aliasSeoDescriptionByLocale: Record<
  AppLocale,
  (keyword: string, toolName: string) => string
> = {
  'pt-br': (keyword, toolName) =>
    `Use ${toolName} para ${keyword} online, gratis, sem cadastro, sem login e com execucao rapida direto no navegador.`,
  en: (keyword, toolName) =>
    `Use ${toolName} for ${keyword} online, free, with no sign-up, no login, and fast in-browser execution.`,
  es: (keyword, toolName) =>
    `Usa ${toolName} para ${keyword} online, gratis, sin registro, sin login y con ejecucion rapida en el navegador.`,
  zh: (keyword, toolName) =>
    `使用${toolName}在线完成${keyword},免费、无需注册、无需登录,直接在浏览器中快速运行。`,
};

export const getLocalizedToolAliasContent = (
  page: ToolAliasPage,
  locale: AppLocale,
  toolName: string,
): LocalizedToolAliasContent => {
  const keyword = page.keywordByLocale[locale];

  return {
    title: `${toolName} - ${keyword}`,
    h1: `${toolName}: ${keyword}`,
    intro: aliasIntroByLocale[locale](keyword, toolName),
    seoTitle: `${keyword} | ${toolName}`,
    seoDescription: aliasSeoDescriptionByLocale[locale](keyword, toolName),
    primaryKeyword: keyword,
    searchIntent: aliasSearchIntentByLocale[locale](keyword, toolName),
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

  return toolAliasPages
    .filter(
      (page) =>
        page.toolSlug === toolSlug &&
        page.slug !== currentSlug &&
        page.sourceLocales.includes(locale),
    )
    .sort((left, right) =>
      (priority.get(left.slug) ?? Number.MAX_SAFE_INTEGER) -
      (priority.get(right.slug) ?? Number.MAX_SAFE_INTEGER),
    )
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
