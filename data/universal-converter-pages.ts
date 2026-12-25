import { type AppLocale, type Localized, pickLocale, fallsBackToEnglish } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/config';
import type { ContentBlock, FaqItem } from '@/types/content';
import {
  getUniversalConversionById,
  type UniversalConversionId,
} from '@/lib/universal-converter';

export type UniversalConversionLandingPage = {
  slug: string;
  conversionId: UniversalConversionId;
  h1ByLocale: Localized< string>;
  introByLocale: Localized< string>;
  seoTitleByLocale: Localized< string>;
  seoDescriptionByLocale: Localized< string>;
  primaryKeywordByLocale: Localized< string>;
  secondaryKeywordsByLocale: Localized< string[]>;
  searchIntentByLocale: Localized< string>;
  exampleInput: string;
  contentBlocksByLocale: Localized< ContentBlock[]>;
  faqByLocale: Localized< FaqItem[]>;
};

const buildBlocks = (
  locale: AppLocale,
  fromLabel: string,
  toLabel: string,
  dedicatedToolSlug?: string,
): ContentBlock[] => {
  if (fallsBackToEnglish(locale)) {
    return [
      {
        title: `How ${fromLabel} to ${toLabel} conversion works`,
        paragraphs: [
          `This page opens the universal converter already configured for ${fromLabel} to ${toLabel}. Paste input, convert, and copy the result with one click.`,
          'Validation runs before output generation, so malformed values show clear errors instead of silent failures.',
        ],
      },
      {
        title: 'When to use this conversion',
        paragraphs: [
          `Use this route when you need a focused workflow for ${fromLabel} to ${toLabel}, including batch mode and multi-output support when available.`,
          'The same conversion engine is available on the main universal page, but this dedicated landing keeps intent-specific SEO and UX.',
        ],
      },
      {
        title: 'Limits and privacy',
        paragraphs: [
          'Processing happens locally in-browser whenever supported by the algorithm. Hash outputs are one-way by design and cannot be reversed to original text.',
          dedicatedToolSlug
            ? `There is also a dedicated tool at /tools/${dedicatedToolSlug} for deeper controls.`
            : 'Some educational ciphers are included for study and debugging, not modern security.',
        ],
      },
    ];
  }

  if (locale === 'es') {
    return [
      {
        title: `Como funciona ${fromLabel} para ${toLabel}`,
        paragraphs: [
          `Esta página abre el conversor universal ya configurado para ${fromLabel} a ${toLabel}. Pega la entrada, convierte y copia el resultado rápido.`,
          'La validación ocurre antes de generar salida, mostrando errores claros cuando el formato es inválido.',
        ],
      },
      {
        title: 'Cuando usar esta conversión',
        paragraphs: [
          `Usa esta ruta cuando necesitas un flujo directo de ${fromLabel} a ${toLabel}, con soporte para lote y multiples salidas cuando aplica.`,
          'La misma lógica existe en la página principal del conversor universal, pero aquí el foco es una intención específica.',
        ],
      },
      {
        title: 'Limites y privacidad',
        paragraphs: [
          'El procesamiento ocurre localmente en el navegador cuando el algoritmo lo permite. Hashes son de una sola via y no se revierten a texto original.',
          dedicatedToolSlug
            ? `También existe herramienta dedicada en /tools/${dedicatedToolSlug} para controles avanzados.`
            : 'Cifras clásicas son educativas y no equivalen a seguridad moderna.',
        ],
      },
    ];
  }

  return [
    {
      title: `Como funciona a conversão de ${fromLabel} para ${toLabel}`,
      paragraphs: [
        `Esta página abre o conversor universal já configurado para ${fromLabel} -> ${toLabel}. Cole a entrada, converta e copie o resultado.`,
        'A validação acontece antes da conversão e mostra uma mensagem de erro quando o formato da entrada não é compatível.',
      ],
    },
    {
      title: 'Quando usar esta conversão',
      paragraphs: [
        `Use esta conversão para transformar ${fromLabel} em ${toLabel}, com modo lote (uma linha por entrada) e vários resultados de uma vez quando a conversão permite.`,
        'O motor é o mesmo da ferramenta universal principal, mas aqui a conversão já vem escolhida para você começar mais rápido.',
      ],
    },
    {
      title: 'Limites e privacidade',
      paragraphs: [
        'A conversão acontece no navegador, sem enviar a entrada ao servidor do site. Hashes são de mão única e não podem ser revertidos para o texto original.',
        dedicatedToolSlug
          ? `Também existe uma ferramenta dedicada em /tools/${dedicatedToolSlug} com mais controles.`
          : 'Cifras clássicas presentes nesta central são educativas e não substituem criptografia moderna.',
      ],
    },
  ];
};

const buildFaq = (locale: AppLocale): FaqItem[] => {
  if (fallsBackToEnglish(locale)) {
    return [
      { question: 'Is this conversion local?', answer: 'Yes. Processing runs in-browser whenever the algorithm supports it.' },
      { question: 'Can I reverse any output?', answer: 'No. Hash outputs are one-way and cannot be reversed.' },
      { question: 'Can I run batch conversions?', answer: 'Yes. The universal converter supports line-by-line batch mode for compatible conversions.' },
      { question: 'Is there a dedicated tool for some formats?', answer: 'Yes. Some formats also have dedicated pages linked as related tools.' },
    ];
  }

  if (locale === 'es') {
    return [
      { question: '¿Esta conversión es local?', answer: 'Sí. El procesamiento corre en navegador cuando el algoritmo lo permite.' },
      { question: '¿Puedo revertir cualquier salida?', answer: 'No. Los hashes son de una sola via.' },
      { question: '¿Se puede convertir por lote?', answer: 'Sí. El conversor universal permite modo lote para conversiones compatibles.' },
      { question: '¿Hay herramientas dedicadas para algunos formatos?', answer: 'Sí. Algunas conversiones también tienen página dedicada.' },
    ];
  }

  return [
    { question: 'Essa conversão roda no navegador?', answer: 'Sim. A conversão acontece no navegador e a entrada não é enviada ao servidor do site.' },
    { question: 'Dá para reverter qualquer resultado?', answer: 'Não. Hashes são unidirecionais e não voltam ao texto original. Conversões como texto e binário têm o caminho inverso.' },
    { question: 'Posso converter em lote?', answer: 'Sim. O conversor universal oferece modo lote, uma linha por entrada, nas conversões compatíveis.' },
    { question: 'Existe ferramenta dedicada para alguns formatos?', answer: 'Sim. Algumas conversões têm uma ferramenta própria, com mais controles, indicada nos links relacionados.' },
  ];
};

const lowerCommonWord = (value: string): string =>
  ['Texto', 'Binário', 'Decimal', 'Hexadecimal', 'Octal'].includes(value)
    ? value.toLowerCase()
    : value;

const landing = (
  slug: string,
  conversionId: UniversalConversionId,
  exampleInput: string,
): UniversalConversionLandingPage => {
  const conversion = getUniversalConversionById(conversionId);
  if (!conversion) {
    throw new Error(`Conversão inexistente: ${conversionId}`);
  }

  const fromLabel = conversion.from;
  const toLabel = conversion.to;
  const ptLabel = conversion.labelByLocale['pt-br'];
  const [ptFromRaw, ptToRaw] = ptLabel.split(' para ');
  const ptFrom = lowerCommonWord(ptFromRaw);
  const ptTo = lowerCommonWord(ptToRaw ?? ptFromRaw);

  return {
    slug,
    conversionId,
    h1ByLocale: {
      'pt-br': `${ptLabel} online`,
      en: `${fromLabel} to ${toLabel} online`,
      es: `${fromLabel} a ${toLabel} online`,
      zh: `${fromLabel} to ${toLabel} online`,
    },
    introByLocale: {
      'pt-br': `Converta ${ptFrom} para ${ptTo} no conversor universal, com validação da entrada e cópia rápida do resultado.`,
      en: `Convert ${fromLabel} to ${toLabel} using the universal conversion engine with clear validation and quick copy output.`,
      es: `Convierte ${fromLabel} a ${toLabel} usando el motor universal con validación clara y copia rápida.`,
      zh: `Convert ${fromLabel} to ${toLabel} using the universal conversion engine with clear validation and quick copy output.`,
    },
    seoTitleByLocale: {
      'pt-br': `${ptLabel} Online | Conversor Universal`,
      en: `${fromLabel} to ${toLabel} Online | Universal Converter`,
      es: `${fromLabel} a ${toLabel} Online | Conversor Universal`,
      zh: `${fromLabel} to ${toLabel} Online | Universal Converter`,
    },
    seoDescriptionByLocale: {
      'pt-br': `Converta ${ptFrom} para ${ptTo} no navegador, com validação da entrada, cópia do resultado e modo lote nas conversões compatíveis.`,
      en: `Tool for ${fromLabel} to ${toLabel} with local conversion, input validation, and batch mode when available.`,
      es: `Herramienta para ${fromLabel} a ${toLabel} con conversión local, validación y modo lote cuando aplica.`,
      zh: `Tool for ${fromLabel} to ${toLabel} with local conversion, input validation, and batch mode when available.`,
    },
    primaryKeywordByLocale: {
      'pt-br': ptLabel.toLowerCase(),
      en: `${fromLabel} to ${toLabel}`,
      es: `${fromLabel} a ${toLabel}`,
      zh: `${fromLabel} to ${toLabel}`,
    },
    secondaryKeywordsByLocale: {
      'pt-br': [
        `converter ${ptFrom} para ${ptTo}`,
        `${ptLabel.toLowerCase()} online`,
        `ferramenta ${ptFrom} ${ptTo}`,
      ],
      en: [
        `convert ${fromLabel} to ${toLabel}`,
        `${fromLabel} to ${toLabel} converter`,
        `${fromLabel} to ${toLabel} tool`,
      ],
      es: [
        `convertir ${fromLabel} a ${toLabel}`,
        `${fromLabel} a ${toLabel} online`,
        `herramienta ${fromLabel} ${toLabel}`,
      ],
      zh: [
        `convert ${fromLabel} to ${toLabel}`,
        `${fromLabel} to ${toLabel} converter`,
        `${fromLabel} to ${toLabel} tool`,
      ],
    },
    searchIntentByLocale: {
      'pt-br': `Usuários que precisam converter ${ptFrom} para ${ptTo} rapidamente, sem instalar nada.`,
      en: `Users looking to convert ${fromLabel} to ${toLabel} quickly without installing software.`,
      es: `Usuarios que necesitan convertir ${fromLabel} a ${toLabel} rápidamente sin instalar software.`,
      zh: `Users looking to convert ${fromLabel} to ${toLabel} quickly without installing software.`,
    },
    exampleInput,
    contentBlocksByLocale: {
      'pt-br': buildBlocks('pt-br', ptFrom, ptTo, conversion.existingDedicatedToolSlug),
      en: buildBlocks('en', fromLabel, toLabel, conversion.existingDedicatedToolSlug),
      es: buildBlocks('es', fromLabel, toLabel, conversion.existingDedicatedToolSlug),
      zh: buildBlocks('en', fromLabel, toLabel, conversion.existingDedicatedToolSlug),
    },
    faqByLocale: {
      'pt-br': buildFaq('pt-br'),
      en: buildFaq('en'),
      es: buildFaq('es'),
      zh: buildFaq('en'),
    },
  };
};

export const universalConversionLandingPages: UniversalConversionLandingPage[] = [
  landing('texto-para-binario', 'text-to-binary', 'Lucas'),
  landing('binario-para-texto', 'binary-to-text', '01001100 01110101 01100011 01100001 01110011'),
  landing('texto-para-hexadecimal', 'text-to-hex', 'Lucas'),
  landing('hexadecimal-para-texto', 'hex-to-text', '4c75636173'),
  landing('decimal-para-binario', 'decimal-to-binary', '255'),
  landing('binario-para-decimal', 'binary-to-decimal', '11111111'),
  landing('decimal-para-hexadecimal', 'decimal-to-hex', '255'),
  landing('hexadecimal-para-decimal', 'hex-to-decimal', 'ff'),
  landing('texto-para-morse', 'text-to-morse', 'sos teste'),
  landing('morse-para-texto', 'morse-to-text', '... --- ... / - . ... - .'),
  landing('texto-para-sha256', 'text-to-sha256', 'senha-segura'),
  landing('gerador-sha256', 'text-to-sha256', 'senha-segura'),
  landing('texto-para-md5', 'text-to-md5', 'senha-segura'),
  landing('gerador-md5', 'text-to-md5', 'senha-segura'),
  landing('texto-para-sha512', 'text-to-sha512', 'senha-segura'),
  landing('gerador-sha512', 'text-to-sha512', 'senha-segura'),
  landing('cifra-de-cesar', 'text-to-caesar', 'Mensagem secreta'),
  landing('decodificador-cifra-de-cesar', 'caesar-to-text', 'Phqvdjhp vhfuhwd'),
  landing('texto-para-rot13', 'text-to-rot13', 'mensagem'),
  landing('rot13-para-texto', 'rot13-to-text', 'zrafntrz'),
  landing('texto-para-ascii', 'text-to-ascii-dec', 'ABC'),
  landing('ascii-para-texto', 'ascii-dec-to-text', '65 66 67'),
  landing('texto-para-html-entities', 'text-to-html-entities', '<div>texto</div>'),
  landing('html-entities-para-texto', 'html-entities-to-text', '&lt;div&gt;texto&lt;/div&gt;'),
  landing('url-encode', 'text-to-url-encode', 'nome=Lucas Silva'),
  landing('url-decode', 'url-encode-to-text', 'nome%3DLucas%20Silva'),
  landing('conversor-de-bases', 'decimal-to-binary', '1024'),
  landing('conversor-de-cifras', 'text-to-caesar', 'texto de exemplo'),
];

const landingBySlug = new Map(universalConversionLandingPages.map((item) => [item.slug, item]));

export const getUniversalConversionLandingBySlug = (
  slug: string,
): UniversalConversionLandingPage | undefined => landingBySlug.get(slug);

export const getUniversalConversionResolutionBySlug = (
  slug: string,
): {
  page: UniversalConversionLandingPage;
  conversionId: UniversalConversionId;
} | undefined => {
  const page = getUniversalConversionLandingBySlug(slug);
  if (!page) {
    return undefined;
  }

  return {
    page,
    conversionId: page.conversionId,
  };
};

export const getLocalizedUniversalConversionLandingContent = (
  page: UniversalConversionLandingPage,
  locale: AppLocale,
) => ({
  h1: pickLocale(page.h1ByLocale, locale),
  intro: pickLocale(page.introByLocale, locale),
  seoTitle: pickLocale(page.seoTitleByLocale, locale),
  seoDescription: pickLocale(page.seoDescriptionByLocale, locale),
  primaryKeyword: pickLocale(page.primaryKeywordByLocale, locale),
  secondaryKeywords: pickLocale(page.secondaryKeywordsByLocale, locale),
  searchIntent: pickLocale(page.searchIntentByLocale, locale),
  exampleInput: page.exampleInput,
  contentBlocks: pickLocale(page.contentBlocksByLocale, locale),
  faq: pickLocale(page.faqByLocale, locale),
});

export const universalConversionAliasSlugs: string[] = universalConversionLandingPages.map(
  (item) => item.slug,
);

export type UniversalConversionLinkItem = {
  slug: string;
  path: string;
  label: string;
  context: string;
};

export const toLocalizedUniversalConversionLink = (
  page: UniversalConversionLandingPage,
  locale: AppLocale,
): UniversalConversionLinkItem => {
  const conversion = getUniversalConversionById(page.conversionId);
  const label = pickLocale(conversion?.labelByLocale, locale) ?? pickLocale(page.h1ByLocale, locale);

  return {
    slug: page.slug,
    path: localizePath(locale, `/${page.slug}`),
    label,
    context: pickLocale(page.introByLocale, locale),
  };
};

export const getFeaturedUniversalConversionPages = (
  limit = 12,
): UniversalConversionLandingPage[] => universalConversionLandingPages.slice(0, limit);

export const getRelatedUniversalConversionPages = (
  currentSlug: string,
  limit = 8,
): UniversalConversionLandingPage[] =>
  universalConversionLandingPages
    .filter((item) => item.slug !== currentSlug)
    .slice(0, limit);
