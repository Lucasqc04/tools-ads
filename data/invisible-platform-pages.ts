import {
  compatibilityLabelByLocale,
  getInvisibleCombinationById,
  getInvisiblePlatformBySlug,
  invisiblePlatforms,
  type InvisiblePlatform,
} from '@/lib/invisible-character';
import { buildFrInvisiblePlatformContent } from '@/data/i18n/fr/landing-pages';
import { localizePath, type AppLocale, type Localized, pickLocale, usesEnglishCopy } from '@/lib/i18n/config';
import type { ContentBlock, FaqItem } from '@/types/content';

export type InvisiblePlatformSlugVariant = 'ptBr' | 'en' | 'es' | 'zh' | 'fr';

export type InvisiblePlatformPage = {
  slug: string;
  platformId: string;
  platformSlug: string;
  platformName: string;
  category: InvisiblePlatform['category'];
  compatibility: InvisiblePlatform['compatibility'];
  featured: boolean;
  recommendedCombinationId: string;
  slugPtBr: string;
  slugEn: string;
  slugEs: string;
  slugZh: string;
  slugFr: string;
  pathPtBr: string;
  pathEn: string;
  pathEs: string;
  pathZh: string;
  pathFr: string;
};

export type LocalizedInvisiblePlatformContent = {
  title: string;
  intro: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  contentBlocks: ContentBlock[];
  faq: FaqItem[];
};

export type InvisiblePlatformLinkItem = {
  slug: string;
  path: string;
  name: string;
  compatibilityLabel: string;
  categoryLabel: string;
};

const toPtBrSlug = (platformSlug: string): string => `caractere-invisivel-${platformSlug}`;

const toEnSlug = (platformSlug: string): string => `invisible-character-${platformSlug}`;

const toEsSlug = (platformSlug: string): string => `caracter-invisible-${platformSlug}`;

const toZhSlug = (platformSlug: string): string => `invisible-character-${platformSlug}`;

const toFrSlug = (platformSlug: string): string => `caractere-invisible-${platformSlug}`;

const buildPage = (platform: InvisiblePlatform): InvisiblePlatformPage => {
  const slugPtBr = toPtBrSlug(platform.slug);
  const slugEn = toEnSlug(platform.slug);
  const slugEs = toEsSlug(platform.slug);
  const slugZh = toZhSlug(platform.slug);
  const slugFr = toFrSlug(platform.slug);

  return {
    slug: slugPtBr,
    platformId: platform.id,
    platformSlug: platform.slug,
    platformName: platform.name,
    category: platform.category,
    compatibility: platform.compatibility,
    featured: platform.featured,
    recommendedCombinationId: platform.recommendedCombinationId,
    slugPtBr,
    slugEn,
    slugEs,
    slugZh,
    slugFr,
    pathPtBr: `/${slugPtBr}`,
    pathEn: `/${slugEn}`,
    pathEs: `/${slugEs}`,
    pathZh: `/${slugZh}`,
    pathFr: `/${slugFr}`,
  };
};

export const invisiblePlatformPages: InvisiblePlatformPage[] = invisiblePlatforms.map((platform) =>
  buildPage(platform),
);

const ptBrSlugMap = new Map(
  invisiblePlatformPages.map((page) => [page.slugPtBr, page]),
);

const enSlugMap = new Map(invisiblePlatformPages.map((page) => [page.slugEn, page]));

const esSlugMap = new Map(invisiblePlatformPages.map((page) => [page.slugEs, page]));

const frSlugMap = new Map(invisiblePlatformPages.map((page) => [page.slugFr, page]));

const zhSlugMap = new Map(invisiblePlatformPages.map((page) => [page.slugZh, page]));

export const getInvisiblePlatformResolutionBySlug = (
  slug: string,
): { page: InvisiblePlatformPage; variant: InvisiblePlatformSlugVariant } | undefined => {
  const ptBr = ptBrSlugMap.get(slug);
  if (ptBr) {
    return { page: ptBr, variant: 'ptBr' };
  }

  const en = enSlugMap.get(slug);
  if (en) {
    return { page: en, variant: 'en' };
  }

  const es = esSlugMap.get(slug);
  if (es) {
    return { page: es, variant: 'es' };
  }

  const fr = frSlugMap.get(slug);
  if (fr) {
    return { page: fr, variant: 'fr' };
  }

  const zh = zhSlugMap.get(slug);
  if (zh) {
    return { page: zh, variant: 'zh' };
  }

  return undefined;
};

export const getInvisiblePlatformPageBySlug = (
  slug: string,
): InvisiblePlatformPage | undefined => getInvisiblePlatformResolutionBySlug(slug)?.page;

export const getInvisiblePlatformPathByVariant = (
  page: InvisiblePlatformPage,
  variant: InvisiblePlatformSlugVariant,
): string => {
  if (variant === 'en') {
    return page.pathEn;
  }

  if (variant === 'es') {
    return page.pathEs;
  }

  if (variant === 'zh') {
    return page.pathZh;
  }

  if (variant === 'fr') {
    return page.pathFr;
  }

  return page.pathPtBr;
};

export const getPreferredInvisiblePlatformSlugVariant = (
  locale: AppLocale,
): InvisiblePlatformSlugVariant => {
  if (locale === 'fr') {
    return 'fr';
  }

  if (usesEnglishCopy(locale)) {
    return 'en';
  }

  if (locale === 'es') {
    return 'es';
  }

  if (locale === 'zh') {
    return 'zh';
  }

  return 'ptBr';
};

export const getInvisiblePlatformSlugByLocale = (
  page: InvisiblePlatformPage,
  locale: AppLocale,
): string => {
  const variant = getPreferredInvisiblePlatformSlugVariant(locale);

  if (variant === 'en') {
    return page.slugEn;
  }

  if (variant === 'es') {
    return page.slugEs;
  }

  if (variant === 'zh') {
    return page.slugZh;
  }

  if (variant === 'fr') {
    return page.slugFr;
  }

  return page.slugPtBr;
};

export const getInvisiblePlatformPathByLocale = (
  page: InvisiblePlatformPage,
  locale: AppLocale,
): string => localizePath(locale, getInvisiblePlatformPathByVariant(page, getPreferredInvisiblePlatformSlugVariant(locale)));

export const getInvisiblePlatformLocalePathMap = (
  page: InvisiblePlatformPage,
): Localized< string> => ({
  'pt-br': getInvisiblePlatformPathByLocale(page, 'pt-br'),
  en: getInvisiblePlatformPathByLocale(page, 'en'),
  zh: getInvisiblePlatformPathByLocale(page, 'zh'),
  fr: getInvisiblePlatformPathByLocale(page, 'fr'),
  es: getInvisiblePlatformPathByLocale(page, 'es'),
});

const categoryLabelByLocale: Localized< Record<InvisiblePlatform['category'], string>> = {
  'pt-br': {
    game: 'Jogo online',
    social: 'Rede social',
  },
  en: {
    game: 'Online game',
    social: 'Social network',
  },
  es: {
    game: 'Juego online',
    social: 'Red social',
  },
  zh: {
    game: '在线游戏',
    social: '社交平台',
  },
  fr: {
    game: 'Jeu en ligne',
    social: 'Réseau social',
  },
};

const buildKeywords = (
  locale: AppLocale,
  platform: InvisiblePlatform,
): string[] => {
  const localizedHints = platform.seoKeywordHints?.[locale] ?? [];

  if (usesEnglishCopy(locale)) {
    return [
      ...localizedHints,
      `invisible character ${platform.name.toLowerCase()}`,
      `invisible username ${platform.name.toLowerCase()}`,
      'blank character copy paste',
      'invisible username generator',
    ];
  }

  if (locale === 'es') {
    return [
      ...localizedHints,
      `carácter invisible ${platform.name.toLowerCase()}`,
      `nombre invisible ${platform.name.toLowerCase()}`,
      'letra invisible copiar',
      'carácter invisible para juegos',
    ];
  }

  if (locale === 'zh') {
    return [
      ...localizedHints,
      `${platform.name} 隐藏字符`,
      `${platform.name} 隐藏昵称`,
      '空白字符复制',
      '隐藏字符生成器',
    ];
  }

  return [
    ...localizedHints,
    `caractere invisivel ${platform.name.toLowerCase()}`,
    `espaco invisivel ${platform.name.toLowerCase()}`,
    `nome invisível ${platform.name.toLowerCase()}`,
    'letra invisivel copiar',
    'caractere invisivel para jogos',
  ];
};

const buildContentBlocks = (
  locale: AppLocale,
  platform: InvisiblePlatform,
): ContentBlock[] => {
  const recommended = getInvisibleCombinationById(platform.recommendedCombinationId);
  const recommendedLabel = recommended?.label ?? 'Combinação recomendada';
  const compatibilityLabel = pickLocale(compatibilityLabelByLocale, locale)[platform.compatibility];
  const platformHint = pickLocale(platform.validationHint, locale);

  if (usesEnglishCopy(locale)) {
    return [
      {
        title: `Invisible character for ${platform.name}: what works best`,
        paragraphs: [
          `${platform.name} uses its own validation flow for usernames and display names. Results can vary by account age, region, anti-abuse rules, and game version.`,
          `Current scenario: ${compatibilityLabel}. Recommended test pattern: ${recommendedLabel}.`,
        ],
      },
      {
        title: 'How to test safely before finalizing your nickname',
        paragraphs: [
          `Start with the option recommended for ${platform.name}, which comes first in the list. If the name field rejects it, tap another of the 20 options.`,
          platformHint,
        ],
        list: [
          'Copy the recommended option.',
          'Add it before, after, or inside your nickname, or use it alone.',
          'Paste it into the name field and check the result.',
          'If it is blocked, copy another option and try again.',
        ],
      },
      {
        title: 'Check a name for hidden characters',
        paragraphs: [
          'Paste a name into the detector to see which hidden characters it has, where they are, and a clean version to copy.',
          'Everything runs in your browser. The text you type or paste is not sent to a server.',
        ],
      },
    ];
  }

  if (locale === 'es') {
    return [
      {
        title: `Carácter invisible para ${platform.name}: qué suele funcionar`,
        paragraphs: [
          `${platform.name} aplica validaciones propias para nombre de usuario y nombre visible. El resultado puede cambiar por región, cuenta y actualizaciones.`,
          `Estado actual: ${compatibilityLabel}. Patrón recomendado: ${recommendedLabel}.`,
        ],
      },
      {
        title: 'Cómo probar sin perder tiempo',
        paragraphs: [
          `Empieza con la opción recomendada para ${platform.name}, que aparece primero. Si el campo de nombre la rechaza, toca otra de las 20 opciones.`,
          platformHint,
        ],
        list: [
          'Copia la opción recomendada.',
          'Ponla antes, después o dentro de tu apodo, o úsala sola.',
          'Pégala en el campo de nombre y revisa el resultado.',
          'Si la bloquean, copia otra opción e inténtalo de nuevo.',
        ],
      },
      {
        title: 'Revisa si un nombre tiene caracteres ocultos',
        paragraphs: [
          'Pega un nombre en el detector para ver qué caracteres ocultos tiene, dónde están y una versión limpia para copiar.',
          'Todo ocurre en tu navegador. El texto que escribes o pegas no se envía a un servidor.',
        ],
      },
    ];
  }

  if (locale === 'zh') {
    return [
      {
        title: `${platform.name} 隐藏字符怎么用最有效`,
        paragraphs: [
          `${platform.name} 对用户名和显示名称有自己的一套验证规则,结果可能因账号地区、账号年限、防作弊策略和游戏版本而不同。`,
          `当前兼容情况:${compatibilityLabel}。建议先尝试的组合:${recommendedLabel}。`,
        ],
      },
      {
        title: '如何安全测试后再确定昵称',
        paragraphs: [
          `先使用排在最前面的 ${platform.name} 推荐选项。如果名称栏不接受，请点击 20 个选项中的其他选项。`,
          platformHint,
        ],
        list: [
          '复制推荐选项。',
          '把它放在昵称的前面、后面或中间，也可以单独使用。',
          '粘贴到名称栏并查看结果。',
          '如果被拦截,更换另一种组合再次尝试。',
        ],
      },
      {
        title: '检查名称中是否有隐藏字符',
        paragraphs: [
          '把名称粘贴到检测工具中，即可查看其中有哪些隐藏字符、所在位置，并复制清理后的版本。',
          '所有操作都在你的浏览器中完成，输入或粘贴的文本不会发送到服务器。',
        ],
      },
    ];
  }

  return [
    {
      title: `Caractere invisível para ${platform.name}: o que testar primeiro`,
      paragraphs: [
        `${platform.name} tem validação própria para nickname e nome de exibição, e o resultado pode mudar conforme região, tipo de conta e versão do app. ${platformHint}`,
        `O padrão recomendado para começar é "${recommendedLabel}"${
          recommended ? ` (${recommended.descriptionByLocale['pt-br']})` : ''
        }. Indicação da ferramenta: ${compatibilityLabel.toLowerCase()}. Isso orienta o teste, mas não garante que o nome será aceito.`,
      ],
    },
    {
      title: `Como testar no ${platform.name}`,
      paragraphs: [
        `Esta página abre a ferramenta com ${platform.name} selecionado e o padrão recomendado já carregado. Se o campo de nome recusar o resultado, toque em outra das 20 opções da lista.`,
      ],
      list: [
        'Copie o padrão recomendado e cole no campo de nome.',
        'Se aparecer erro, copie outra opção ou mude a posição do invisível.',
        'Confira como o nome aparece no perfil e no jogo antes de confirmar.',
        'Se o nome já foi salvo e aparece estranho, cole no detector para ver e remover os caracteres ocultos.',
      ],
    },
    {
      title: 'Limites e privacidade',
      paragraphs: [
        'Plataformas e jogos podem normalizar, remover ou bloquear caracteres invisíveis, e atualizações mudam essas regras sem aviso. Use o recurso com bom senso e respeite as regras de uso de cada serviço.',
        'A geração e a detecção acontecem no seu navegador. O texto digitado ou colado não é enviado para um servidor.',
      ],
    },
  ];
};

const buildFaq = (locale: AppLocale, platform: InvisiblePlatform): FaqItem[] => {
  if (usesEnglishCopy(locale)) {
    return [
      {
        question: `Does invisible nickname work on ${platform.name}?`,
        answer: `It may work depending on current validation rules. Compatibility level for ${platform.name} is ${compatibilityLabelByLocale.en[platform.compatibility]}.`,
      },
      {
        question: 'Why does one invisible character fail but multiple can pass?',
        answer:
          'Many validators enforce minimum length or block specific Unicode points. A longer combination or another position may be accepted, but there is no guarantee.',
      },
      {
        question: 'Is this tool free?',
        answer:
          'Yes. You can copy, generate, and test invisible characters for free with no mandatory sign-up.',
      },
      {
        question: 'Are my inputs sent to a server?',
        answer: 'No by default. Character generation and detection run locally in your browser.',
      },
    ];
  }

  if (locale === 'es') {
    return [
      {
        question: `¿Funciona nombre invisible en ${platform.name}?`,
        answer: `Puede funcionar según reglas actuales. Nivel de compatibilidad para ${platform.name}: ${compatibilityLabelByLocale.es[platform.compatibility]}.`,
      },
      {
        question: '¿Por qué 1 carácter falla y 2 o 3 pueden pasar?',
        answer:
          'Muchos validadores exigen longitud mínima o bloquean puntos Unicode específicos. Una combinación más larga u otra posición puede ser aceptada, pero no hay garantía.',
      },
      {
        question: '¿La herramienta es gratis?',
        answer: 'Sí. Puedes copiar y generar caracteres invisibles gratis y sin registro obligatorio.',
      },
      {
        question: '¿Los datos se envían al servidor?',
        answer: 'No por defecto. La detección y generación ocurren localmente en el navegador.',
      },
    ];
  }

  if (locale === 'zh') {
    return [
      {
        question: `隐藏昵称在 ${platform.name} 上有效吗?`,
        answer: `是否有效取决于当前的验证规则。${platform.name} 的兼容程度为:${compatibilityLabelByLocale.zh[platform.compatibility]}。`,
      },
      {
        question: '为什么单个隐藏字符会失败,而多个组合却能通过?',
        answer:
          '很多验证机制要求昵称达到最小长度,或者会拦截特定的 Unicode 字符。尝试多个现成的组合通常能提高通过率。',
      },
      {
        question: '这个工具免费吗?',
        answer: '是的,复制、生成和测试隐藏字符完全免费,无需注册。',
      },
      {
        question: '我输入的内容会发送到服务器吗?',
        answer: '默认不会。字符的生成和检测都在你的浏览器本地完成。',
      },
    ];
  }

  return [
    {
      question: `Nome invisível funciona no ${platform.name}?`,
      answer: `Pode funcionar, dependendo da validação atual. Indicação da ferramenta para ${platform.name}: ${compatibilityLabelByLocale['pt-br'][platform.compatibility].toLowerCase()}. Teste no campo de nome real, porque essa indicação não é uma garantia.`,
    },
    {
      question: `O que fazer se o ${platform.name} recusar o nome?`,
      answer: `${platform.validationHint['pt-br']} Troque o padrão, mude a posição do invisível ou use outra das 20 opções da lista.`,
    },
    {
      question: 'Por que 1 caractere invisível falha e 2 ou 3 podem passar?',
      answer:
        'Alguns validadores podem exigir um tamanho mínimo de nickname ou bloquear pontos Unicode isolados. Testar variantes com mais caracteres ou em outra posição pode ajudar, mas não há garantia.',
    },
    {
      question: 'Essa ferramenta de caractere invisível é grátis?',
      answer:
        'Sim. Copiar, gerar e testar caractere invisível é gratuito e não exige cadastro.',
    },
    {
      question: 'Meu texto é enviado para servidor?',
      answer: 'Não. A geração e a detecção de invisíveis acontecem no navegador, e a ferramenta não salva o texto.',
    },
  ];
};

const buildFallbackLocalizedContent = (
  locale: AppLocale,
): LocalizedInvisiblePlatformContent => {
  if (usesEnglishCopy(locale)) {
    return {
      title: 'Invisible Character Generator',
      intro: 'Copy and generate invisible text for games and social networks.',
      seoTitle: 'Invisible Character Copy and Paste',
      seoDescription:
        'Generate invisible names with multiple Unicode patterns for games and social apps.',
      keywords: [],
      contentBlocks: [],
      faq: [],
    };
  }

  if (locale === 'es') {
    return {
      title: 'Generador de Carácter Invisible',
      intro: 'Copia y genera texto invisible para juegos y redes sociales.',
      seoTitle: 'Carácter Invisible Copiar y Pegar',
      seoDescription:
        'Genera nombres invisibles con múltiples patrones Unicode para juegos y redes sociales.',
      keywords: [],
      contentBlocks: [],
      faq: [],
    };
  }

  if (locale === 'zh') {
    return {
      title: '隐藏字符生成器',
      intro: '为游戏和社交平台复制或生成隐藏文本。',
      seoTitle: '隐藏字符复制粘贴',
      seoDescription: '为游戏和社交应用生成多种 Unicode 隐藏字符模式的隐藏名称。',
      keywords: [],
      contentBlocks: [],
      faq: [],
    };
  }

  return {
    title: 'Gerador de Caractere Invisível',
    intro: 'Copie e gere texto invisível para jogos e redes sociais.',
    seoTitle: 'Caractere Invisível Copiar e Colar',
    seoDescription:
      'Gere nomes invisíveis com múltiplos padrões Unicode para jogos e redes sociais.',
    keywords: [],
    contentBlocks: [],
    faq: [],
  };
};

const buildLocalizedContentForPlatform = (
  locale: AppLocale,
  platform: InvisiblePlatform,
  keywords: string[],
): LocalizedInvisiblePlatformContent => {
  if (usesEnglishCopy(locale)) {
    return {
      title: `Invisible Character for ${platform.name} (Copy and Paste)`,
      intro: `Copy an invisible character for ${platform.name} with one tap. If the name is rejected, there are 20 options to try.`,
      seoTitle: `Invisible Character for ${platform.name} | Copy and Paste`,
      seoDescription: `Copy an invisible character for ${platform.name} with one tap. 20 options to try, an invisible nickname builder, and a detector. Free, no sign-up.`,
      keywords,
      contentBlocks: buildContentBlocks('en', platform),
      faq: buildFaq('en', platform),
    };
  }

  if (locale === 'es') {
    return {
      title: `Carácter Invisible para ${platform.name} (Copiar y Pegar)`,
      intro: `Copia un carácter invisible para ${platform.name} con un toque. Si rechazan el nombre, hay 20 opciones para probar.`,
      seoTitle: `Carácter Invisible para ${platform.name} | Copiar y Pegar`,
      seoDescription: `Copia un carácter invisible para ${platform.name} con un toque. 20 opciones para probar, apodo invisible y detector. Gratis y sin registro.`,
      keywords,
      contentBlocks: buildContentBlocks('es', platform),
      faq: buildFaq('es', platform),
    };
  }

  if (locale === 'zh') {
    return {
      title: `${platform.name} 隐藏字符(复制粘贴)`,
      intro: `一键复制适用于 ${platform.name} 的隐藏字符。如果名称被拒绝，还有 20 个选项可以尝试。`,
      seoTitle: `${platform.name} 隐藏字符 | 复制粘贴`,
      seoDescription: `一键复制适用于 ${platform.name} 的隐藏字符。提供 20 个选项、隐藏昵称组合和检测工具，免费且无需注册。`,
      keywords,
      contentBlocks: buildContentBlocks('zh', platform),
      faq: buildFaq('zh', platform),
    };
  }

  return {
    title: `Caractere Invisível para ${platform.name} (Copiar e Colar)`,
    intro: `Copie um caractere invisível para ${platform.name} com um toque. Se o nome for recusado, há 20 opções para tentar.`,
    seoTitle: `Caractere Invisível para ${platform.name} | Copiar e Colar`,
    seoDescription: `Copie um caractere invisível para ${platform.name} com um toque. 20 opções para testar, nickname invisível e detector. Grátis e sem cadastro.`,
    keywords,
    contentBlocks: buildContentBlocks('pt-br', platform),
    faq: buildFaq('pt-br', platform),
  };
};

export const getLocalizedInvisiblePlatformContent = (
  page: InvisiblePlatformPage,
  locale: AppLocale,
): LocalizedInvisiblePlatformContent => {
  const platform = getInvisiblePlatformBySlug(page.platformSlug);

  if (!platform) {
    return buildFallbackLocalizedContent(locale);
  }

  if (locale === 'fr') {
    return buildFrInvisiblePlatformContent(
      platform,
      getInvisibleCombinationById(platform.recommendedCombinationId)?.label ?? 'Hangul x2',
      pickLocale(compatibilityLabelByLocale, locale)[platform.compatibility],
    );
  }

  return buildLocalizedContentForPlatform(locale, platform, buildKeywords(locale, platform));
};

export const toLocalizedInvisiblePlatformLink = (
  page: InvisiblePlatformPage,
  locale: AppLocale,
): InvisiblePlatformLinkItem => ({
  slug: page.slug,
  path: getInvisiblePlatformPathByLocale(page, locale),
  name: page.platformName,
  compatibilityLabel: pickLocale(compatibilityLabelByLocale, locale)[page.compatibility],
  categoryLabel: pickLocale(categoryLabelByLocale, locale)[page.category],
});

export const getFeaturedInvisiblePlatformPages = (limit = 6): InvisiblePlatformPage[] =>
  invisiblePlatformPages.filter((page) => page.featured).slice(0, limit);

export const getRelatedInvisiblePlatformPages = (
  slug: string,
  limit = 6,
): InvisiblePlatformPage[] => {
  const current = getInvisiblePlatformPageBySlug(slug);

  if (!current) {
    return getFeaturedInvisiblePlatformPages(limit);
  }

  const sameCategory = invisiblePlatformPages.filter(
    (page) => page.slug !== current.slug && page.category === current.category,
  );

  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }

  const fallbacks = invisiblePlatformPages.filter(
    (page) => page.slug !== current.slug && page.featured,
  );

  return [...sameCategory, ...fallbacks].slice(0, limit);
};

export const getInvisiblePlatformStaticParamsByLocale = (
  locale: AppLocale,
): Array<{ platformPageSlug: string }> =>
  invisiblePlatformPages.map((page) => ({
    platformPageSlug: getInvisiblePlatformSlugByLocale(page, locale),
  }));
