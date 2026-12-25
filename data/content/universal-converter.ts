import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';
import type { ContentBlock, FaqItem } from '@/types/content';

export type UniversalConverterLocaleContent = {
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

const contentByLocale: Localized< UniversalConverterLocaleContent> = {
  'pt-br': {
    name: 'Conversor Universal de Texto, Códigos, Hashes, Cifras e Bases',
    shortDescription:
      'Central única para converter texto, número, código, hash e cifra com validação, presets, lote, múltiplos destinos e processamento local.',
    primaryKeyword: 'conversor universal de texto codigo hash cifras e bases',
    secondaryKeywords: [
      'conversor universal online',
      'texto para binario',
      'binario para texto',
      'texto para sha256',
      'texto para md5',
      'conversor de bases',
      'cifra de cesar',
      'texto para morse',
      'url encode decode',
    ],
    searchIntent:
      'Usuários técnicos e estudantes que querem converter formatos em uma central única, com validação clara e sem instalar software.',
    seoTitle: 'Conversor Universal de Texto, Código, Hash e Cifras Online',
    seoDescription:
      'Converta textos, números, hashes, cifras clássicas e bases numéricas em uma central única, com busca interna, presets e processamento local.',
    h1: 'Conversor Universal de Texto, Código, Hash e Cifras',
    intro:
      'Cole qualquer texto, número ou código, escolha origem e destino, e converta rapidamente entre representações técnicas com feedback claro e botão de copiar.',
    contentBlocks: [
      {
        title: 'Uma central profissional de conversões técnicas',
        paragraphs: [
          'O Conversor Universal foi desenhado como um motor de conversão com matriz de combinações válidas. Isso significa que a ferramenta evita promessas falsas de "tudo para tudo" e apenas habilita fluxos realmente possíveis.',
          'Você pode converter texto para binário, hexadecimal, ASCII, Morse, hashes e outras representações, além de trabalhar com bases numéricas, cifras clássicas e formatos comuns de programação.',
        ],
      },
      {
        title: 'Diferença entre conversão, codificação, cifra e hash',
        paragraphs: [
          'Conversão muda representação entre formatos equivalentes, como decimal para hexadecimal. Codificação organiza dados para transporte, como URL encode e HTML entities. Cifras clássicas transformam texto com regras históricas, como César e Vigenere.',
          'Hash e diferente: algoritmos como SHA-256 e MD5 geram impressão digital unidirecional. Não existe conversão reversa de hash para texto original, e a interface deixa isso explicito com avisos de irreversibilidade.',
        ],
      },
      {
        title: 'Presets, múltiplos destinos e modo lote',
        paragraphs: [
          'Em vez de repetir operações manualmente, você pode aplicar presets como "texto para todos os hashes" ou "número para todas as bases". A ferramenta mostra blocos separados de resultado, cada um com copiar individual e mensagens de validação.',
          'No modo lote, cada linha da entrada vira uma linha de saída. Isso acelera tarefas operacionais em dados de teste, logs, payloads e listas técnicas.',
        ],
      },
      {
        title: 'Detecção de entrada e pipeline em etapas',
        paragraphs: [
          'A central tenta identificar padrões como binário, hexadecimal, Morse, URL encoded e hash-like para sugerir conversões sem alterar seu input automaticamente.',
          'Para fluxos avançados, o modo pipeline permite encadear etapas e ver resultados intermediários. Exemplo: texto -> hexadecimal -> decode ou URL encoded -> texto -> slug.',
        ],
      },
      {
        title: 'Privacidade, limites e boas praticas',
        paragraphs: [
          'Sempre que o algoritmo permite, o processamento acontece localmente no navegador. Isso reduz dependência de backend e aumenta confiança em tarefas de depuração rápida.',
          'Algumas cifras desta ferramenta são educativas e não devem ser tratadas como segurança moderna. Para fluxos especializados, você também encontra links para ferramentas dedicadas já existentes no projeto.',
        ],
      },
    ],
    faq: [
      {
        question: 'Essa ferramenta envia meu texto para o servidor?',
        answer:
          'Sempre que possível o processamento e local no navegador. Isso é indicado no próprio fluxo da ferramenta.',
      },
      {
        question: 'Posso converter qualquer formato para qualquer outro?',
        answer:
          'Não. A central usa uma matriz de conversões validas e bloqueia combinações impossíveis para evitar resultados falsos.',
      },
      {
        question: 'Por que não da para converter SHA-256 de volta para texto?',
        answer:
          'Porque hash e unidirecional. SHA-256, MD5 e similares geram resumo criptográfico e não possuem reversão direta.',
      },
      {
        question: 'Qual a diferença entre hash, cifra e codificação?',
        answer:
          'Hash gera assinatura irreversível, cifra transforma texto com chave/regra e codificação adapta dados para transporte/representacao.',
      },
      {
        question: 'A ferramenta funciona no celular?',
        answer:
          'Sim. A interface foi estruturada para uso mobile com foco em 320px/375px sem scroll horizontal.',
      },
    ],
  },
  en: {
    name: 'Universal Converter for Text, Codes, Hashes, Ciphers, and Bases',
    shortDescription:
      'Single conversion hub for text, numbers, hashes, ciphers, and technical formats with validation, presets, batch mode, and local processing.',
    primaryKeyword: 'universal text code hash cipher base converter',
    secondaryKeywords: [
      'universal converter online',
      'text to binary',
      'binary to text',
      'text to sha256',
      'text to md5',
      'base converter',
      'caesar cipher decoder',
      'text to morse',
      'url encode decode',
    ],
    searchIntent:
      'Technical users and students looking for a single conversion hub with valid mappings and clear input validation.',
    seoTitle: 'Universal Converter for Text, Code, Hash, and Ciphers Online',
    seoDescription:
      'Convert text, numbers, hashes, classic ciphers, and numeric bases in one place with presets, search, and local browser processing.',
    h1: 'Universal Converter for Text, Code, Hash, and Ciphers',
    intro:
      'Paste any text, number, or code, choose source and target format, and get fast validated output with copy actions.',
    contentBlocks: [
      {
        title: 'A practical conversion hub',
        paragraphs: [
          'This tool is built on a valid conversion matrix instead of fake all-to-all promises. Only meaningful and technically valid paths are enabled.',
          'You can convert text, numeric bases, classic ciphers, hashes, and developer-friendly encodings in one clean interface.',
        ],
      },
      {
        title: 'Conversion vs encoding vs cipher vs hash',
        paragraphs: [
          'Conversion changes representation between compatible values. Encoding prepares data for transport. Classic ciphers transform text for educational workflows.',
          'Hashes such as SHA-256 and MD5 are one-way fingerprints. They are intentionally not reversible.',
        ],
      },
      {
        title: 'Presets, multi-output, and batch mode',
        paragraphs: [
          'Presets let you generate multiple outputs at once, such as all hashes for a single input.',
          'Batch mode converts line by line, which is useful for logs, fixture generation, and repetitive technical tasks.',
        ],
      },
      {
        title: 'Detection and pipeline',
        paragraphs: [
          'Input detection suggests likely formats like binary, hex, Morse, URL encoded, and hash-like strings without forcing automatic changes.',
          'Pipeline mode supports chained conversions with intermediate steps for advanced workflows.',
        ],
      },
      {
        title: 'Privacy and limits',
        paragraphs: [
          'Whenever possible, processing is done in-browser. Some educational ciphers are not modern security solutions.',
          'Dedicated tools remain available for specific domains to avoid weak duplicated experiences.',
        ],
      },
    ],
    faq: [
      { question: 'Is processing local?', answer: 'Yes, whenever algorithm support is available in-browser.' },
      { question: 'Can I convert everything to everything?', answer: 'No. Only valid conversion pairs are enabled.' },
      { question: 'Why can not SHA-256 be reversed?', answer: 'Hashes are one-way by design and not direct reversible transforms.' },
      { question: 'Can I convert multiple values at once?', answer: 'Yes. Batch mode supports line-by-line conversion.' },
      { question: 'Does it work on mobile?', answer: 'Yes. The interface is mobile-first and responsive.' },
    ],
  },
  es: {
    name: 'Conversor Universal de Texto, Códigos, Hashes, Cifras y Bases',
    shortDescription:
      'Central única para convertir texto, números, hashes, cifras y formatos técnicos con validación, presets y modo lote.',
    primaryKeyword: 'conversor universal texto codigo hash cifras bases',
    secondaryKeywords: [
      'conversor universal online',
      'texto a binario',
      'binario a texto',
      'texto a sha256',
      'texto a md5',
      'conversor de bases',
      'cifra de cesar',
      'texto a morse',
      'url encode decode',
    ],
    searchIntent:
      'Usuarios técnicos y estudiantes que necesitan conversiones validas en una sola herramienta con retroalimentación clara.',
    seoTitle: 'Conversor Universal de Texto, Código, Hash y Cifras Online',
    seoDescription:
      'Convierte texto, números, hashes, cifras clásicas y bases numéricas en una central única con búsqueda, presets y procesamiento local.',
    h1: 'Conversor Universal de Texto, Código, Hash y Cifras',
    intro:
      'Pega cualquier texto, número o código, elige origen y destino, y convierte rápido con validación clara y botón copiar.',
    contentBlocks: [
      {
        title: 'Una central profesional de conversiones',
        paragraphs: [
          'Esta herramienta usa una matriz de conversiones validas para evitar combinaciones imposibles. Solo muestra rutas técnicamente correctas.',
          'Puedes convertir texto, bases numéricas, hashes, cifras clásicas y formatos de programación en una sola interfaz.',
        ],
      },
      {
        title: 'Diferencias clave entre formatos',
        paragraphs: [
          'Convertir no es lo mismo que codificar. Tampoco es lo mismo que cifrar o hashear. Cada categoría tiene objetivos distintos.',
          'Hashes como SHA-256 y MD5 son unidireccionales y no se revierten a texto original.',
        ],
      },
      {
        title: 'Presets, multiples salidas y lote',
        paragraphs: [
          'Con presets puedes generar varias salidas de una vez, por ejemplo todos los hashes.',
          'El modo lote convierte línea por línea para flujos repetitivos y tareas operativas.',
        ],
      },
      {
        title: 'Detección y pipeline',
        paragraphs: [
          'La detección sugiere formatos probables como binario, hexadecimal, Morse y URL encoded.',
          'El modo pipeline permite encadenar pasos y revisar salidas intermedias para conversiones complejas.',
        ],
      },
      {
        title: 'Privacidad y limites',
        paragraphs: [
          'Cuando es posible, el procesamiento corre localmente en navegador.',
          'Algunas cifras son educativas y no deben tratarse como seguridad moderna.',
        ],
      },
    ],
    faq: [
      { question: '¿Se envía mi texto al servidor?', answer: 'No por defecto. El procesamiento principal es local cuando aplica.' },
      { question: 'Puedo convertir cualquier formato a cualquier formato?', answer: 'No. Solo combinaciones validas en la matriz.' },
      { question: 'Por que no puedo revertir SHA-256?', answer: 'Porque es hash unidireccional.' },
      { question: 'Puedo convertir varias lineas?', answer: 'Sí. El modo lote convierte una línea por resultado.' },
      { question: 'Funciona en celular?', answer: 'Sí. La interfaz es responsiva y mobile-first.' },
    ],
  },
  zh: {
    name: 'Universal Converter for Text, Codes, Hashes, Ciphers, and Bases',
    shortDescription:
      'Single conversion hub for text, numbers, hashes, ciphers, and technical formats with validation, presets, batch mode, and local processing.',
    primaryKeyword: 'universal text code hash cipher base converter',
    secondaryKeywords: [
      'universal converter online',
      'text to binary',
      'binary to text',
      'text to sha256',
      'text to md5',
      'base converter',
      'caesar cipher decoder',
      'text to morse',
      'url encode decode',
    ],
    searchIntent:
      'Technical users and students looking for a single conversion hub with valid mappings and clear input validation.',
    seoTitle: 'Universal Converter for Text, Code, Hash, and Ciphers Online',
    seoDescription:
      'Convert text, numbers, hashes, classic ciphers, and numeric bases in one place with presets, search, and local browser processing.',
    h1: 'Universal Converter for Text, Code, Hash, and Ciphers',
    intro:
      'Paste any text, number, or code, choose source and target format, and get fast validated output with copy actions.',
    contentBlocks: [
      {
        title: 'A practical conversion hub',
        paragraphs: [
          'This tool is built on a valid conversion matrix instead of fake all-to-all promises. Only meaningful and technically valid paths are enabled.',
          'You can convert text, numeric bases, classic ciphers, hashes, and developer-friendly encodings in one clean interface.',
        ],
      },
      {
        title: 'Conversion vs encoding vs cipher vs hash',
        paragraphs: [
          'Conversion changes representation between compatible values. Encoding prepares data for transport. Classic ciphers transform text for educational workflows.',
          'Hashes such as SHA-256 and MD5 are one-way fingerprints. They are intentionally not reversible.',
        ],
      },
      {
        title: 'Presets, multi-output, and batch mode',
        paragraphs: [
          'Presets let you generate multiple outputs at once, such as all hashes for a single input.',
          'Batch mode converts line by line, which is useful for logs, fixture generation, and repetitive technical tasks.',
        ],
      },
      {
        title: 'Detection and pipeline',
        paragraphs: [
          'Input detection suggests likely formats like binary, hex, Morse, URL encoded, and hash-like strings without forcing automatic changes.',
          'Pipeline mode supports chained conversions with intermediate steps for advanced workflows.',
        ],
      },
      {
        title: 'Privacy and limits',
        paragraphs: [
          'Whenever possible, processing is done in-browser. Some educational ciphers are not modern security solutions.',
          'Dedicated tools remain available for specific domains to avoid weak duplicated experiences.',
        ],
      },
    ],
    faq: [
      { question: 'Is processing local?', answer: 'Yes, whenever algorithm support is available in-browser.' },
      { question: 'Can I convert everything to everything?', answer: 'No. Only valid conversion pairs are enabled.' },
      { question: 'Why can not SHA-256 be reversed?', answer: 'Hashes are one-way by design and not direct reversible transforms.' },
      { question: 'Can I convert multiple values at once?', answer: 'Yes. Batch mode supports line-by-line conversion.' },
      { question: 'Does it work on mobile?', answer: 'Yes. The interface is mobile-first and responsive.' },
    ],
  },
};

export const getUniversalConverterContent = (
  locale: AppLocale,
): UniversalConverterLocaleContent => pickLocale(contentByLocale, locale) ?? contentByLocale['pt-br'];

export const universalConverterIntro = contentByLocale['pt-br'].intro;
export const universalConverterContentBlocks = contentByLocale['pt-br'].contentBlocks;
export const universalConverterFaq = contentByLocale['pt-br'].faq;
