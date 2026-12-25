import {
  getNicknameFrameById,
  getNicknameSymbolPlatformBySlug,
  nicknameSymbolPlatforms,
  type NicknameSymbolPlatform,
} from '@/lib/nickname-symbol-generator';
import { buildFrNicknamePlatformContent } from '@/data/i18n/fr/landing-pages';
import { localizePath, locales, type AppLocale, type Localized, pickLocale, usesEnglishCopy } from '@/lib/i18n/config';
import type { ContentBlock, FaqItem } from '@/types/content';

export type NicknameSymbolPlatformPage = {
  platformId: string;
  platformSlug: string;
  platformName: string;
  featured: boolean;
  slugPtBr: string;
  slugEn: string;
  slugEs: string;
  slugZh: string;
  slugFr: string;
};

export type NicknameSymbolPlatformResolution = {
  page: NicknameSymbolPlatformPage;
  sourceLocale: AppLocale;
};

export type LocalizedNicknameSymbolPlatformContent = {
  title: string;
  intro: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  contentBlocks: ContentBlock[];
  faq: FaqItem[];
};

export type NicknameSymbolPlatformLinkItem = {
  slug: string;
  path: string;
  name: string;
  description: string;
};

const toPtBrSlug = (platformSlug: string): string =>
  `simbolos-para-nickname-${platformSlug}`;

const toEnSlug = (platformSlug: string): string => `${platformSlug}-name-symbols`;

const toEsSlug = (platformSlug: string): string =>
  `simbolos-para-nombre-${platformSlug}`;

const toZhSlug = (platformSlug: string): string => `${platformSlug}-name-symbols`;

const toFrSlug = (platformSlug: string): string => `symboles-pseudo-${platformSlug}`;

const buildPage = (platform: NicknameSymbolPlatform): NicknameSymbolPlatformPage => ({
  platformId: platform.id,
  platformSlug: platform.slug,
  platformName: platform.name,
  featured: platform.featured,
  slugPtBr: toPtBrSlug(platform.slug),
  slugEn: toEnSlug(platform.slug),
  slugEs: toEsSlug(platform.slug),
  slugZh: toZhSlug(platform.slug),
  slugFr: toFrSlug(platform.slug),
});

export const nicknameSymbolPlatformPages: NicknameSymbolPlatformPage[] =
  nicknameSymbolPlatforms.map(buildPage);

const pageMaps: Localized< Map<string, NicknameSymbolPlatformPage>> = {
  'pt-br': new Map(nicknameSymbolPlatformPages.map((page) => [page.slugPtBr, page])),
  en: new Map(nicknameSymbolPlatformPages.map((page) => [page.slugEn, page])),
  es: new Map(nicknameSymbolPlatformPages.map((page) => [page.slugEs, page])),
  zh: new Map(nicknameSymbolPlatformPages.map((page) => [page.slugZh, page])),
  fr: new Map(nicknameSymbolPlatformPages.map((page) => [page.slugFr, page])),
};

export const getNicknameSymbolPlatformResolutionBySlug = (
  slug: string,
): NicknameSymbolPlatformResolution | undefined => {
  for (const sourceLocale of locales) {
    const page = pageMaps[sourceLocale]?.get(slug);
    if (page) {
      return { page, sourceLocale };
    }
  }

  return undefined;
};

export const getNicknameSymbolPlatformSlugByLocale = (
  page: NicknameSymbolPlatformPage,
  locale: AppLocale,
): string => {
  if (locale === 'fr') {
    return page.slugFr;
  }

  if (usesEnglishCopy(locale)) {
    return page.slugEn;
  }

  if (locale === 'es') {
    return page.slugEs;
  }

  if (locale === 'zh') {
    return page.slugZh;
  }

  return page.slugPtBr;
};

export const getNicknameSymbolPlatformPathByLocale = (
  page: NicknameSymbolPlatformPage,
  locale: AppLocale,
): string => localizePath(locale, `/${getNicknameSymbolPlatformSlugByLocale(page, locale)}`);

export const getNicknameSymbolPlatformLocalePathMap = (
  page: NicknameSymbolPlatformPage,
): Localized< string> => ({
  'pt-br': getNicknameSymbolPlatformPathByLocale(page, 'pt-br'),
  en: getNicknameSymbolPlatformPathByLocale(page, 'en'),
  es: getNicknameSymbolPlatformPathByLocale(page, 'es'),
  zh: getNicknameSymbolPlatformPathByLocale(page, 'zh'),
  fr: getNicknameSymbolPlatformPathByLocale(page, 'fr'),
});

const buildKeywords = (
  locale: AppLocale,
  platform: NicknameSymbolPlatform,
): string[] => {
  const name = platform.name.toLowerCase();

  if (usesEnglishCopy(locale)) {
    return [
      `${name} name symbols`,
      `${name} symbols copy and paste`,
      `${name} nickname generator`,
      `symbols for ${name} name`,
      'gaming name symbols generator',
    ];
  }

  if (locale === 'es') {
    return [
      `símbolos para nombre ${name}`,
      `símbolos ${name} copiar y pegar`,
      `generador de nickname ${name}`,
      `nombre gamer con símbolos ${name}`,
      'generador de símbolos para juegos',
    ];
  }

  if (locale === 'zh') {
    return [
      `${name} 名字符号`,
      `${name} 符号复制粘贴`,
      `${name} 昵称生成器`,
      `${name} 名字符号大全`,
      '游戏昵称符号生成器',
    ];
  }

  return [
    `simbolos para nickname ${name}`,
    `símbolos ${name} copiar e colar`,
    `gerador de nick ${name}`,
    `nome gamer com símbolos ${name}`,
    'gerador de simbolos para jogos',
  ];
};

const recommendedFrameLabels = (
  platform: NicknameSymbolPlatform,
  locale: AppLocale,
): string =>
  platform.recommendedFrameIds
    .slice(0, 4)
    .map((frameId) => pickLocale(getNicknameFrameById(frameId)?.labelByLocale, locale))
    .filter(Boolean)
    .join(', ');

const buildContentBlocks = (
  locale: AppLocale,
  platform: NicknameSymbolPlatform,
): ContentBlock[] => {
  const frames = recommendedFrameLabels(platform, locale);
  const guidance = pickLocale(platform.guidanceByLocale, locale);
  const context = pickLocale(platform.contextByLocale, locale);

  if (usesEnglishCopy(locale)) {
    return [
      {
        title: `${platform.name} name symbols with a live preview`,
        paragraphs: [
          `This version opens the gaming symbol generator with ${platform.name} selected. Type a base name and compare the recommended ${frames} frames before copying anything. ${guidance}`,
          `${context} Place the cursor anywhere in the name and use the symbol keyboard to build it freely, or combine left and right frames with a Unicode letter style. The ready-made list still provides shorter alternatives when a result feels crowded.`,
        ],
      },
      {
        title: `How to build a readable ${platform.name} nickname`,
        paragraphs: [
          'Start with a short base name and add one decoration at a time. Compare the original lettering with small caps or another Unicode style, then check the final character count. Short text symbols generally remain easier to recognize than layered emoji or several complex frames.',
          `Copy the finished name and paste it into the real ${platform.name} profile field before confirming a change. If the platform rejects it or shows blank squares, return to the original letter style, remove one side of the frame, or choose a minimal preset.`,
        ],
        list: [
          'Enter a base nickname instead of generating a random identity.',
          'Try the platform presets first, then customize both sides.',
          'Check readability in the places where other players see the name.',
          'Keep a plain backup version before saving the change.',
        ],
      },
      {
        title: 'Why Unicode support can change',
        paragraphs: [
          `The output is text made from Unicode characters, not an image. ${platform.name}, its linked account system, the device, and the active font can each affect whether a glyph is accepted and displayed. A symbol visible in the browser may still become a square or disappear in the game.`,
          'The generator therefore treats every platform preset as a practical starting point rather than a guarantee. Validation rules and fonts can change after updates, so the final check must always happen inside the game.',
        ],
      },
      {
        title: 'Private local generation',
        paragraphs: [
          'The name, style transformation, symbol selection, preview, and variant list are generated locally in your browser. No account connection or mandatory sign-up is required.',
          `This independent tool is not affiliated with ${platform.name} or its publisher and cannot reserve or check name availability. Follow the game’s community rules and avoid misleading impersonation.`,
        ],
      },
    ];
  }

  if (locale === 'es') {
    return [
      {
        title: `Símbolos para nombre de ${platform.name} con preview`,
        paragraphs: [
          `Esta versión abre el generador con ${platform.name} seleccionado. Escribe un nombre base y compara los marcos recomendados: ${frames}. ${guidance}`,
          `${context} Coloca el cursor en cualquier punto y usa el teclado de símbolos para montar el nombre libremente, o combina marcos laterales con un estilo Unicode. La lista preparada ofrece alternativas más cortas si el resultado queda cargado.`,
        ],
      },
      {
        title: `Como crear un nickname legible para ${platform.name}`,
        paragraphs: [
          'Empieza con un nombre corto y agrega una decoración cada vez. Compara las letras originales con small caps u otro estilo Unicode y revisa el total de caracteres. Los símbolos de texto cortos suelen ser más legibles que varios emoji o marcos complejos.',
          `Copia el resultado y pégalo en el campo real de ${platform.name} antes de confirmar. Si la plataforma lo rechaza o muestra cuadrados vacios, vuelve a las letras originales, elimina un lado del marco o usa un preset minimalista.`,
        ],
        list: [
          'Escribe un nickname base en lugar de depender de un nombre aleatorio.',
          'Prueba primero los presets del juego y después personaliza ambos lados.',
          'Comprueba la lectura donde otros jugadores veran el nombre.',
          'Guarda una versión simple antes de confirmar el cambio.',
        ],
      },
      {
        title: 'Por qué puede cambiar el soporte Unicode',
        paragraphs: [
          `El resultado es texto Unicode, no una imagen. ${platform.name}, la cuenta vinculada, el dispositivo y la fuente activa pueden cambiar la aceptación y visualización de cada glifo. Un símbolo visible en el navegador puede convertirse en un cuadrado dentro del juego.`,
          'Por eso los presets son puntos de partida, no garantías. Las reglas y fuentes pueden cambiar con actualizaciones, y la comprobación final siempre debe ocurrir dentro del juego.',
        ],
      },
      {
        title: 'Generación local y privada',
        paragraphs: [
          'El nombre, la transformación de letras, la selección de símbolos, el preview y las variantes se generan localmente en el navegador. No necesitas conectar una cuenta ni registrarte.',
          `Esta herramienta independiente no esta afiliada a ${platform.name} ni a su publisher y no puede reservar o comprobar disponibilidad. Respeta las reglas de la comunidad y evita suplantaciones enganosas.`,
        ],
      },
    ];
  }

  if (locale === 'zh') {
    return [
      {
        title: `${platform.name} 名字符号实时预览`,
        paragraphs: [
          `这个版本会打开游戏符号生成器,并已默认选中 ${platform.name}。输入一个基础名字,先对比推荐的边框:${frames}。${guidance}`,
          `${context} 将光标放在名字中的任意位置,使用符号键盘自由组合,或者将左右边框与某种 Unicode 字体风格搭配。如果结果显得过于拥挤,现成列表中也提供更简短的备选方案。`,
        ],
      },
      {
        title: `如何为 ${platform.name} 打造清晰易读的昵称`,
        paragraphs: [
          '从一个简短的基础名字开始,每次只添加一种装饰。对比原始字母与小型大写或其他 Unicode 风格,再检查最终的字符总数。简短的文字符号通常比叠加多个表情符号或复杂边框更容易辨认。',
          `复制完成的名字,粘贴到 ${platform.name} 真实的资料字段中测试后再确认修改。如果平台拒绝该名字或显示空白方框,可以改回原始字母样式、去掉边框的一侧,或选择更简约的预设。`,
        ],
        list: [
          '输入一个具体的基础昵称,而不是随机生成一个身份。',
          '先尝试平台预设,再分别自定义左右两侧。',
          '在其他玩家能看到名字的地方检查可读性。',
          '在保存修改前先保留一个纯文字的备份版本。',
        ],
      },
      {
        title: 'Unicode 支持为何会发生变化',
        paragraphs: [
          `生成结果是由 Unicode 字符组成的文本,而非图片。${platform.name}、其关联账号系统、设备以及当前使用的字体,都可能影响某个字形是否被接受和正确显示。在浏览器中可见的符号,进入游戏后仍可能变成方块或消失。`,
          '因此,生成器提供的每个平台预设都只是一个实用的起点,而非保证。验证规则和字体可能会随更新而变化,最终的确认必须在游戏内完成。',
        ],
      },
      {
        title: '本地私密生成',
        paragraphs: [
          '名字、字体转换、符号选择、预览和变体列表都在你的浏览器本地生成。无需连接账号,也无需强制注册。',
          `这是一个独立工具,与 ${platform.name} 及其发行商没有任何关联,也无法预订或检测名字是否可用。请遵守游戏社区规则,避免以误导性的方式冒充他人。`,
        ],
      },
    ];
  }

  return [
    {
      title: `Símbolos para nickname de ${platform.name} com preview`,
      paragraphs: [
        `Esta versão abre o gerador com ${platform.name} selecionado. Digite um nome base e compare primeiro as molduras recomendadas: ${frames}. ${guidance}`,
        `${context} Posicione o cursor em qualquer ponto e use o teclado de símbolos para montar o nome livremente, ou combine molduras laterais com um estilo Unicode. A lista pronta ainda oferece alternativas mais curtas quando o resultado fica carregado.`,
      ],
    },
    {
      title: `Como montar um nickname legível para ${platform.name}`,
      paragraphs: [
        'Comece com um nome curto e adicione uma decoração por vez. Compare as letras originais com small caps ou outro estilo Unicode e confira o total de caracteres. Símbolos de texto curtos normalmente continuam mais reconhecíveis que vários emoji ou molduras complexas empilhadas.',
        `Copie o resultado e cole no campo real de ${platform.name} antes de confirmar. Se a plataforma rejeitar ou mostrar quadrados vazios, volte ao estilo original, remova um lado da moldura ou escolha um preset minimalista.`,
      ],
      list: [
        'Digite um nickname base em vez de depender de um nome aleatório.',
        'Teste primeiro os presets do jogo e depois personalize os dois lados.',
        'Confira a leitura nos locais em que outros jogadores verão o nome.',
        'Guarde uma versão simples antes de confirmar a alteração.',
      ],
    },
    {
      title: 'Por que o suporte a Unicode pode mudar',
      paragraphs: [
        `O resultado é texto formado por caracteres Unicode, não uma imagem. ${platform.name}, a conta vinculada, o aparelho e a fonte ativa podem afetar a aceitação e a exibição de cada glifo. Um símbolo visível no navegador ainda pode virar quadrado ou desaparecer no jogo. ${
          platform.deviceCategory === 'mobile'
            ? 'Como o jogo é mobile, teste o nome no mesmo aparelho em que você joga: a fonte do sistema muda de um celular para outro.'
            : platform.deviceCategory === 'pc'
              ? 'No PC, confira o nome no cliente do jogo e no placar, porque a fonte do jogo pode ser diferente da do navegador.'
              : 'Como há versões para mobile e PC, teste o nome em ambas, porque cada uma pode usar uma fonte diferente.'
        }`,
        'Por isso os presets são pontos de partida práticos, não garantias. Regras e fontes podem mudar depois de atualizações, então a verificação final precisa acontecer dentro do jogo.',
      ],
    },
    {
      title: 'Geração local e privada',
      paragraphs: [
        'O nome, a transformação de letras, a seleção de símbolos, o preview e as variantes são gerados localmente no navegador. Não é necessário conectar conta nem fazer cadastro.',
        `Esta ferramenta independente não é afiliada a ${platform.name} nem ao publisher e não consegue reservar ou verificar disponibilidade. Respeite as regras da comunidade e evite imitação enganosa.`,
      ],
    },
  ];
};

const buildFaq = (
  locale: AppLocale,
  platform: NicknameSymbolPlatform,
): FaqItem[] => {
  if (usesEnglishCopy(locale)) {
    return [
      {
        question: `Which symbols work in ${platform.name} names?`,
        answer: `${platform.guidanceByLocale.en} Start with the recommended short frames and validate the result inside the game.`,
      },
      {
        question: `Can this generator check ${platform.name} name availability?`,
        answer: 'No. It creates variations locally, while availability and acceptance depend on the platform and your account.',
      },
      {
        question: 'Why does a symbol show as a square?',
        answer: 'The active game or device font may not contain that Unicode glyph. Try original lettering and a simpler text symbol.',
      },
      {
        question: 'Is the entered name uploaded?',
        answer: 'No. The generator and preview run locally in your browser by default.',
      },
    ];
  }

  if (locale === 'es') {
    return [
      {
        question: `¿Qué símbolos funcionan en nombres de ${platform.name}?`,
        answer: `${platform.guidanceByLocale.es} Empieza con marcos cortos y valida el resultado dentro del juego.`,
      },
      {
        question: `¿El generador comprueba disponibilidad en ${platform.name}?`,
        answer: 'No. Crea variaciones localmente, pero la disponibilidad y aceptación dependen de la plataforma y de tu cuenta.',
      },
      {
        question: '¿Por qué un símbolo aparece como cuadrado?',
        answer: 'La fuente del juego o dispositivo puede no incluir ese glifo Unicode. Prueba letras originales y un símbolo más simple.',
      },
      {
        question: '¿El nombre se envía a un servidor?',
        answer: 'No. El generador y el preview funcionan localmente en el navegador.',
      },
    ];
  }

  if (locale === 'zh') {
    return [
      {
        question: `哪些符号在 ${platform.name} 的名字中可以使用?`,
        answer: `${platform.guidanceByLocale.zh} 先从推荐的简短边框开始尝试,并在游戏内验证结果。`,
      },
      {
        question: `这个生成器能检测 ${platform.name} 的名字是否可用吗?`,
        answer: '不能。它只在本地创建变体,名字是否可用以及能否被接受取决于平台和你的账号。',
      },
      {
        question: '为什么某个符号会显示为方框?',
        answer: '当前游戏或设备的字体可能不包含该 Unicode 字形。可以尝试原始字母样式或更简单的文字符号。',
      },
      {
        question: '输入的名字会被上传吗?',
        answer: '不会。默认情况下,生成器和预览都在你的浏览器本地运行。',
      },
    ];
  }

  return [
    {
      question: `Quais símbolos funcionam no nome de ${platform.name}?`,
      answer: `${platform.guidanceByLocale['pt-br']} Comece pelas molduras curtas recomendadas e valide o resultado dentro do jogo.`,
    },
    {
      question: `O gerador verifica disponibilidade no ${platform.name}?`,
      answer: 'Não. Ele cria variações localmente, mas disponibilidade e aceitação dependem da plataforma e da sua conta.',
    },
    {
      question: 'Por que um símbolo aparece como quadrado?',
      answer: 'A fonte ativa do jogo ou aparelho pode não conter aquele glifo Unicode. Teste letras originais e um símbolo mais simples.',
    },
    {
      question: 'O nome digitado é enviado para servidor?',
      answer: 'Não. O gerador e o preview funcionam localmente no navegador por padrão.',
    },
  ];
};

const buildFallbackContent = (
  locale: AppLocale,
): LocalizedNicknameSymbolPlatformContent => {
  const fallback = pickLocale({
    'pt-br': {
      title: 'Gerador de Símbolos para Nickname',
      intro: 'Crie um nickname gamer com símbolos e molduras Unicode.',
      seoTitle: 'Gerador de Símbolos para Nickname',
      seoDescription: 'Crie nomes gamer com símbolos Unicode prontos para copiar.',
    },
    en: {
      title: 'Gaming Name Symbol Generator',
      intro: 'Create a gaming name with Unicode symbols and frames.',
      seoTitle: 'Gaming Name Symbol Generator',
      seoDescription: 'Create gaming names with Unicode symbols ready to copy.',
    },
    es: {
      title: 'Generador de Símbolos para Nombres',
      intro: 'Crea un nombre gamer con símbolos y marcos Unicode.',
      seoTitle: 'Generador de Símbolos para Nombres',
      seoDescription: 'Crea nombres gamer con símbolos Unicode listos para copiar.',
    },
    zh: {
      title: '游戏昵称符号生成器',
      intro: '使用 Unicode 符号和边框创建游戏昵称。',
      seoTitle: '游戏昵称符号生成器',
      seoDescription: '使用现成的 Unicode 符号创建游戏昵称,一键复制。',
    },
  }, locale);

  return { ...fallback, keywords: [], contentBlocks: [], faq: [] };
};

export const getLocalizedNicknameSymbolPlatformContent = (
  page: NicknameSymbolPlatformPage,
  locale: AppLocale,
): LocalizedNicknameSymbolPlatformContent => {
  const platform = getNicknameSymbolPlatformBySlug(page.platformSlug);
  if (!platform) {
    return buildFallbackContent(locale);
  }

  if (locale === 'fr') {
    return buildFrNicknamePlatformContent(platform, recommendedFrameLabels(platform, locale));
  }

  const keywords = buildKeywords(locale, platform);

  if (usesEnglishCopy(locale)) {
    return {
      title: `${platform.name} Name Symbols Generator`,
      intro: `Create ${platform.name} names with Unicode symbols, recommended frames, styled letters, a live preview, and copy-ready variations.`,
      seoTitle: `${platform.name} Name Symbols | Generator and Copy Paste`,
      seoDescription: `Generate ${platform.name} names with symbols, frames, and Unicode letters. Preview character count, copy ready nicknames, and test game-focused presets.`,
      keywords,
      contentBlocks: buildContentBlocks(locale, platform),
      faq: buildFaq(locale, platform),
    };
  }

  if (locale === 'es') {
    return {
      title: `Símbolos para Nombre de ${platform.name}`,
      intro: `Crea nombres de ${platform.name} con símbolos Unicode, marcos recomendados, letras estilizadas, preview y variaciones listas para copiar.`,
      seoTitle: `Símbolos para Nombre ${platform.name} | Generador Online`,
      seoDescription: `Genera nombres de ${platform.name} con símbolos, marcos y letras Unicode. Mira el total de caracteres, copia nicknames y prueba presets.`,
      keywords,
      contentBlocks: buildContentBlocks(locale, platform),
      faq: buildFaq(locale, platform),
    };
  }

  if (locale === 'zh') {
    return {
      title: `${platform.name} 名字符号生成器`,
      intro: `使用 Unicode 符号、推荐边框、多种字体风格、实时预览和现成变体创建 ${platform.name} 的名字。`,
      seoTitle: `${platform.name} 名字符号 | 生成器与复制粘贴`,
      seoDescription: `使用符号、边框和 Unicode 字体生成 ${platform.name} 的名字。预览字符数量,复制现成的昵称,并测试针对游戏优化的预设。`,
      keywords,
      contentBlocks: buildContentBlocks(locale, platform),
      faq: buildFaq(locale, platform),
    };
  }

  return {
    title: `Símbolos para Nickname de ${platform.name}`,
    intro: `Crie nomes de ${platform.name} com símbolos Unicode, molduras recomendadas, letras estilizadas, preview e variações prontas para copiar.`,
    seoTitle: `Símbolos para Nickname ${platform.name} | Gerador Online`,
    seoDescription: `Gere nomes de ${platform.name} com símbolos, molduras e letras Unicode. Veja o total de caracteres, copie nicknames e teste presets.`,
    keywords,
    contentBlocks: buildContentBlocks(locale, platform),
    faq: buildFaq(locale, platform),
  };
};

export const toLocalizedNicknameSymbolPlatformLink = (
  page: NicknameSymbolPlatformPage,
  locale: AppLocale,
): NicknameSymbolPlatformLinkItem => {
  const platform = getNicknameSymbolPlatformBySlug(page.platformSlug);

  return {
    slug: getNicknameSymbolPlatformSlugByLocale(page, locale),
    path: getNicknameSymbolPlatformPathByLocale(page, locale),
    name: page.platformName,
    description:
      pickLocale(platform?.guidanceByLocale, locale) ??
      (usesEnglishCopy(locale)
        ? 'Open the game preset.'
        : locale === 'es'
          ? 'Abre el preset del juego.'
          : locale === 'zh'
            ? '打开该游戏的预设。'
            : 'Abra o preset do jogo.'),
  };
};

const featuredPlatformOrder = [
  'cod-mobile',
  'free-fire',
  'mobile-legends',
  'honor-of-kings',
  'delta-force',
  'marvel-rivals',
  'fortnite',
  'roblox',
  'pubg-mobile',
  'valorant',
  'counter-strike-2',
];

export const getFeaturedNicknameSymbolPlatformPages = (
  limit = 6,
): NicknameSymbolPlatformPage[] => {
  const rank = new Map(featuredPlatformOrder.map((platformId, index) => [platformId, index]));

  return nicknameSymbolPlatformPages
    .filter((page) => page.featured)
    .sort((left, right) => (rank.get(left.platformId) ?? 999) - (rank.get(right.platformId) ?? 999))
    .slice(0, limit);
};

export const getRelatedNicknameSymbolPlatformPages = (
  platformId: string,
  limit = 4,
): NicknameSymbolPlatformPage[] =>
  nicknameSymbolPlatformPages
    .filter((page) => page.platformId !== platformId)
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, limit);

export const getNicknameSymbolPlatformStaticParamsByLocale = (
  locale: AppLocale,
): Array<{ platformPageSlug: string }> =>
  nicknameSymbolPlatformPages.map((page) => ({
    platformPageSlug: getNicknameSymbolPlatformSlugByLocale(page, locale),
  }));
