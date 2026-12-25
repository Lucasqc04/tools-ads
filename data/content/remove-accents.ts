import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';
import type { ContentBlock, FaqItem } from '@/types/content';

export type RemoveAccentsLocaleContent = {
  name: string;
  shortDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  searchIntent: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  intro: string;
  contentBlocks: ContentBlock[];
  faq: FaqItem[];
};

const contentByLocale: Localized< RemoveAccentsLocaleContent> = {
  'pt-br': {
    name: 'Remover Acentos de Texto',
    shortDescription: 'Remova acentos, cedilha e caracteres especiais de textos para URL, arquivo, planilha e padronização de dados.',
    primaryKeyword: 'remover acentos de texto online',
    secondaryKeywords: ['tirar acento', 'remover cedilha', 'texto sem acento', 'normalizar texto', 'gerar texto para slug'],
    searchIntent: 'Usuários e devs que precisam normalizar texto para sistemas, arquivos, URLs e integrações.',
    seoTitle: 'Remover Acentos de Texto Online | Tirar Cedilha e Til',
    seoDescription: 'Tire acentos, til e cedilha de um texto colado, escolha maiúsculas ou minúsculas, limpe símbolos e emojis, troque espaços por hífen ou underscore e copie o resultado.',
    h1: 'Remover Acentos de Texto Online',
    intro: 'Cole um texto com acentos, til e cedilha e veja na hora a versão sem acentos, pronta para nomes de arquivo, planilhas, URLs e sistemas que não aceitam caracteres especiais.',
    contentBlocks: [
      {
        title: 'Como remover os acentos de um texto',
        paragraphs: [
          'Cole ou digite o texto no campo "Texto original". O resultado aparece abaixo, já sem acentos, til, trema e cedilha: "ação" vira "ação", "João" vira "Joao" e "São Paulo" vira "São Paulo". Depois é só copiar, baixar em TXT ou usar "Substituir original" para continuar editando.',
          'Os botões "Carregar exemplo" e "Limpar" ajudam a testar. O campo de resultado também pode ser editado, e o texto digitado ali volta para o campo original.',
        ],
      },
      {
        title: 'Opções de limpeza e padronização',
        paragraphs: [
          'Você pode manter a caixa original ou converter para minúsculas ou MAIÚSCULAS, remover pontuação e símbolos, e trocar os espaços por hífen ou underscore. O modo slug gera um texto só com letras minúsculas, números e hífens, útil para URLs.',
          'Duas opções vêm ligadas por padrão: remover emojis e juntar espaços e quebras de linha. Com a segunda ligada, o texto de várias linhas vira uma única linha. Para manter a estrutura de linhas, desmarque "juntar espaços e quebras de linha".',
        ],
        list: [
          'Nomes de arquivos e pastas que serão enviados a sistemas antigos.',
          'Colunas de planilhas e chaves de importação sem acento.',
          'Termos de busca, tags e identificadores.',
        ],
      },
      {
        title: 'Limites',
        paragraphs: [
          'A ferramenta apenas troca letras acentuadas por letras sem acento. Não traduz, não corrige a ortografia e pode deixar o texto ambíguo, porque palavras como "pôde" e "pode" passam a ser iguais. Letras como "ß", "ø" ou "æ", e alfabetos como o cirílico, não têm acento para remover e permanecem como estão.',
          'O indicador "Caracteres alterados" compara o texto antes e depois posição por posição, e serve só como referência: se um caractere for removido, os seguintes também podem ser contados como alterados. O processamento é feito no navegador, e o texto não é enviado ao servidor.',
        ],
      },
    ],
    faq: [
      { question: 'A ferramenta remove o cedilha também?', answer: 'Sim. "ç" vira "c" e "Ç" vira "C", além de til, circunflexo, agudo, grave e trema.' },
      { question: 'Posso manter as quebras de linha do texto?', answer: 'Sim, mas é preciso desmarcar a opção "juntar espaços e quebras de linha", que vem ligada e transforma o texto em uma linha só.' },
      { question: 'Consigo gerar uma versão para URL?', answer: 'Sim. O modo slug deixa o texto em minúsculas, só com letras, números e hífens. Para mais controle sobre o tamanho e o prefixo da URL, use o Gerador de Slug.' },
      { question: 'Os emojis são removidos?', answer: 'Por padrão, sim. Desmarque "remover emojis" para mantê-los no resultado.' },
    ],
  },
  en: {
    name: 'Remove Accents from Text',
    shortDescription: 'Remove accents and special characters for URLs, filenames, spreadsheets, and normalized identifiers.',
    primaryKeyword: 'remove accents from text online',
    secondaryKeywords: ['remove diacritics', 'text normalization', 'strip accents', 'slug text cleaner', 'normalize unicode text'],
    searchIntent: 'Users and developers normalizing text for technical systems and compatibility.',
    seoTitle: 'Remove Accents from Text Online | Normalize Special Characters',
    seoDescription: 'Convert accented text into normalized output with case options, symbol cleanup, emoji removal, and slug-style mode.',
    h1: 'Remove Accents from Text Online',
    intro: 'Normalize accented text for technical usage, clean identifiers, and safer URL/file workflows.',
    contentBlocks: [
      {
        title: 'Why accent removal is useful',
        paragraphs: [
          'Many systems work better with plain ASCII-like identifiers. Removing diacritics improves compatibility in URLs, filenames, and legacy pipelines.',
          'This tool quickly converts accented strings while preserving practical readability.',
        ],
      },
      {
        title: 'Cleanup controls',
        paragraphs: [
          'Choose lowercase/uppercase, remove punctuation and symbols, strip emojis, and normalize spacing.',
          'You can also output slug-friendly text for routing and IDs.',
        ],
      },
      {
        title: 'Important limitation',
        paragraphs: [
          'Accent removal is not translation. It normalizes characters but does not change language semantics.',
          'Some scripts may require custom transliteration rules depending on target systems.',
        ],
      },
    ],
    faq: [
      { question: 'Does it also remove cedilla-like characters?', answer: 'Yes. Common accented variants are normalized.' },
      { question: 'Can I keep multi-line text?', answer: 'Yes. Multi-line content is supported.' },
      { question: 'Can it generate slug-like output?', answer: 'Yes. Slug mode is available.' },
      { question: 'Is processing local?', answer: 'Yes. Everything runs in-browser.' },
    ],
  },
  es: {
    name: 'Quitar Acentos de Texto',
    shortDescription: 'Quita acentos y caracteres especiales para URLs, nombres de archivo, planillas y normalización.',
    primaryKeyword: 'quitar acentos de texto online',
    secondaryKeywords: ['eliminar acentos', 'normalizar texto', 'texto sin acentos', 'limpiar caracteres especiales', 'texto para slug'],
    searchIntent: 'Usuarios que necesitan estandarizar texto para sistemas e integraciones.',
    seoTitle: 'Quitar Acentos de Texto Online | Normalizar Caracteres',
    seoDescription: 'Convierte texto con acentos a formato limpio con opciones de mayusculas/minusculas, símbolos, emojis y modo slug.',
    h1: 'Quitar Acentos de Texto Online',
    intro: 'Normaliza texto con acentos para usar en URLs, archivos, planillas y sistemas.',
    contentBlocks: [
      {
        title: 'Para que sirve quitar acentos',
        paragraphs: [
          'Muchos sistemas antiguos o técnicos prefieren texto sin acentos para evitar errores de compatibilidad.',
          'Esta herramienta ayuda a convertir rápidamente texto acentuado en una versión más simple.',
        ],
      },
      {
        title: 'Opciones de transformación',
        paragraphs: [
          'Puedes definir mayusculas/minusculas, eliminar puntuacion/simbolos, remover emojis y ajustar espacios.',
          'También puedes generar una versión tipo slug para URLs.',
        ],
      },
      {
        title: 'Limites de la herramienta',
        paragraphs: [
          'Quitar acentos no traduce el idioma. Solo normaliza caracteres.',
          'Algunos alfabetos especiales pueden necesitar reglas adicionales.',
        ],
      },
    ],
    faq: [
      { question: '¿Elimina también cedilla?', answer: 'Sí. Incluye conversión de caracteres similares.' },
      { question: '¿Soporta varias líneas?', answer: 'Sí. Puedes procesar texto multilinea.' },
      { question: '¿Puede generar modo slug?', answer: 'Sí. Hay opción para salida estilo slug.' },
      { question: '¿Se procesa localmente?', answer: 'Sí. Todo corre en el navegador.' },
    ],
  },
  zh: {
    name: 'Remove Accents from Text',
    shortDescription: 'Remove accents and special characters for URLs, filenames, spreadsheets, and normalized identifiers.',
    primaryKeyword: 'remove accents from text online',
    secondaryKeywords: ['remove diacritics', 'text normalization', 'strip accents', 'slug text cleaner', 'normalize unicode text'],
    searchIntent: 'Users and developers normalizing text for technical systems and compatibility.',
    seoTitle: 'Remove Accents from Text Online | Normalize Special Characters',
    seoDescription: 'Convert accented text into normalized output with case options, symbol cleanup, emoji removal, and slug-style mode.',
    h1: 'Remove Accents from Text Online',
    intro: 'Normalize accented text for technical usage, clean identifiers, and safer URL/file workflows.',
    contentBlocks: [
      {
        title: 'Why accent removal is useful',
        paragraphs: [
          'Many systems work better with plain ASCII-like identifiers. Removing diacritics improves compatibility in URLs, filenames, and legacy pipelines.',
          'This tool quickly converts accented strings while preserving practical readability.',
        ],
      },
      {
        title: 'Cleanup controls',
        paragraphs: [
          'Choose lowercase/uppercase, remove punctuation and symbols, strip emojis, and normalize spacing.',
          'You can also output slug-friendly text for routing and IDs.',
        ],
      },
      {
        title: 'Important limitation',
        paragraphs: [
          'Accent removal is not translation. It normalizes characters but does not change language semantics.',
          'Some scripts may require custom transliteration rules depending on target systems.',
        ],
      },
    ],
    faq: [
      { question: 'Does it also remove cedilla-like characters?', answer: 'Yes. Common accented variants are normalized.' },
      { question: 'Can I keep multi-line text?', answer: 'Yes. Multi-line content is supported.' },
      { question: 'Can it generate slug-like output?', answer: 'Yes. Slug mode is available.' },
      { question: 'Is processing local?', answer: 'Yes. Everything runs in-browser.' },
    ],
  },
};

export const getRemoveAccentsContent = (locale: AppLocale): RemoveAccentsLocaleContent =>
  pickLocale(contentByLocale, locale) ?? contentByLocale['pt-br'];

export const removeAccentsIntro = contentByLocale['pt-br'].intro;
export const removeAccentsContentBlocks = contentByLocale['pt-br'].contentBlocks;
export const removeAccentsFaq = contentByLocale['pt-br'].faq;
