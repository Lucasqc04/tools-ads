import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { notFound, permanentRedirect } from 'next/navigation';
import { JsonLd } from '@/components/shared/json-ld';
import { Cs2ToolSuite } from '@/components/tools/cs2-tool-suite';
import {
  frontOnlyToolSoftwareCategory,
  renderFrontOnlyToolUi,
} from '@/components/tools/front-only-tool-router';
import { CryptoConversionLinks } from '@/components/tools/crypto-conversion-links';
import { CryptoUnitConverterTool } from '@/components/tools/crypto-unit-converter';
import { PlatformAliasToolRouter } from '@/components/tools/platform-alias-tool-router';
import { ImageConversionLinks } from '@/components/tools/image-conversion-links';
import { InvisibleCharacterTool } from '@/components/tools/invisible-character-tool';
import { InvisiblePlatformLinks } from '@/components/tools/invisible-platform-links';
import { NicknameSymbolGeneratorTool } from '@/components/tools/nickname-symbol-generator-tool';
import { NicknameSymbolPlatformLinks } from '@/components/tools/nickname-symbol-platform-links';
import { SymbolsToCopyTool } from '@/components/tools/symbols-to-copy-tool';
import { SymbolCategoryLinks } from '@/components/tools/symbol-category-links';
import { MultiplicationTableQuizTool } from '@/components/tools/multiplication-table-quiz-tool';
import { MultiplicationTableLinks } from '@/components/tools/multiplication-table-links';
import { KeyboardShortcutsTool } from '@/components/tools/keyboard-shortcuts-tool';
import { KeyboardShortcutsAppLinks } from '@/components/tools/keyboard-shortcuts-app-links';
import { GamerUsernameGeneratorTool } from '@/components/tools/gamer-username-generator-tool';
import { GamerUsernamePlatformLinks } from '@/components/tools/gamer-username-platform-links';
import { GtaCheatCodesTool } from '@/components/tools/gta-cheat-codes-tool';
import { ToolAliasLinks } from '@/components/tools/tool-alias-links';
import { ToolPageShell } from '@/components/tools/tool-page-shell';
import {
  getFeaturedCryptoConversionPages,
  getLocalizedCryptoConversionContent,
  getRelatedCryptoConversionPages,
  getCryptoConversionResolutionBySlug,
  toLocalizedCryptoConversionLink,
} from '@/data/crypto-conversion-pages';
import {
  getFeaturedImageConversionPages,
  getImageConversionResolutionBySlug,
  getLocalizedImageConversionContent,
  getRelatedImageConversionPages,
  toLocalizedImageConversionLink,
} from '@/data/image-conversion-pages';
import {
  getInvisiblePlatformLocalePathMap,
  getInvisiblePlatformPathByLocale,
  getInvisiblePlatformResolutionBySlug,
  getInvisiblePlatformSlugByLocale,
  getInvisiblePlatformStaticParamsByLocale,
  getLocalizedInvisiblePlatformContent,
  getRelatedInvisiblePlatformPages,
  getFeaturedInvisiblePlatformPages,
  invisiblePlatformPages,
  toLocalizedInvisiblePlatformLink,
} from '@/data/invisible-platform-pages';
import {
  getLocalizedNicknameSymbolPlatformContent,
  getNicknameSymbolPlatformLocalePathMap,
  getNicknameSymbolPlatformPathByLocale,
  getNicknameSymbolPlatformResolutionBySlug,
  getNicknameSymbolPlatformSlugByLocale,
  getNicknameSymbolPlatformStaticParamsByLocale,
  getRelatedNicknameSymbolPlatformPages,
  toLocalizedNicknameSymbolPlatformLink,
} from '@/data/nickname-symbol-platform-pages';
import {
  getLocalizedSymbolCategoryContent,
  getSymbolCategoryLocalePathMap,
  getSymbolCategoryPathByLocale,
  getSymbolCategoryResolutionBySlug,
  getSymbolCategorySlugByLocale,
  getSymbolCategoryStaticParamsByLocale,
  getRelatedSymbolCategoryPages,
  toLocalizedSymbolCategoryLink,
} from '@/data/symbol-category-pages';
import {
  getLocalizedMultiplicationTableContent,
  getMultiplicationTableLocalePathMap,
  getMultiplicationTablePathByLocale,
  getMultiplicationTableResolutionBySlug,
  getMultiplicationTableSlugByLocale,
  getMultiplicationTableStaticParamsByLocale,
  getRelatedMultiplicationTablePages,
  toLocalizedMultiplicationTableLink,
} from '@/data/multiplication-table-pages';
import {
  getKeyboardShortcutsAppLocalePathMap,
  getKeyboardShortcutsAppPathByLocale,
  getKeyboardShortcutsAppResolutionBySlug,
  getKeyboardShortcutsAppSlugByLocale,
  getKeyboardShortcutsAppStaticParamsByLocale,
  getLocalizedKeyboardShortcutsAppContent,
  getRelatedKeyboardShortcutsAppPages,
  toLocalizedKeyboardShortcutsAppLink,
} from '@/data/keyboard-shortcuts-app-pages';
import {
  getGamerUsernamePlatformLocalePathMap,
  getGamerUsernamePlatformPathByLocale,
  getGamerUsernamePlatformResolutionBySlug,
  getGamerUsernamePlatformSlugByLocale,
  getGamerUsernamePlatformStaticParamsByLocale,
  getLocalizedGamerUsernamePlatformContent,
  getRelatedGamerUsernamePlatformPages,
  toLocalizedGamerUsernamePlatformLink,
} from '@/data/gamer-username-platform-pages';
import {
  getLocalizedRelatedTools,
  getLocalizedToolBySlug,
} from '@/data/tools-registry';
import {
  getGtaSeoLocalePathMap,
  getGtaSeoPageBySlug,
  getGtaSeoPathByLocale,
  getGtaSeoStaticParamsByLocale,
  getLocalizedGtaSeoContent,
  getLocalizedGtaSeoLabel,
  getRelatedGtaSeoPages,
  type GtaSeoPage,
} from '@/data/gta/gta-seo-pages';
import {
  getLegacyToolAliasPageBySlug,
  getLegacyToolAliasToolSlugBySlug,
  getLocalizedToolAliasContent,
  getRelatedToolAliasPages,
  getToolAliasCryptoPreset,
  getToolAliasImagePreset,
  getToolAliasLocalePathMap,
  getToolAliasPageBySlug,
  getToolAliasPathByLocale,
  getToolAliasStaticParamsByLocale,
  getToolAliasUniversalPreset,
  toLocalizedToolAliasLink,
  type ToolAliasPage,
} from '@/data/tool-alias-pages';
import { getAudioVideoTranscriptionAliasContent } from '@/data/content/audio-video-transcription-aliases';
import { getCs2DemoStudioAliasContent } from '@/data/content/cs2-demo-studio-aliases';
import {
  getLocalizedUniversalConversionLandingContent,
  getUniversalConversionLandingBySlug,
} from '@/data/universal-converter-pages';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSoftwareApplicationJsonLd,
  buildToolWebPageJsonLd,
} from '@/lib/json-ld';
import { buildLocalePathMap, localizePath, locales, type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionary';
import { resolveLocale } from '@/lib/i18n/resolve-locale';
import { getInvisiblePlatformById } from '@/lib/invisible-character';
import { buildLocalizedMetadata } from '@/lib/seo';
import { isCs2ToolId } from '@/data/cs2/tools';
import type { ToolDefinition } from '@/types/tool';

const ImageConverterTool = dynamic(() =>
  import('@/components/tools/image-converter-tool').then((module) => module.ImageConverterTool),
);
const Cs2DemoStudioTool = dynamic(() =>
  import('@/components/tools/cs2-demo-studio/cs2-demo-studio-tool').then((module) => module.Cs2DemoStudioTool),
);
const UniversalConverterTool = dynamic(() =>
  import('@/components/tools/universal-converter-tool').then((module) => module.UniversalConverterTool),
);

export const dynamicParams = true;

const baseInvisibleToolSlug = 'invisible-character';
const baseNicknameSymbolToolSlug = 'nickname-symbol-generator';
const baseSymbolsToCopyToolSlug = 'symbols-to-copy';
const baseMultiplicationTableToolSlug = 'multiplication-table-quiz';
const baseKeyboardShortcutsToolSlug = 'keyboard-shortcuts';
const baseGamerUsernameToolSlug = 'gamer-username-generator';
const credentialGeneratorToolSlug = ['pas', 'sword-generator'].join('');

const localizedSearchIntent: Localized< string> = {
  'pt-br':
    'Pessoas que buscam caractere invisível por jogo ou rede social para copiar e colar, com mais chance de aprovação em validadores de nickname.',
  en: 'People looking for platform-specific invisible character patterns to copy and paste into nickname fields.',
  es: 'Personas que buscan patrones de carácter invisible por plataforma para copiar y pegar en campos de nickname.',
  zh: '希望按游戏或社交平台查找隐藏字符组合并复制粘贴的用户,以提高通过昵称验证的几率。',
};

const nicknameSymbolSearchIntent: Localized< string> = {
  'pt-br':
    'Jogadores que querem criar um nickname com símbolos e estilos Unicode adaptados ao contexto do jogo.',
  en: 'Players who want to create a gaming name with symbols and Unicode styles for a specific game.',
  es: 'Jugadores que quieren crear un nickname con símbolos y estilos Unicode para un juego concreto.',
  zh: '希望为特定游戏创建带有符号和 Unicode 风格昵称的玩家。',
};

const symbolCategorySearchIntent: Localized< string> = {
  'pt-br':
    'Pessoas que buscam um símbolo específico de uma categoria (setas, corações, estrelas, etc.) para copiar e colar rapidamente.',
  en: 'People looking for a specific symbol from one category (arrows, hearts, stars, etc.) to quickly copy and paste.',
  es: 'Personas que buscan un símbolo específico de una categoría (flechas, corazones, estrellas, etc.) para copiar y pegar rápidamente.',
  zh: '希望从某个分类(箭头、爱心、星星等)中找到特定符号并快速复制粘贴的用户。',
};

const symbolCategoryRelatedCopy: Localized< { title: string; description: string }> = {
  'pt-br': {
    title: 'Outras categorias de símbolos',
    description: 'Navegue por outras categorias de símbolos prontos para copiar.',
  },
  en: {
    title: 'Other symbol categories',
    description: 'Browse other categories of symbols ready to copy.',
  },
  es: {
    title: 'Otras categorías de símbolos',
    description: 'Explora otras categorías de símbolos listos para copiar.',
  },
  zh: {
    title: '其他符号分类',
    description: '浏览其他可直接复制的符号分类。',
  },
};

const multiplicationTableSearchIntent: Localized< string> = {
  'pt-br':
    'Estudantes, pais e professores que buscam a tabuada de um número específico para consultar ou treinar com quiz.',
  en: 'Students, parents, and teachers looking up the times table of a specific number to review or practice with a quiz.',
  es: 'Estudiantes, padres y docentes que buscan la tabla de multiplicar de un número específico para consultar o practicar con un quiz.',
  zh: 'Students, parents, and teachers looking up the times table of a specific number to review or practice with a quiz.',
};

const multiplicationTableRelatedCopy: Localized< { title: string; description: string }> = {
  'pt-br': {
    title: 'Outras tabuadas',
    description: 'Consulte e treine a tabuada de outros números.',
  },
  en: {
    title: 'Other times tables',
    description: 'Look up and practice the times table of other numbers.',
  },
  es: {
    title: 'Otras tablas de multiplicar',
    description: 'Consulta y practica la tabla de multiplicar de otros números.',
  },
  zh: {
    title: 'Other times tables',
    description: 'Look up and practice the times table of other numbers.',
  },
};

const keyboardShortcutsSearchIntent: Localized< string> = {
  'pt-br':
    'Usuários que buscam os atalhos de teclado de um aplicativo específico para consulta rápida.',
  en: 'People looking up the keyboard shortcuts of a specific app for quick reference.',
  es: 'Personas que buscan los atajos de teclado de una app específica para consulta rápida.',
  zh: 'People looking up the keyboard shortcuts of a specific app for quick reference.',
};

const keyboardShortcutsRelatedCopy: Localized< { title: string; description: string }> = {
  'pt-br': {
    title: 'Atalhos de outros aplicativos',
    description: 'Consulte atalhos de teclado de outros apps e sistemas.',
  },
  en: {
    title: 'Shortcuts for other apps',
    description: 'Look up keyboard shortcuts for other apps and systems.',
  },
  es: {
    title: 'Atajos de otras aplicaciones',
    description: 'Consulta atajos de teclado de otras apps y sistemas.',
  },
  zh: {
    title: 'Shortcuts for other apps',
    description: 'Look up keyboard shortcuts for other apps and systems.',
  },
};

const gamerUsernameSearchIntent: Localized< string> = {
  'pt-br':
    'Jogadores que querem gerar um nome de usuário aleatório e temático para um jogo específico.',
  en: 'Players who want to generate a random, game-themed username for a specific game.',
  es: 'Jugadores que quieren generar un nombre de usuario aleatorio y temático para un juego específico.',
  zh: 'Players who want to generate a random, game-themed username for a specific game.',
};

const gamerUsernameRelatedCopy: Localized< { title: string; description: string }> = {
  'pt-br': {
    title: 'Gerar nick para outros jogos',
    description: 'Sorteie nomes temáticos para outros jogos populares.',
  },
  en: {
    title: 'Generate usernames for other games',
    description: 'Roll themed names for other popular games.',
  },
  es: {
    title: 'Generar nombre para otros juegos',
    description: 'Sortea nombres tematicos para otros juegos populares.',
  },
  zh: {
    title: 'Generate usernames for other games',
    description: 'Roll themed names for other popular games.',
  },
};

const relatedSectionCopy: Localized< { title: string; description: string }> = {
  'pt-br': {
    title: 'Outras páginas de caractere invisível',
    description:
      'Navegue entre jogos e redes sociais para testar padrões diferentes de Unicode invisível.',
  },
  en: {
    title: 'Related invisible character pages',
    description:
      'Navigate across games and social platforms to test different hidden Unicode patterns.',
  },
  es: {
    title: 'Otras páginas de carácter invisible',
    description:
      'Navega por juegos y redes sociales para probar distintos patrones Unicode invisibles.',
  },
  zh: {
    title: '其他隐藏字符页面',
    description: '浏览不同游戏和社交平台,测试各种隐藏 Unicode 组合。',
  },
  fr: {
    title: 'Autres pages de caractère invisible',
    description: 'Parcourez les jeux et les réseaux sociaux pour essayer d’autres caractères.',
  },
};

const nicknameSymbolRelatedCopy: Localized< { title: string; description: string }> = {
  'pt-br': {
    title: 'Símbolos para outros jogos',
    description: 'Abra outros presets com molduras e orientações próprias de cada jogo.',
  },
  en: {
    title: 'Name symbols for other games',
    description: 'Open other presets with frames and guidance tailored to each game.',
  },
  es: {
    title: 'Símbolos para otros juegos',
    description: 'Abre otros presets con marcos y recomendaciones para cada juego.',
  },
  zh: {
    title: '其他游戏的符号',
    description: '打开其他游戏专属的边框和建议预设。',
  },
  fr: {
    title: 'Symboles pour d’autres jeux',
    description: 'Ouvrez d’autres préréglages, avec des cadres et des conseils propres à chaque jeu.',
  },
};

const toolAliasCopy: Localized< { title: string; description: string }> = {
  'pt-br': {
    title: 'Outras formas de usar esta ferramenta',
    description:
      'Abra versões focadas em tarefas específicas sem perder os recursos da ferramenta principal.',
  },
  en: {
    title: 'More ways to use this tool',
    description:
      'Open task-focused versions while keeping the complete workflow from the main tool.',
  },
  es: {
    title: 'Más formas de usar esta herramienta',
    description:
      'Abre versiones enfocadas en tareas concretas sin perder el flujo de la herramienta principal.',
  },
  zh: {
    title: '使用本工具的更多方式',
    description: '打开针对具体任务优化的版本,同时保留主工具的完整功能。',
  },
  fr: {
    title: 'D’autres façons d’utiliser cet outil',
    description: 'Ouvrez une version consacrée à une tâche précise, avec toutes les fonctions de l’outil.',
  },
};

const gtaRelatedCopy: Localized< { title: string; description: string }> = {
  'pt-br': {
    title: 'Outras páginas de códigos GTA',
    description:
      'Acesse listas por jogo e categoria para copiar o cheat certo mais rápido.',
  },
  en: {
    title: 'Related GTA cheat pages',
    description:
      'Browse lists by game and category to find the exact cheat faster.',
  },
  es: {
    title: 'Otras páginas de códigos GTA',
    description:
      'Navega listas por juego y categoría para encontrar el cheat correcto más rápido.',
  },
  zh: {
    title: 'Related GTA cheat pages',
    description:
      'Browse lists by game and category to find the exact cheat faster.',
  },
};

const imageConversionSectionByLocale: Localized< { title: string; description: string }> = {
  'pt-br': {
    title: 'Conversões populares de imagem e PDF',
    description:
      'Atalhos entre formatos com alta recorrência, como PNG para JPEG, PDF para imagem e JPEG para PDF.',
  },
  en: {
    title: 'Popular image and PDF conversions',
    description:
      'High-demand format pairs such as PNG to JPEG, PDF to image, and JPEG to PDF.',
  },
  es: {
    title: 'Conversiones populares de imagen y PDF',
    description:
      'Pares de formatos con alta demanda, como PNG a JPEG, PDF a imagen y JPEG a PDF.',
  },
  zh: {
    title: 'Popular image and PDF conversions',
    description:
      'High-demand format pairs such as PNG to JPEG, PDF to image, and JPEG to PDF.',
  },
};

const invisibleSectionByLocale: Localized< { title: string; description: string }> = {
  'pt-br': {
    title: 'Páginas por jogo e rede social',
    description:
      'Links para variações por plataforma com recomendações de padrão invisível e compatibilidade.',
  },
  en: {
    title: 'Pages by game and social platform',
    description:
      'Links to platform-specific variations with hidden character compatibility hints.',
  },
  es: {
    title: 'Páginas por juego y red social',
    description:
      'Enlaces a variaciones por plataforma con recomendaciones de compatibilidad.',
  },
  zh: {
    title: '按游戏和社交平台分类的页面',
    description: '各平台专属版本的链接,包含隐藏字符组合建议和兼容性提示。',
  },
  fr: {
    title: 'Pages par jeu et réseau social',
    description: 'Une page par plateforme, avec le caractère conseillé et la compatibilité.',
  },
};

const softwareCategoryByToolSlug: Record<string, string> = {
  ...frontOnlyToolSoftwareCategory,
  'crypto-unit-converter': 'FinanceApplication',
  'bitcoin-wallet': 'FinanceApplication',
  'html-viewer': 'DeveloperApplication',
  'markdown-editor': 'DeveloperApplication',
  'json-formatter': 'DeveloperApplication',
  'csv-viewer': 'DeveloperApplication',
  'editor-etiquetas-zpl': 'BusinessApplication',
  'data-converter': 'DeveloperApplication',
  'text-diff': 'DeveloperApplication',
  'open-graph-preview': 'DeveloperApplication',
  'cpf-generator': 'UtilitiesApplication',
  'gerador-pessoa-fake': 'DeveloperApplication',
  [credentialGeneratorToolSlug]: 'SecurityApplication',
  'base64-image-viewer': 'DeveloperApplication',
  'image-to-base64': 'DeveloperApplication',
  'image-converter': 'UtilitiesApplication',
  'image-compression': 'UtilitiesApplication',
  'remover-fundo-imagem': 'UtilitiesApplication',
  'video-compression': 'UtilitiesApplication',
  'video-downloader': 'UtilitiesApplication',
  'extrair-audio-de-video': 'MultimediaApplication',
  'qr-code-generator': 'UtilitiesApplication',
  'authenticator-code-generator': 'SecurityApplication',
  'gerador-link-whatsapp-telegram': 'UtilitiesApplication',
  sorteador: 'UtilitiesApplication',
  'calculadora-juros-compostos': 'FinanceApplication',
  'invisible-character': 'UtilitiesApplication',
  'nickname-symbol-generator': 'UtilitiesApplication',
  'symbols-to-copy': 'UtilitiesApplication',
  'multiplication-table-quiz': 'EducationApplication',
  'keyboard-shortcuts': 'DeveloperApplication',
  'gamer-username-generator': 'UtilitiesApplication',
  'conversor-universal': 'DeveloperApplication',
};

type LandingResolution =
  | {
      kind: 'gta-seo-page';
      page: GtaSeoPage;
    }
  | {
      kind: 'invisible-platform';
      resolution: NonNullable<ReturnType<typeof getInvisiblePlatformResolutionBySlug>>;
    }
  | {
      kind: 'nickname-symbol-platform';
      resolution: NonNullable<ReturnType<typeof getNicknameSymbolPlatformResolutionBySlug>>;
    }
  | {
      kind: 'symbol-category';
      resolution: NonNullable<ReturnType<typeof getSymbolCategoryResolutionBySlug>>;
    }
  | {
      kind: 'multiplication-table';
      resolution: NonNullable<ReturnType<typeof getMultiplicationTableResolutionBySlug>>;
    }
  | {
      kind: 'keyboard-shortcuts-app';
      resolution: NonNullable<ReturnType<typeof getKeyboardShortcutsAppResolutionBySlug>>;
    }
  | {
      kind: 'gamer-username-platform';
      resolution: NonNullable<ReturnType<typeof getGamerUsernamePlatformResolutionBySlug>>;
    }
  | {
      kind: 'tool-alias';
      page: ToolAliasPage;
    };

type ContextualLandingContent = {
  title: string;
  intro: string;
  seoTitle: string;
  seoDescription: string;
  searchIntent?: string;
  keywords: string[];
  contentBlocks: ToolDefinition['contentBlocks'];
  faq: ToolDefinition['faq'];
};

type RenderContext = {
  locale: AppLocale;
  dictionary: ReturnType<typeof getDictionary>;
};

type AliasUiResolution = {
  toolUi: ReactNode | null;
  focusedSection: ReactNode | null;
};

const dedupeKeywords = (keywords: string[]): string[] =>
  Array.from(new Set(keywords.map((item) => item.trim()).filter(Boolean)));

const resolveLanding = (slug: string): LandingResolution | undefined => {
  const gtaSeoPage = getGtaSeoPageBySlug(slug);
  if (gtaSeoPage) {
    return {
      kind: 'gta-seo-page',
      page: gtaSeoPage,
    };
  }

  const invisibleResolution = getInvisiblePlatformResolutionBySlug(slug);
  if (invisibleResolution) {
    return {
      kind: 'invisible-platform',
      resolution: invisibleResolution,
    };
  }

  const nicknameSymbolResolution = getNicknameSymbolPlatformResolutionBySlug(slug);
  if (nicknameSymbolResolution) {
    return {
      kind: 'nickname-symbol-platform',
      resolution: nicknameSymbolResolution,
    };
  }

  const symbolCategoryResolution = getSymbolCategoryResolutionBySlug(slug);
  if (symbolCategoryResolution) {
    return {
      kind: 'symbol-category',
      resolution: symbolCategoryResolution,
    };
  }

  const multiplicationTableResolution = getMultiplicationTableResolutionBySlug(slug);
  if (multiplicationTableResolution) {
    return {
      kind: 'multiplication-table',
      resolution: multiplicationTableResolution,
    };
  }

  const keyboardShortcutsAppResolution = getKeyboardShortcutsAppResolutionBySlug(slug);
  if (keyboardShortcutsAppResolution) {
    return {
      kind: 'keyboard-shortcuts-app',
      resolution: keyboardShortcutsAppResolution,
    };
  }

  const gamerUsernameResolution = getGamerUsernamePlatformResolutionBySlug(slug);
  if (gamerUsernameResolution) {
    return {
      kind: 'gamer-username-platform',
      resolution: gamerUsernameResolution,
    };
  }

  const aliasPage = getToolAliasPageBySlug(slug);
  if (aliasPage) {
    return {
      kind: 'tool-alias',
      page: aliasPage,
    };
  }

  return undefined;
};

const getImageAliasContext = (
  page: ToolAliasPage,
  locale: AppLocale,
): ContextualLandingContent | undefined => {
  if (page.toolSlug !== 'image-converter' || !page.imageConversionSlug) {
    return undefined;
  }

  const resolution = getImageConversionResolutionBySlug(page.imageConversionSlug);
  if (!resolution) {
    return undefined;
  }

  const localized = getLocalizedImageConversionContent(resolution.page, locale);
  return {
    title: localized.title,
    intro: localized.intro,
    seoTitle: localized.seoTitle,
    seoDescription: localized.seoDescription,
    keywords: localized.keywords,
    contentBlocks: localized.contentBlocks,
    faq: localized.faq,
  };
};

const getCryptoAliasContext = (
  page: ToolAliasPage,
  locale: AppLocale,
): ContextualLandingContent | undefined => {
  if (page.toolSlug !== 'crypto-unit-converter' || !page.cryptoConversionSlug) {
    return undefined;
  }

  const resolution = getCryptoConversionResolutionBySlug(page.cryptoConversionSlug);
  if (!resolution) {
    return undefined;
  }

  const localized = getLocalizedCryptoConversionContent(resolution.page, locale);
  return {
    title: localized.title,
    intro: localized.intro,
    seoTitle: localized.seoTitle,
    seoDescription: localized.seoDescription,
    keywords: localized.keywords,
    contentBlocks: localized.contentBlocks,
    faq: localized.faq,
  };
};

const getInvisibleAliasContext = (
  page: ToolAliasPage,
  locale: AppLocale,
): ContextualLandingContent | undefined => {
  if (page.toolSlug !== 'invisible-character' || !page.invisiblePlatformId) {
    return undefined;
  }

  const platformPage = invisiblePlatformPages.find((item) => item.platformId === page.invisiblePlatformId);
  if (!platformPage) {
    return undefined;
  }

  const localized = getLocalizedInvisiblePlatformContent(platformPage, locale);
  return {
    title: localized.title,
    intro: localized.intro,
    seoTitle: localized.seoTitle,
    seoDescription: localized.seoDescription,
    keywords: localized.keywords,
    contentBlocks: localized.contentBlocks,
    faq: localized.faq,
  };
};

const getUniversalAliasContext = (
  page: ToolAliasPage,
  locale: AppLocale,
): ContextualLandingContent | undefined => {
  if (page.toolSlug !== 'conversor-universal' || !page.universalConversionSlug) {
    return undefined;
  }

  const conversionPage = getUniversalConversionLandingBySlug(page.universalConversionSlug);
  if (!conversionPage) {
    return undefined;
  }

  const localized = getLocalizedUniversalConversionLandingContent(conversionPage, locale);
  return {
    title: localized.h1,
    intro: localized.intro,
    seoTitle: localized.seoTitle,
    seoDescription: localized.seoDescription,
    keywords: [localized.primaryKeyword, ...localized.secondaryKeywords],
    contentBlocks: localized.contentBlocks,
    faq: localized.faq,
  };
};

const getAudioVideoTranscriptionAliasContext = (
  page: ToolAliasPage,
  locale: AppLocale,
): ContextualLandingContent | undefined => {
  if (page.toolSlug !== 'transcricao-de-audio-e-video') {
    return undefined;
  }

  const content = getAudioVideoTranscriptionAliasContent(page.slug, locale);
  if (!content) {
    return undefined;
  }

  return {
    title: content.title,
    intro: content.intro,
    seoTitle: content.seoTitle,
    seoDescription: content.seoDescription,
    keywords: content.keywords,
    contentBlocks: content.contentBlocks,
    faq: content.faq,
  };
};

const getContextualLandingContent = (
  page: ToolAliasPage,
  locale: AppLocale,
): ContextualLandingContent | undefined => {
  if (page.toolSlug === 'cs2-demo-viewer') {
    const content = getCs2DemoStudioAliasContent(page.slug, locale, pickLocale(page.keywordByLocale, locale));
    if (content) return content;
  }

  const resolvers = [
    getAudioVideoTranscriptionAliasContext,
    getImageAliasContext,
    getCryptoAliasContext,
    getInvisibleAliasContext,
    getUniversalAliasContext,
  ];

  for (const resolver of resolvers) {
    const context = resolver(page, locale);
    if (context) {
      return context;
    }
  }

  return undefined;
};

const simpleAliasToolSlugs = new Set([
  'transcricao-de-audio-e-video',
  'authenticator-code-generator',
  'bitcoin-wallet',
  'html-viewer',
  'markdown-editor',
  'json-formatter',
  'csv-viewer',
  'editor-etiquetas-zpl',
  'data-converter',
  'text-diff',
  'open-graph-preview',
  'testador-de-webhook',
  'cpf-generator',
  'gerador-pessoa-fake',
  credentialGeneratorToolSlug,
  'base64-image-viewer',
  'image-to-base64',
  'image-compression',
  'instagram-image-optimizer',
  'simulador-post-instagram',
  'remover-fundo-imagem',
  'video-compression',
  'video-downloader',
  'share-screen',
  'celular-como-webcam',
  'extrair-audio-de-video',
  'criador-de-timelapse',
  'estourador-de-audio',
  'qr-code-generator',
  'gerador-link-whatsapp-telegram',
  'sorteador',
  'calculadora-juros-compostos',
  'pix-decoder',
  'password-generator',
  'css-generator',
  'image-color-extractor',
  'descobrir-ip-publico',
  'code-converter',
  'color-converter',
  'email-temporario',
  'regex-tester',
  'conversor-unix-timestamp',
  'lightning-decoder',
  'remover-acentos',
  'contador-de-caracteres',
  'url-encoder-decoder',
  'gerador-de-slug',
  'jwt-decoder',
  'gerador-de-uuid-e-nanoid',
  'transfer',
]);

const resolveCryptoAliasUi = (
  aliasPage: ToolAliasPage,
  context: RenderContext,
): AliasUiResolution => {
  const cryptoPreset = getToolAliasCryptoPreset(aliasPage);
  const toolUi = (
    <CryptoUnitConverterTool
      locale={context.locale}
      initialAssetId={cryptoPreset?.assetId}
      initialFromUnitId={cryptoPreset?.fromUnitId}
      initialToUnitId={cryptoPreset?.toUnitId}
    />
  );

  const cryptoLinks = (aliasPage.cryptoConversionSlug
    ? getRelatedCryptoConversionPages(aliasPage.cryptoConversionSlug, 4)
    : getFeaturedCryptoConversionPages(4)
  ).map((page) => toLocalizedCryptoConversionLink(page, context.locale));

  const focusedSection = (
    <CryptoConversionLinks
      title={context.dictionary.toolShell.cryptoPopularTitle}
      description={context.dictionary.toolShell.cryptoPopularDescription}
      fromToConnector={context.dictionary.qrToolUi.fromToConnector}
      links={cryptoLinks}
    />
  );

  return { toolUi, focusedSection };
};

const resolveImageAliasUi = (
  aliasPage: ToolAliasPage,
  context: RenderContext,
): AliasUiResolution => {
  const imagePreset = getToolAliasImagePreset(aliasPage);
  const toolUi = (
    <ImageConverterTool
      locale={context.locale}
      initialFromFormat={imagePreset?.fromFormatId}
      initialToFormat={imagePreset?.toFormatId}
    />
  );

  const imageLinks = (aliasPage.imageConversionSlug
    ? getRelatedImageConversionPages(aliasPage.imageConversionSlug, 4)
    : getFeaturedImageConversionPages(4)
  ).map((page) => toLocalizedImageConversionLink(page, context.locale));

  const sectionCopy = pickLocale(imageConversionSectionByLocale, context.locale);
  const focusedSection = (
    <ImageConversionLinks
      title={sectionCopy.title}
      description={sectionCopy.description}
      fromToConnector={context.dictionary.qrToolUi.fromToConnector}
      links={imageLinks}
    />
  );

  return { toolUi, focusedSection };
};

const resolveInvisibleAliasUi = (
  aliasPage: ToolAliasPage,
  context: RenderContext,
): AliasUiResolution => {
  const toolUi = (
    <InvisibleCharacterTool locale={context.locale} initialPlatformId={aliasPage.invisiblePlatformId} />
  );

  const currentInvisiblePage = aliasPage.invisiblePlatformId
    ? invisiblePlatformPages.find((page) => page.platformId === aliasPage.invisiblePlatformId)
    : undefined;

  const platformLinks = (currentInvisiblePage
    ? getRelatedInvisiblePlatformPages(currentInvisiblePage.slug, 4)
    : getFeaturedInvisiblePlatformPages(4)
  ).map((page) => toLocalizedInvisiblePlatformLink(page, context.locale));

  const sectionCopy = pickLocale(invisibleSectionByLocale, context.locale);
  const focusedSection = (
    <InvisiblePlatformLinks
      title={sectionCopy.title}
      description={sectionCopy.description}
      links={platformLinks}
    />
  );

  return { toolUi, focusedSection };
};

const resolveSpecialAliasUi = (
  aliasPage: ToolAliasPage,
  context: RenderContext,
): AliasUiResolution | undefined => {
  if (aliasPage.toolSlug === 'cs2-demo-viewer') {
    return {
      toolUi: <Cs2DemoStudioTool locale={context.locale} />,
      focusedSection: null,
    };
  }

  if (aliasPage.toolSlug === 'crypto-unit-converter') {
    return resolveCryptoAliasUi(aliasPage, context);
  }

  if (aliasPage.toolSlug === 'image-converter') {
    return resolveImageAliasUi(aliasPage, context);
  }

  if (aliasPage.toolSlug === 'invisible-character') {
    return resolveInvisibleAliasUi(aliasPage, context);
  }

  if (isCs2ToolId(aliasPage.toolSlug)) {
    return {
      toolUi: <Cs2ToolSuite locale={context.locale} toolId={aliasPage.toolSlug} />,
      focusedSection: null,
    };
  }

  if (aliasPage.toolSlug === 'conversor-universal') {
    const universalPreset = getToolAliasUniversalPreset(aliasPage);

    return {
      toolUi: (
        <UniversalConverterTool
          locale={context.locale}
          defaultConversionId={universalPreset?.conversionId}
          defaultPresetId={universalPreset?.presetId}
          defaultInput={universalPreset?.exampleInput}
        />
      ),
      focusedSection: null,
    };
  }

  const frontOnlyToolUi = renderFrontOnlyToolUi(aliasPage.toolSlug, context.locale);
  if (frontOnlyToolUi) {
    return {
      toolUi: frontOnlyToolUi,
      focusedSection: null,
    };
  }

  return undefined;
};

const resolveToolAliasUi = (
  aliasPage: ToolAliasPage,
  context: RenderContext,
): AliasUiResolution => {
  const specialUi = resolveSpecialAliasUi(aliasPage, context);
  if (specialUi) {
    return specialUi;
  }

  if (!simpleAliasToolSlugs.has(aliasPage.toolSlug)) {
    return { toolUi: null, focusedSection: null };
  }

  return {
    toolUi: (
      <PlatformAliasToolRouter
        toolSlug={aliasPage.toolSlug}
        locale={context.locale}
      />
    ),
    focusedSection: null,
  };
};

const buildAfterToolSection = (
  locale: AppLocale,
  focusedSection: ReactNode | null,
  aliasLinks: Array<{ slug: string; path: string; label: string }>,
): ReactNode | undefined => {
  const hasFocusedSection = Boolean(focusedSection);
  const hasAliasLinks = aliasLinks.length > 0;

  if (!hasFocusedSection && !hasAliasLinks) {
    return undefined;
  }

  return (
    <>
      {focusedSection}
      {hasAliasLinks ? (
        <ToolAliasLinks
          title={pickLocale(toolAliasCopy, locale).title}
          description={pickLocale(toolAliasCopy, locale).description}
          links={aliasLinks}
        />
      ) : null}
    </>
  );
};

const renderGtaLandingPage = (
  landingPage: GtaSeoPage,
  context: RenderContext,
): ReactNode => {
  const baseTool = getLocalizedToolBySlug(context.locale, 'gta-cheat-codes');

  if (!baseTool) {
    notFound();
  }

  const localizedContent = getLocalizedGtaSeoContent(landingPage, context.locale);
  const relatedTools = getLocalizedRelatedTools(context.locale, baseTool.id);
  const canonicalPath = getGtaSeoPathByLocale(landingPage, context.locale);

  const relatedGtaLinks = getRelatedGtaSeoPages(landingPage.id, 4).map((page) => ({
    slug: pickLocale(page.slugs, context.locale),
    path: getGtaSeoPathByLocale(page, context.locale),
    label: getLocalizedGtaSeoLabel(page, context.locale),
  }));

  const landingTool: ToolDefinition = {
    ...baseTool,
    name: localizedContent.title,
    h1: localizedContent.title,
    intro: localizedContent.intro,
    seoTitle: localizedContent.seoTitle,
    seoDescription: localizedContent.seoDescription,
    canonicalPath,
    primaryKeyword: localizedContent.primaryKeyword,
    secondaryKeywords: localizedContent.secondaryKeywords,
    searchIntent: baseTool.searchIntent,
    contentBlocks: localizedContent.contentBlocks,
    faq: localizedContent.faq,
  };

  return (
    <>
      <JsonLd
        data={buildToolWebPageJsonLd({
          name: landingTool.name,
          description: landingTool.seoDescription,
          path: landingTool.canonicalPath,
          locale: context.locale,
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
          { name: context.dictionary.common.home, path: localizePath(context.locale, '/') },
          { name: context.dictionary.common.tools, path: localizePath(context.locale, '/tools') },
          { name: baseTool.name, path: baseTool.canonicalPath },
          { name: landingTool.name, path: canonicalPath },
        ])}
      />
      <JsonLd data={buildFaqJsonLd(landingTool.faq)} />

      <ToolPageShell
        locale={context.locale}
        tool={landingTool}
        relatedTools={relatedTools}
        toolUi={
          <GtaCheatCodesTool
            locale={context.locale}
            initialGame={landingPage.game}
            initialCategory={landingPage.category}
          />
        }
        afterToolSection={
          <ToolAliasLinks
            title={pickLocale(gtaRelatedCopy, context.locale).title}
            description={pickLocale(gtaRelatedCopy, context.locale).description}
            links={relatedGtaLinks}
          />
        }
      />
    </>
  );
};

const renderInvisibleLandingPage = (
  resolution: NonNullable<ReturnType<typeof getInvisiblePlatformResolutionBySlug>>,
  context: RenderContext,
): ReactNode => {
  const baseTool = getLocalizedToolBySlug(context.locale, baseInvisibleToolSlug);

  if (!baseTool) {
    notFound();
  }

  const localizedContent = getLocalizedInvisiblePlatformContent(resolution.page, context.locale);
  const relatedTools = getLocalizedRelatedTools(context.locale, baseTool.id);
  const relatedPlatformPages = getRelatedInvisiblePlatformPages(resolution.page.slug, 4).map((page) =>
    toLocalizedInvisiblePlatformLink(page, context.locale),
  );

  const canonicalPath = getInvisiblePlatformPathByLocale(resolution.page, context.locale);

  const landingTool: ToolDefinition = {
    ...baseTool,
    name: localizedContent.title,
    h1: localizedContent.title,
    intro: localizedContent.intro,
    seoTitle: localizedContent.seoTitle,
    seoDescription: localizedContent.seoDescription,
    canonicalPath,
    primaryKeyword: localizedContent.keywords[0] ?? baseTool.primaryKeyword,
    secondaryKeywords: localizedContent.keywords.slice(1),
    searchIntent: pickLocale(localizedSearchIntent, context.locale),
    contentBlocks: localizedContent.contentBlocks,
    faq: localizedContent.faq,
  };

  return (
    <>
      <JsonLd
        data={buildToolWebPageJsonLd({
          name: landingTool.name,
          description: landingTool.seoDescription,
          path: landingTool.canonicalPath,
          locale: context.locale,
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
          { name: context.dictionary.common.home, path: localizePath(context.locale, '/') },
          { name: context.dictionary.common.tools, path: localizePath(context.locale, '/tools') },
          {
            name: baseTool.name,
            path: localizePath(context.locale, '/tools/invisible-character'),
          },
          {
            name: resolution.page.platformName,
            path: canonicalPath,
          },
        ])}
      />

      <JsonLd data={buildFaqJsonLd(landingTool.faq)} />

      <ToolPageShell
        locale={context.locale}
        tool={landingTool}
        relatedTools={relatedTools}
        toolUi={
          <InvisibleCharacterTool
            locale={context.locale}
            initialPlatformId={resolution.page.platformId}
          />
        }
        afterToolSection={
          <InvisiblePlatformLinks
            title={pickLocale(relatedSectionCopy, context.locale).title}
            description={pickLocale(relatedSectionCopy, context.locale).description}
            links={relatedPlatformPages}
          />
        }
      />
    </>
  );
};

const renderNicknameSymbolLandingPage = (
  resolution: NonNullable<ReturnType<typeof getNicknameSymbolPlatformResolutionBySlug>>,
  context: RenderContext,
): ReactNode => {
  const baseTool = getLocalizedToolBySlug(context.locale, baseNicknameSymbolToolSlug);

  if (!baseTool) {
    notFound();
  }

  const localizedContent = getLocalizedNicknameSymbolPlatformContent(
    resolution.page,
    context.locale,
  );
  const relatedTools = getLocalizedRelatedTools(context.locale, baseTool.id);
  const relatedPlatformPages = getRelatedNicknameSymbolPlatformPages(
    resolution.page.platformId,
    4,
  ).map((page) => toLocalizedNicknameSymbolPlatformLink(page, context.locale));
  const canonicalPath = getNicknameSymbolPlatformPathByLocale(
    resolution.page,
    context.locale,
  );

  const landingTool: ToolDefinition = {
    ...baseTool,
    name: localizedContent.title,
    h1: localizedContent.title,
    intro: localizedContent.intro,
    seoTitle: localizedContent.seoTitle,
    seoDescription: localizedContent.seoDescription,
    canonicalPath,
    primaryKeyword: localizedContent.keywords[0] ?? baseTool.primaryKeyword,
    secondaryKeywords: localizedContent.keywords.slice(1),
    searchIntent: pickLocale(nicknameSymbolSearchIntent, context.locale),
    contentBlocks: localizedContent.contentBlocks,
    faq: localizedContent.faq,
  };

  return (
    <>
      <JsonLd
        data={buildToolWebPageJsonLd({
          name: landingTool.name,
          description: landingTool.seoDescription,
          path: landingTool.canonicalPath,
          locale: context.locale,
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
          { name: context.dictionary.common.home, path: localizePath(context.locale, '/') },
          { name: context.dictionary.common.tools, path: localizePath(context.locale, '/tools') },
          {
            name: baseTool.name,
            path: localizePath(context.locale, '/tools/nickname-symbol-generator'),
          },
          { name: resolution.page.platformName, path: canonicalPath },
        ])}
      />

      <JsonLd data={buildFaqJsonLd(landingTool.faq)} />

      <ToolPageShell
        locale={context.locale}
        tool={landingTool}
        relatedTools={relatedTools}
        toolUi={
          <NicknameSymbolGeneratorTool
            locale={context.locale}
            initialPlatformId={resolution.page.platformId}
          />
        }
        afterToolSection={
          <NicknameSymbolPlatformLinks
            title={pickLocale(nicknameSymbolRelatedCopy, context.locale).title}
            description={pickLocale(nicknameSymbolRelatedCopy, context.locale).description}
            links={relatedPlatformPages}
          />
        }
      />
    </>
  );
};

const renderSymbolCategoryLandingPage = (
  resolution: NonNullable<ReturnType<typeof getSymbolCategoryResolutionBySlug>>,
  context: RenderContext,
): ReactNode => {
  const baseTool = getLocalizedToolBySlug(context.locale, baseSymbolsToCopyToolSlug);

  if (!baseTool) {
    notFound();
  }

  const localizedContent = getLocalizedSymbolCategoryContent(resolution.page, context.locale);
  const relatedTools = getLocalizedRelatedTools(context.locale, baseTool.id);
  const relatedCategoryPages = getRelatedSymbolCategoryPages(resolution.page.categoryId, 4).map(
    (page) => toLocalizedSymbolCategoryLink(page, context.locale),
  );
  const canonicalPath = getSymbolCategoryPathByLocale(resolution.page, context.locale);

  const landingTool: ToolDefinition = {
    ...baseTool,
    name: localizedContent.title,
    h1: localizedContent.title,
    intro: localizedContent.intro,
    seoTitle: localizedContent.seoTitle,
    seoDescription: localizedContent.seoDescription,
    canonicalPath,
    primaryKeyword: localizedContent.keywords[0] ?? baseTool.primaryKeyword,
    secondaryKeywords: localizedContent.keywords.slice(1),
    searchIntent: pickLocale(symbolCategorySearchIntent, context.locale),
    contentBlocks: localizedContent.contentBlocks,
    faq: localizedContent.faq,
  };

  return (
    <>
      <JsonLd
        data={buildToolWebPageJsonLd({
          name: landingTool.name,
          description: landingTool.seoDescription,
          path: landingTool.canonicalPath,
          locale: context.locale,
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
          { name: context.dictionary.common.home, path: localizePath(context.locale, '/') },
          { name: context.dictionary.common.tools, path: localizePath(context.locale, '/tools') },
          {
            name: baseTool.name,
            path: localizePath(context.locale, '/tools/symbols-to-copy'),
          },
          { name: resolution.page.categoryLabel, path: canonicalPath },
        ])}
      />

      <JsonLd data={buildFaqJsonLd(landingTool.faq)} />

      <ToolPageShell
        locale={context.locale}
        tool={landingTool}
        relatedTools={relatedTools}
        toolUi={
          <SymbolsToCopyTool
            locale={context.locale}
            initialCategoryId={resolution.page.categoryId}
          />
        }
        afterToolSection={
          <SymbolCategoryLinks
            title={pickLocale(symbolCategoryRelatedCopy, context.locale).title}
            description={pickLocale(symbolCategoryRelatedCopy, context.locale).description}
            links={relatedCategoryPages}
          />
        }
      />
    </>
  );
};

const renderMultiplicationTableLandingPage = (
  resolution: NonNullable<ReturnType<typeof getMultiplicationTableResolutionBySlug>>,
  context: RenderContext,
): ReactNode => {
  const baseTool = getLocalizedToolBySlug(context.locale, baseMultiplicationTableToolSlug);

  if (!baseTool) {
    notFound();
  }

  const localizedContent = getLocalizedMultiplicationTableContent(resolution.page, context.locale);
  const relatedTools = getLocalizedRelatedTools(context.locale, baseTool.id);
  const relatedTablePages = getRelatedMultiplicationTablePages(resolution.page.tableNumber, 4).map(
    (page) => toLocalizedMultiplicationTableLink(page, context.locale),
  );
  const canonicalPath = getMultiplicationTablePathByLocale(resolution.page, context.locale);

  const landingTool: ToolDefinition = {
    ...baseTool,
    name: localizedContent.title,
    h1: localizedContent.title,
    intro: localizedContent.intro,
    seoTitle: localizedContent.seoTitle,
    seoDescription: localizedContent.seoDescription,
    canonicalPath,
    primaryKeyword: localizedContent.keywords[0] ?? baseTool.primaryKeyword,
    secondaryKeywords: localizedContent.keywords.slice(1),
    searchIntent: pickLocale(multiplicationTableSearchIntent, context.locale),
    contentBlocks: localizedContent.contentBlocks,
    faq: localizedContent.faq,
  };

  return (
    <>
      <JsonLd
        data={buildToolWebPageJsonLd({
          name: landingTool.name,
          description: landingTool.seoDescription,
          path: landingTool.canonicalPath,
          locale: context.locale,
          keywords: [landingTool.primaryKeyword, ...landingTool.secondaryKeywords],
        })}
      />

      <JsonLd
        data={buildSoftwareApplicationJsonLd({
          name: landingTool.name,
          description: landingTool.seoDescription,
          path: landingTool.canonicalPath,
          category: 'EducationApplication',
        })}
      />

      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: context.dictionary.common.home, path: localizePath(context.locale, '/') },
          { name: context.dictionary.common.tools, path: localizePath(context.locale, '/tools') },
          {
            name: baseTool.name,
            path: localizePath(context.locale, '/tools/multiplication-table-quiz'),
          },
          { name: landingTool.name, path: canonicalPath },
        ])}
      />

      <JsonLd data={buildFaqJsonLd(landingTool.faq)} />

      <ToolPageShell
        locale={context.locale}
        tool={landingTool}
        relatedTools={relatedTools}
        toolUi={
          <MultiplicationTableQuizTool
            locale={context.locale}
            initialTableNumber={resolution.page.tableNumber}
          />
        }
        afterToolSection={
          <MultiplicationTableLinks
            title={pickLocale(multiplicationTableRelatedCopy, context.locale).title}
            description={pickLocale(multiplicationTableRelatedCopy, context.locale).description}
            links={relatedTablePages}
          />
        }
      />
    </>
  );
};

const renderKeyboardShortcutsLandingPage = (
  resolution: NonNullable<ReturnType<typeof getKeyboardShortcutsAppResolutionBySlug>>,
  context: RenderContext,
): ReactNode => {
  const baseTool = getLocalizedToolBySlug(context.locale, baseKeyboardShortcutsToolSlug);

  if (!baseTool) {
    notFound();
  }

  const localizedContent = getLocalizedKeyboardShortcutsAppContent(resolution.page, context.locale);
  const relatedTools = getLocalizedRelatedTools(context.locale, baseTool.id);
  const relatedAppPages = getRelatedKeyboardShortcutsAppPages(resolution.page.appId, 4).map(
    (page) => toLocalizedKeyboardShortcutsAppLink(page, context.locale),
  );
  const canonicalPath = getKeyboardShortcutsAppPathByLocale(resolution.page, context.locale);

  const landingTool: ToolDefinition = {
    ...baseTool,
    name: localizedContent.title,
    h1: localizedContent.title,
    intro: localizedContent.intro,
    seoTitle: localizedContent.seoTitle,
    seoDescription: localizedContent.seoDescription,
    canonicalPath,
    primaryKeyword: localizedContent.keywords[0] ?? baseTool.primaryKeyword,
    secondaryKeywords: localizedContent.keywords.slice(1),
    searchIntent: pickLocale(keyboardShortcutsSearchIntent, context.locale),
    contentBlocks: localizedContent.contentBlocks,
    faq: localizedContent.faq,
  };

  return (
    <>
      <JsonLd
        data={buildToolWebPageJsonLd({
          name: landingTool.name,
          description: landingTool.seoDescription,
          path: landingTool.canonicalPath,
          locale: context.locale,
          keywords: [landingTool.primaryKeyword, ...landingTool.secondaryKeywords],
        })}
      />

      <JsonLd
        data={buildSoftwareApplicationJsonLd({
          name: landingTool.name,
          description: landingTool.seoDescription,
          path: landingTool.canonicalPath,
          category: 'DeveloperApplication',
        })}
      />

      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: context.dictionary.common.home, path: localizePath(context.locale, '/') },
          { name: context.dictionary.common.tools, path: localizePath(context.locale, '/tools') },
          {
            name: baseTool.name,
            path: localizePath(context.locale, '/tools/keyboard-shortcuts'),
          },
          { name: landingTool.name, path: canonicalPath },
        ])}
      />

      <JsonLd data={buildFaqJsonLd(landingTool.faq)} />

      <ToolPageShell
        locale={context.locale}
        tool={landingTool}
        relatedTools={relatedTools}
        toolUi={
          <KeyboardShortcutsTool
            locale={context.locale}
            initialAppId={resolution.page.appId}
          />
        }
        afterToolSection={
          <KeyboardShortcutsAppLinks
            title={pickLocale(keyboardShortcutsRelatedCopy, context.locale).title}
            description={pickLocale(keyboardShortcutsRelatedCopy, context.locale).description}
            links={relatedAppPages}
          />
        }
      />
    </>
  );
};

const renderGamerUsernameLandingPage = (
  resolution: NonNullable<ReturnType<typeof getGamerUsernamePlatformResolutionBySlug>>,
  context: RenderContext,
): ReactNode => {
  const baseTool = getLocalizedToolBySlug(context.locale, baseGamerUsernameToolSlug);

  if (!baseTool) {
    notFound();
  }

  const localizedContent = getLocalizedGamerUsernamePlatformContent(resolution.page, context.locale);
  const relatedTools = getLocalizedRelatedTools(context.locale, baseTool.id);
  const relatedGamePages = getRelatedGamerUsernamePlatformPages(resolution.page.gameId, 4).map(
    (page) => toLocalizedGamerUsernamePlatformLink(page, context.locale),
  );
  const canonicalPath = getGamerUsernamePlatformPathByLocale(resolution.page, context.locale);

  const landingTool: ToolDefinition = {
    ...baseTool,
    name: localizedContent.title,
    h1: localizedContent.title,
    intro: localizedContent.intro,
    seoTitle: localizedContent.seoTitle,
    seoDescription: localizedContent.seoDescription,
    canonicalPath,
    primaryKeyword: localizedContent.keywords[0] ?? baseTool.primaryKeyword,
    secondaryKeywords: localizedContent.keywords.slice(1),
    searchIntent: pickLocale(gamerUsernameSearchIntent, context.locale),
    contentBlocks: localizedContent.contentBlocks,
    faq: localizedContent.faq,
  };

  return (
    <>
      <JsonLd
        data={buildToolWebPageJsonLd({
          name: landingTool.name,
          description: landingTool.seoDescription,
          path: landingTool.canonicalPath,
          locale: context.locale,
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
          { name: context.dictionary.common.home, path: localizePath(context.locale, '/') },
          { name: context.dictionary.common.tools, path: localizePath(context.locale, '/tools') },
          {
            name: baseTool.name,
            path: localizePath(context.locale, '/tools/gamer-username-generator'),
          },
          { name: resolution.page.gameName, path: canonicalPath },
        ])}
      />

      <JsonLd data={buildFaqJsonLd(landingTool.faq)} />

      <ToolPageShell
        locale={context.locale}
        tool={landingTool}
        relatedTools={relatedTools}
        toolUi={
          <GamerUsernameGeneratorTool
            locale={context.locale}
            initialGameId={resolution.page.gameId}
          />
        }
        afterToolSection={
          <GamerUsernamePlatformLinks
            title={pickLocale(gamerUsernameRelatedCopy, context.locale).title}
            description={pickLocale(gamerUsernameRelatedCopy, context.locale).description}
            links={relatedGamePages}
          />
        }
      />
    </>
  );
};

const renderToolAliasLandingPage = (
  aliasPage: ToolAliasPage,
  context: RenderContext,
): ReactNode => {
  const baseTool = getLocalizedToolBySlug(context.locale, aliasPage.toolSlug);

  if (!baseTool) {
    notFound();
  }

  const aliasContent = getLocalizedToolAliasContent(aliasPage, context.locale, baseTool.name);
  const contextualContent = getContextualLandingContent(aliasPage, context.locale);
  const relatedTools = getLocalizedRelatedTools(context.locale, baseTool.id);
  const canonicalPath = getToolAliasPathByLocale(aliasPage, context.locale);

  const primaryKeyword = contextualContent?.keywords[0] ?? aliasContent.primaryKeyword;
  const secondaryKeywords = dedupeKeywords([
    ...(contextualContent?.keywords ?? []),
    aliasContent.primaryKeyword,
    ...baseTool.secondaryKeywords,
  ])
    .filter((keyword) => keyword !== primaryKeyword)
    .slice(0, 12);

  const landingTool: ToolDefinition = {
    ...baseTool,
    name: contextualContent?.title ?? aliasContent.title,
    h1: contextualContent?.title ?? aliasContent.h1,
    intro: contextualContent?.intro ?? aliasContent.intro,
    seoTitle: contextualContent?.seoTitle ?? aliasContent.seoTitle,
    seoDescription: contextualContent?.seoDescription ?? aliasContent.seoDescription,
    canonicalPath,
    primaryKeyword,
    secondaryKeywords,
    searchIntent: contextualContent?.searchIntent ?? aliasContent.searchIntent,
    contentBlocks: contextualContent?.contentBlocks ?? baseTool.contentBlocks,
    faq: contextualContent?.faq ?? baseTool.faq,
  };

  const aliasUi = resolveToolAliasUi(aliasPage, context);
  if (!aliasUi.toolUi) {
    // A tool missing from the alias router must not leave a 404 in the sitemap.
    permanentRedirect(baseTool.canonicalPath);
  }

  const aliasLinks = getRelatedToolAliasPages(
    aliasPage.toolSlug,
    aliasPage.slug,
    context.locale,
    4,
  ).map((page) => toLocalizedToolAliasLink(page, context.locale));

  const afterToolSection = buildAfterToolSection(
    context.locale,
    aliasUi.focusedSection,
    aliasLinks,
  );

  const platformName = aliasPage.invisiblePlatformId
    ? getInvisiblePlatformById(aliasPage.invisiblePlatformId)?.name
    : undefined;

  const breadcrumbAliasLabel = platformName
    ? `${landingTool.name} (${platformName})`
    : landingTool.name;

  return (
    <>
      <JsonLd
        data={buildToolWebPageJsonLd({
          name: landingTool.name,
          description: landingTool.seoDescription,
          path: landingTool.canonicalPath,
          locale: context.locale,
          keywords: [landingTool.primaryKeyword, ...landingTool.secondaryKeywords],
        })}
      />

      <JsonLd
        data={buildSoftwareApplicationJsonLd({
          name: landingTool.name,
          description: landingTool.seoDescription,
          path: landingTool.canonicalPath,
          category: softwareCategoryByToolSlug[aliasPage.toolSlug] ?? 'UtilitiesApplication',
        })}
      />

      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: context.dictionary.common.home, path: localizePath(context.locale, '/') },
          { name: context.dictionary.common.tools, path: localizePath(context.locale, '/tools') },
          {
            name: baseTool.name,
            path: baseTool.canonicalPath,
          },
          {
            name: breadcrumbAliasLabel,
            path: canonicalPath,
          },
        ])}
      />

      <JsonLd data={buildFaqJsonLd(landingTool.faq)} />

      <ToolPageShell
        locale={context.locale}
        tool={landingTool}
        relatedTools={relatedTools}
        toolUi={aliasUi.toolUi}
        afterToolSection={afterToolSection}
      />
    </>
  );
};

export function generateStaticParams() {
  const params = new Set<string>();

  locales.forEach((locale) => {
    getGtaSeoStaticParamsByLocale(locale).forEach(({ platformPageSlug }) => {
      params.add(`${locale}:${platformPageSlug}`);
    });

    getInvisiblePlatformStaticParamsByLocale(locale).forEach(({ platformPageSlug }) => {
      params.add(`${locale}:${platformPageSlug}`);
    });

    getNicknameSymbolPlatformStaticParamsByLocale(locale).forEach(({ platformPageSlug }) => {
      params.add(`${locale}:${platformPageSlug}`);
    });

    getSymbolCategoryStaticParamsByLocale(locale).forEach(({ platformPageSlug }) => {
      params.add(`${locale}:${platformPageSlug}`);
    });

    getMultiplicationTableStaticParamsByLocale(locale).forEach(({ platformPageSlug }) => {
      params.add(`${locale}:${platformPageSlug}`);
    });

    getKeyboardShortcutsAppStaticParamsByLocale(locale).forEach(({ platformPageSlug }) => {
      params.add(`${locale}:${platformPageSlug}`);
    });

    getGamerUsernamePlatformStaticParamsByLocale(locale).forEach(({ platformPageSlug }) => {
      params.add(`${locale}:${platformPageSlug}`);
    });

    getToolAliasStaticParamsByLocale(locale).forEach(({ platformPageSlug }) => {
      params.add(`${locale}:${platformPageSlug}`);
    });
  });

  return Array.from(params).map((entry) => {
    const splitIndex = entry.indexOf(':');

    return {
      locale: entry.slice(0, splitIndex),
      platformPageSlug: entry.slice(splitIndex + 1),
    };
  });
}

type LandingPageProps = Readonly<{
  params: Promise<{
    locale: string;
    platformPageSlug: string;
  }>;
}>;

export async function generateMetadata({ params }: LandingPageProps): Promise<Metadata> {
  const { locale: localeParam, platformPageSlug } = await params;
  const locale = resolveLocale(localeParam);
  const dictionary = getDictionary(locale);
  const landing = resolveLanding(platformPageSlug);

  if (!landing) {
    const fallbackTool = getLocalizedToolBySlug(locale, baseInvisibleToolSlug);

    return buildLocalizedMetadata({
      locale,
      title: fallbackTool?.seoTitle ?? `${dictionary.common.tools} | ${dictionary.seo.siteDefaultTitle}`,
      description: fallbackTool?.seoDescription ?? dictionary.seo.tools.description,
      localePaths: buildLocalePathMap('/tools/invisible-character'),
      keywords: fallbackTool
        ? [fallbackTool.primaryKeyword, ...fallbackTool.secondaryKeywords]
        : dictionary.seo.tools.keywords,
    });
  }

  if (landing.kind === 'invisible-platform') {
    const localizedContent = getLocalizedInvisiblePlatformContent(landing.resolution.page, locale);

    return buildLocalizedMetadata({
      locale,
      title: localizedContent.seoTitle,
      description: localizedContent.seoDescription,
      localePaths: getInvisiblePlatformLocalePathMap(landing.resolution.page),
      keywords: localizedContent.keywords,
    });
  }

  if (landing.kind === 'nickname-symbol-platform') {
    const localizedContent = getLocalizedNicknameSymbolPlatformContent(
      landing.resolution.page,
      locale,
    );

    return buildLocalizedMetadata({
      locale,
      title: localizedContent.seoTitle,
      description: localizedContent.seoDescription,
      localePaths: getNicknameSymbolPlatformLocalePathMap(landing.resolution.page),
      keywords: localizedContent.keywords,
    });
  }

  if (landing.kind === 'symbol-category') {
    const localizedContent = getLocalizedSymbolCategoryContent(landing.resolution.page, locale);

    return buildLocalizedMetadata({
      locale,
      title: localizedContent.seoTitle,
      description: localizedContent.seoDescription,
      localePaths: getSymbolCategoryLocalePathMap(landing.resolution.page),
      keywords: localizedContent.keywords,
    });
  }

  if (landing.kind === 'multiplication-table') {
    const localizedContent = getLocalizedMultiplicationTableContent(landing.resolution.page, locale);

    return buildLocalizedMetadata({
      locale,
      title: localizedContent.seoTitle,
      description: localizedContent.seoDescription,
      localePaths: getMultiplicationTableLocalePathMap(landing.resolution.page),
      keywords: localizedContent.keywords,
    });
  }

  if (landing.kind === 'keyboard-shortcuts-app') {
    const localizedContent = getLocalizedKeyboardShortcutsAppContent(landing.resolution.page, locale);

    return buildLocalizedMetadata({
      locale,
      title: localizedContent.seoTitle,
      description: localizedContent.seoDescription,
      localePaths: getKeyboardShortcutsAppLocalePathMap(landing.resolution.page),
      keywords: localizedContent.keywords,
    });
  }

  if (landing.kind === 'gamer-username-platform') {
    const localizedContent = getLocalizedGamerUsernamePlatformContent(landing.resolution.page, locale);

    return buildLocalizedMetadata({
      locale,
      title: localizedContent.seoTitle,
      description: localizedContent.seoDescription,
      localePaths: getGamerUsernamePlatformLocalePathMap(landing.resolution.page),
      keywords: localizedContent.keywords,
    });
  }

  if (landing.kind === 'gta-seo-page') {
    const localizedContent = getLocalizedGtaSeoContent(landing.page, locale);

    return buildLocalizedMetadata({
      locale,
      title: localizedContent.seoTitle,
      description: localizedContent.seoDescription,
      localePaths: getGtaSeoLocalePathMap(landing.page),
      keywords: [localizedContent.primaryKeyword, ...localizedContent.secondaryKeywords],
    });
  }

  const baseTool = getLocalizedToolBySlug(locale, landing.page.toolSlug);
  if (!baseTool) {
    return buildLocalizedMetadata({
      locale,
      title: `${dictionary.common.tools} | ${dictionary.seo.siteDefaultTitle}`,
      description: dictionary.seo.tools.description,
      localePaths: buildLocalePathMap('/tools'),
      keywords: dictionary.seo.tools.keywords,
    });
  }

  const aliasContent = getLocalizedToolAliasContent(landing.page, locale, baseTool.name);
  const contextual = getContextualLandingContent(landing.page, locale);

  return buildLocalizedMetadata({
    locale,
    title: contextual?.seoTitle ?? aliasContent.seoTitle,
    description: contextual?.seoDescription ?? aliasContent.seoDescription,
    localePaths: getToolAliasLocalePathMap(landing.page),
    keywords: dedupeKeywords([
      ...(contextual?.keywords ?? []),
      aliasContent.primaryKeyword,
      ...baseTool.secondaryKeywords,
    ]).slice(0, 12),
  });
}

export default async function LandingPage({ params }: LandingPageProps) {
  const { locale: localeParam, platformPageSlug } = await params;
  const locale = resolveLocale(localeParam);
  const dictionary = getDictionary(locale);
  const landing = resolveLanding(platformPageSlug);
  const context: RenderContext = { locale, dictionary };

  if (!landing) {
    const legacyAliasPage = getLegacyToolAliasPageBySlug(platformPageSlug);
    if (legacyAliasPage) {
      const baseTool = getLocalizedToolBySlug(locale, legacyAliasPage.toolSlug);
      if (baseTool) {
        const targetPath = legacyAliasPage.sourceLocales.includes(locale)
          ? getToolAliasPathByLocale(legacyAliasPage, locale)
          : baseTool.canonicalPath;
        permanentRedirect(targetPath);
      }
    }

    const legacyToolSlug = getLegacyToolAliasToolSlugBySlug(platformPageSlug);
    if (legacyToolSlug) {
      const baseTool = getLocalizedToolBySlug(locale, legacyToolSlug);
      if (baseTool) {
        permanentRedirect(baseTool.canonicalPath);
      }
    }

    notFound();
  }

  if (landing.kind === 'gta-seo-page') {
    if (platformPageSlug !== pickLocale(landing.page.slugs, locale)) {
      permanentRedirect(getGtaSeoPathByLocale(landing.page, locale));
    }

    return renderGtaLandingPage(landing.page, context);
  }

  if (landing.kind === 'invisible-platform') {
    const canonicalSlug = getInvisiblePlatformSlugByLocale(landing.resolution.page, locale);
    if (platformPageSlug !== canonicalSlug) {
      permanentRedirect(getInvisiblePlatformPathByLocale(landing.resolution.page, locale));
    }

    return renderInvisibleLandingPage(landing.resolution, context);
  }

  if (landing.kind === 'nickname-symbol-platform') {
    const canonicalSlug = getNicknameSymbolPlatformSlugByLocale(
      landing.resolution.page,
      locale,
    );
    if (platformPageSlug !== canonicalSlug) {
      permanentRedirect(
        getNicknameSymbolPlatformPathByLocale(landing.resolution.page, locale),
      );
    }

    return renderNicknameSymbolLandingPage(landing.resolution, context);
  }

  if (landing.kind === 'symbol-category') {
    const canonicalSlug = getSymbolCategorySlugByLocale(landing.resolution.page, locale);
    if (platformPageSlug !== canonicalSlug) {
      permanentRedirect(getSymbolCategoryPathByLocale(landing.resolution.page, locale));
    }

    return renderSymbolCategoryLandingPage(landing.resolution, context);
  }

  if (landing.kind === 'multiplication-table') {
    const canonicalSlug = getMultiplicationTableSlugByLocale(landing.resolution.page, locale);
    if (platformPageSlug !== canonicalSlug) {
      permanentRedirect(getMultiplicationTablePathByLocale(landing.resolution.page, locale));
    }

    return renderMultiplicationTableLandingPage(landing.resolution, context);
  }

  if (landing.kind === 'keyboard-shortcuts-app') {
    const canonicalSlug = getKeyboardShortcutsAppSlugByLocale(landing.resolution.page, locale);
    if (platformPageSlug !== canonicalSlug) {
      permanentRedirect(getKeyboardShortcutsAppPathByLocale(landing.resolution.page, locale));
    }

    return renderKeyboardShortcutsLandingPage(landing.resolution, context);
  }

  if (landing.kind === 'gamer-username-platform') {
    const canonicalSlug = getGamerUsernamePlatformSlugByLocale(landing.resolution.page, locale);
    if (platformPageSlug !== canonicalSlug) {
      permanentRedirect(getGamerUsernamePlatformPathByLocale(landing.resolution.page, locale));
    }

    return renderGamerUsernameLandingPage(landing.resolution, context);
  }

  if (!landing.page.sourceLocales.includes(locale)) {
    const baseTool = getLocalizedToolBySlug(locale, landing.page.toolSlug);
    if (baseTool) {
      permanentRedirect(baseTool.canonicalPath);
    }
  }

  return renderToolAliasLandingPage(landing.page, context);
}
