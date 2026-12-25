import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';
import type { ContentBlock, FaqItem } from '@/types/content';
import type {
  CharacterCounterMode,
  CharacterCounterPreset,
  LimitStatus,
} from '@/lib/character-counter';

export type CharacterCounterLocaleContent = {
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

export type CharacterCounterUiCopy = {
  textInputLabel: string;
  textInputPlaceholder: string;
  modeLabel: string;
  presetLabel: string;
  targetLabel: string;
  targetPlaceholder: string;
  clearText: string;
  copyText: string;
  copiedText: string;
  saveDraft: string;
  draftSaved: string;
  loadDraft: string;
  exportTxt: string;
  exportJson: string;
  exportCsv: string;
  splitText: string;
  splitResultTitle: string;
  splitLimitLabel: string;
  splitNumberedLabel: string;
  metricsTitle: string;
  qualityTitle: string;
  topWordsTitle: string;
  repeatedWordsTitle: string;
  alertsTitle: string;
  transformsTitle: string;
  privacyTitle: string;
  privacyText: string;
  statusByLimit: Record<LimitStatus, string>;
  statusDetailIdeal: string;
  statusDetailOver: string;
  statusDetailShort: string;
  statusDetailNear: string;
  statusDetailOk: string;
};

const contentByLocale: Localized< CharacterCounterLocaleContent> = {
  'pt-br': {
    name: 'Contador de Caracteres e Palavras Online',
    shortDescription:
      'Conte caracteres, palavras, linhas, frases, parágrafos, emojis e hashtags, e confira limites de SEO, Instagram, X, WhatsApp e outras plataformas.',
    primaryKeyword: 'contador de caracteres e palavras online',
    secondaryKeywords: [
      'contador de caracteres',
      'contador de palavras',
      'contador de linhas',
      'contador para instagram',
      'contador para x twitter',
      'tempo de leitura texto',
      'contador de hashtags',
      'detector de caracteres invisiveis',
    ],
    searchIntent:
      'Usuários que precisam analisar texto de forma completa para SEO, social media, estudos, redação e tarefas técnicas.',
    seoTitle: 'Contador de Caracteres e Palavras Online | Limites por Rede',
    seoDescription:
      'Conte caracteres, palavras, linhas, frases, emojis e hashtags, veja se o texto cabe nos limites de SEO, Instagram, X e WhatsApp e exporte as métricas.',
    h1: 'Contador de Caracteres e Palavras Online',
    intro:
      'Cole um texto para contar caracteres (com e sem espaços), palavras, linhas, frases e parágrafos, e ver na hora se ele cabe no limite de um post, de uma meta description ou de um SMS.',
    contentBlocks: [
      {
        title: 'O que o contador mostra',
        paragraphs: [
          'Ao colar ou digitar um texto, o painel atualiza na hora: caracteres com e sem espaços, caracteres visuais, palavras, palavras únicas, frases, parágrafos, linhas, emojis, hashtags, menções, links, tamanho em bytes UTF-8 e tempos estimados de leitura (200 palavras por minuto) e de fala (130 palavras por minuto).',
          'O número de "Caracteres" segue a contagem do navegador, em que alguns emojis e símbolos valem 2. Já "Visuais" conta cada símbolo como uma unidade, do jeito que você enxerga na tela. Em "Sem espaços", espaços, tabs e quebras de linha ficam de fora.',
        ],
      },
      {
        title: 'Limites por plataforma e modos de uso',
        paragraphs: [
          'Escolha um modo (Simples, Avançado, Programação, SEO, Redes sociais ou Redação) e um limite predefinido. A barra de progresso e o status indicam se o texto está na faixa ideal, perto do limite (acima da faixa ideal) ou acima do máximo. Há limites para title (ideal de 40 a 60 caracteres), meta description (120 a 155), H1, legenda do Instagram (máximo de 2.200), post no X (280), descrição do YouTube (5.000), LinkedIn (3.000), WhatsApp (4.096) e SMS (160). Você também pode informar sua própria meta máxima.',
          'Faixas de SEO são aproximadas, porque o trecho exibido nos buscadores varia com o dispositivo. Exemplo: uma meta description de 180 caracteres aparece com alerta de que passou do limite, e você pode enxugá-la até voltar à faixa ideal.',
        ],
        list: [
          'Alertas de palavras repetidas, frases com mais de 28 palavras e parágrafos longos.',
          'Contagem de linhas vazias, linhas de comentário e tabs, útil para código.',
          'Detecção de espaço de largura zero, ZWJ e espaço não separável.',
          'Dividir um texto longo em partes de até N caracteres, com numeração (1/3, 2/3...).',
          'Ações rápidas: remover espaços duplos, quebras, acentos, emojis ou links; mudar a caixa; gerar slug, snake_case e camelCase.',
        ],
      },
      {
        title: 'Rascunho, exportação e privacidade',
        paragraphs: [
          'Todo o cálculo acontece no seu navegador e o texto não é enviado ao servidor. Você pode copiar o texto e salvar um rascunho, que fica no armazenamento local deste navegador e é recarregado na próxima visita, então evite salvar dados sensíveis em computadores compartilhados.',
          'As exportações em TXT, JSON e CSV trazem as métricas (como caracteres, palavras e bytes), não o texto. Para guardar o texto, use a opção de copiar.',
        ],
      },
    ],
    faq: [
      {
        question: 'Qual a diferença entre caracteres com e sem espaços?',
        answer:
          'Com espaços, a contagem inclui todos os caracteres do texto. Sem espaços, a ferramenta tira espaços, tabs e quebras de linha antes de contar.',
      },
      {
        question: 'Por que o número de caracteres de um emoji parece maior?',
        answer:
          'O campo "Caracteres" segue a contagem do navegador, em que alguns emojis valem 2. O campo "Visuais" conta cada emoji como um. Para limites de plataforma, confirme qual contagem ela usa.',
      },
      {
        question: 'Posso usar para conferir title e meta description?',
        answer:
          'Sim. Há limites de referência para title tag, meta description e H1. As faixas são aproximadas, porque o buscador pode cortar o trecho de acordo com a largura do dispositivo.',
      },
      {
        question: 'O texto fica salvo ou é enviado para algum servidor?',
        answer:
          'A análise é feita no navegador e o texto não vai para o servidor. Só é guardado, no armazenamento local deste navegador, se você clicar em "Salvar rascunho".',
      },
      {
        question: 'O que as exportações TXT, JSON e CSV incluem?',
        answer:
          'Incluem as métricas calculadas, como caracteres com e sem espaços, palavras, frases, parágrafos, linhas, emojis, hashtags, menções, links, e-mails, telefones e bytes. O texto original não faz parte do arquivo.',
      },
    ],
  },
  en: {
    name: 'Online Character and Word Counter',
    shortDescription:
      'Count characters, words, lines, sentences, paragraphs, emojis, and limits for SEO, social media, writing, and coding.',
    primaryKeyword: 'online character and word counter',
    secondaryKeywords: [
      'character counter',
      'word counter',
      'line counter',
      'seo character counter',
      'twitter x character counter',
      'reading time calculator',
      'hashtag counter',
      'invisible character detector',
    ],
    searchIntent:
      'Users who need complete text analysis for SEO, social publishing, academic writing, and technical workflows.',
    seoTitle:
      'Online Character and Word Counter | SEO, Instagram, X, YouTube, Writing',
    seoDescription:
      'Complete text counter with words, lines, emojis, hashtags, limits by platform, quality alerts, and export options.',
    h1: 'Online Character and Word Counter',
    intro:
      'Count characters, words, lines, sentences, paragraphs, emojis, spaces, and validate limits for SEO, social media, writing, and coding.',
    contentBlocks: [
      {
        title: 'More than counting: analysis, cleanup, and adaptation',
        paragraphs: [
          'This tool goes beyond basic character counting. It includes words, sentences, paragraphs, links, hashtags, mentions, emails, phone numbers, dates, and UTF-8 byte size.',
          'With objective presets, you can validate copy for SEO, social media, writing, and technical usage without switching tools.',
        ],
      },
      {
        title: 'Modes for SEO, social, writing, and programming',
        paragraphs: [
          'SEO mode supports title and meta description checks with practical range alerts. Social mode helps validate content for Instagram, X, YouTube, LinkedIn, WhatsApp, and SMS.',
          'Writing mode highlights repeated words and long sentence patterns. Programming mode shows empty lines, comments, tabs, trailing spaces, and payload size.',
        ],
      },
      {
        title: 'Privacy-first local processing',
        paragraphs: [
          'Analysis is processed locally in your browser. You can inspect, transform, and export text without uploading it by default.',
          'This approach improves privacy and keeps the workflow fast on desktop and mobile.',
        ],
      },
    ],
    faq: [
      {
        question: 'What is the difference between characters with and without spaces?',
        answer:
          'With spaces counts all characters. Without spaces removes whitespace such as spaces, tabs, and line breaks.',
      },
      {
        question: 'Does it detect emojis and hashtags?',
        answer:
          'Yes. Advanced metrics include emojis, hashtags, mentions, URLs, emails, and more.',
      },
      {
        question: 'Can I use it for title and meta description checks?',
        answer:
          'Yes. SEO presets provide practical range guidance for snippet planning.',
      },
      {
        question: 'Is my text sent to a server?',
        answer:
          'No by default. Core processing runs locally in the browser.',
      },
      {
        question: 'Can I export results?',
        answer: 'Yes. You can export TXT, JSON, and CSV files.',
      },
    ],
  },
  es: {
    name: 'Contador de Caracteres y Palabras Online',
    shortDescription:
      'Cuenta caracteres, palabras, líneas, frases, párrafos, emojis y limites para SEO, redes sociales, redacción y programación.',
    primaryKeyword: 'contador de caracteres y palabras online',
    secondaryKeywords: [
      'contador de caracteres',
      'contador de palabras',
      'contador de lineas',
      'contador para instagram',
      'contador para x twitter',
      'tiempo de lectura texto',
      'contador de hashtags',
      'detector de caracteres invisibles',
    ],
    searchIntent:
      'Usuarios que necesitan análisis completo de texto para SEO, social media, redacción y trabajo técnico.',
    seoTitle:
      'Contador de Caracteres y Palabras Online | SEO, Instagram, X, YouTube y Redacción',
    seoDescription:
      'Herramienta completa para contar caracteres, palabras, líneas, emojis, hashtags y limites por plataforma con exportación.',
    h1: 'Contador de Caracteres y Palabras Online',
    intro:
      'Cuenta caracteres, palabras, líneas, frases, párrafos, emojis y valida limites para SEO, redes sociales, redacción y programación.',
    contentBlocks: [
      {
        title: 'Más que un contador: análisis, limpieza y adaptación',
        paragraphs: [
          'Esta herramienta va más allá del número de caracteres. Incluye palabras, frases, párrafos, links, hashtags, menciones, emails, teléfonos, fechas y bytes UTF-8.',
          'Con presets por objetivo puedes validar textos para SEO, redes sociales, redacción y uso técnico sin cambiar de página.',
        ],
      },
      {
        title: 'Modos para SEO, social, redacción y programación',
        paragraphs: [
          'El modo SEO ayuda con title y meta description usando alertas de rango aproximadas. El modo social ofrece presets para Instagram, X, YouTube, LinkedIn, WhatsApp y SMS.',
          'El modo redacción destaca repeticiones y frases largas. El modo programación muestra líneas vacias, comentarios, tabs, trailing spaces y tamaño de payload.',
        ],
      },
      {
        title: 'Privacidad con procesamiento local',
        paragraphs: [
          'El análisis ocurre localmente en tu navegador. No necesitas subir texto a un servidor para contar, transformar o exportar.',
          'Esto mejora privacidad y mantiene una experiencia rápida en móvil y desktop.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Cuál es la diferencia entre caracteres con y sin espacios?',
        answer:
          'Con espacios cuenta todo. Sin espacios elimina espacios, tabs y saltos de línea de la métrica.',
      },
      {
        question: '¿Detecta emojis y hashtags?',
        answer:
          'Sí. El panel avanzado detecta emojis, hashtags, menciones, links, emails y más estructuras.',
      },
      {
        question: '¿Sirve para validar title y meta description?',
        answer: 'Sí. Incluye presets SEO con alertas de rango para facilitar revisión de snippets.',
      },
      {
        question: '¿Mi texto se envía al servidor?',
        answer: 'No por defecto. El procesamiento principal es local en el navegador.',
      },
      {
        question: '¿Puedo exportar resultados?',
        answer: 'Sí. Puedes exportar en TXT, JSON y CSV.',
      },
    ],
  },
  zh: {
    name: 'Online Character and Word Counter',
    shortDescription:
      'Count characters, words, lines, sentences, paragraphs, emojis, and limits for SEO, social media, writing, and coding.',
    primaryKeyword: 'online character and word counter',
    secondaryKeywords: [
      'character counter',
      'word counter',
      'line counter',
      'seo character counter',
      'twitter x character counter',
      'reading time calculator',
      'hashtag counter',
      'invisible character detector',
    ],
    searchIntent:
      'Users who need complete text analysis for SEO, social publishing, academic writing, and technical workflows.',
    seoTitle:
      'Online Character and Word Counter | SEO, Instagram, X, YouTube, Writing',
    seoDescription:
      'Complete text counter with words, lines, emojis, hashtags, limits by platform, quality alerts, and export options.',
    h1: 'Online Character and Word Counter',
    intro:
      'Count characters, words, lines, sentences, paragraphs, emojis, spaces, and validate limits for SEO, social media, writing, and coding.',
    contentBlocks: [
      {
        title: 'More than counting: analysis, cleanup, and adaptation',
        paragraphs: [
          'This tool goes beyond basic character counting. It includes words, sentences, paragraphs, links, hashtags, mentions, emails, phone numbers, dates, and UTF-8 byte size.',
          'With objective presets, you can validate copy for SEO, social media, writing, and technical usage without switching tools.',
        ],
      },
      {
        title: 'Modes for SEO, social, writing, and programming',
        paragraphs: [
          'SEO mode supports title and meta description checks with practical range alerts. Social mode helps validate content for Instagram, X, YouTube, LinkedIn, WhatsApp, and SMS.',
          'Writing mode highlights repeated words and long sentence patterns. Programming mode shows empty lines, comments, tabs, trailing spaces, and payload size.',
        ],
      },
      {
        title: 'Privacy-first local processing',
        paragraphs: [
          'Analysis is processed locally in your browser. You can inspect, transform, and export text without uploading it by default.',
          'This approach improves privacy and keeps the workflow fast on desktop and mobile.',
        ],
      },
    ],
    faq: [
      {
        question: 'What is the difference between characters with and without spaces?',
        answer:
          'With spaces counts all characters. Without spaces removes whitespace such as spaces, tabs, and line breaks.',
      },
      {
        question: 'Does it detect emojis and hashtags?',
        answer:
          'Yes. Advanced metrics include emojis, hashtags, mentions, URLs, emails, and more.',
      },
      {
        question: 'Can I use it for title and meta description checks?',
        answer:
          'Yes. SEO presets provide practical range guidance for snippet planning.',
      },
      {
        question: 'Is my text sent to a server?',
        answer:
          'No by default. Core processing runs locally in the browser.',
      },
      {
        question: 'Can I export results?',
        answer: 'Yes. You can export TXT, JSON, and CSV files.',
      },
    ],
  },
};

const uiByLocale: Localized< CharacterCounterUiCopy> = {
  'pt-br': {
    textInputLabel: 'Texto para análise',
    textInputPlaceholder: 'Cole ou digite seu texto aqui...',
    modeLabel: 'Modo',
    presetLabel: 'Limite predefinido',
    targetLabel: 'Meta personalizada (máx. de caracteres)',
    targetPlaceholder: 'Ex.: 280',
    clearText: 'Limpar texto',
    copyText: 'Copiar texto',
    copiedText: 'Texto copiado',
    saveDraft: 'Salvar rascunho',
    draftSaved: 'Rascunho salvo',
    loadDraft: 'Carregar rascunho',
    exportTxt: 'Exportar TXT',
    exportJson: 'Exportar JSON',
    exportCsv: 'Exportar CSV',
    splitText: 'Dividir texto',
    splitResultTitle: 'Texto dividido',
    splitLimitLabel: 'Limite por parte',
    splitNumberedLabel: 'Numerar partes automaticamente',
    metricsTitle: 'Painel de métricas',
    qualityTitle: 'Qualidade do texto',
    topWordsTitle: 'Top palavras',
    repeatedWordsTitle: 'Palavras repetidas',
    alertsTitle: 'Alertas inteligentes',
    transformsTitle: 'Ações rápidas de transformação',
    privacyTitle: 'Privacidade',
    privacyText: 'Seu texto é processado no navegador e não é enviado ao servidor. Ele só fica guardado neste navegador se você salvar um rascunho.',
    statusByLimit: {
      'too-short': 'Muito curto',
      ideal: 'Faixa ideal',
      'near-limit': 'Perto do limite',
      'over-limit': 'Passou do limite',
      ok: 'OK',
    },
    statusDetailIdeal: 'Dentro da faixa recomendada para este limite.',
    statusDetailOver: 'Reduza o texto para evitar truncamento ou bloqueio de limite.',
    statusDetailShort: 'Texto curto para este objetivo. Pode perder contexto.',
    statusDetailNear: 'Próximo do limite máximo. Revise para evitar corte.',
    statusDetailOk: 'Sem alerta crítico para o limite escolhido.',
  },
  en: {
    textInputLabel: 'Text to analyze',
    textInputPlaceholder: 'Paste or type your text here...',
    modeLabel: 'Mode',
    presetLabel: 'Limit preset',
    targetLabel: 'Custom target (max chars)',
    targetPlaceholder: 'e.g. 280',
    clearText: 'Clear text',
    copyText: 'Copy text',
    copiedText: 'Text copied',
    saveDraft: 'Save draft',
    draftSaved: 'Draft saved',
    loadDraft: 'Load draft',
    exportTxt: 'Export TXT',
    exportJson: 'Export JSON',
    exportCsv: 'Export CSV',
    splitText: 'Split text',
    splitResultTitle: 'Split result',
    splitLimitLabel: 'Chars per part',
    splitNumberedLabel: 'Auto number parts',
    metricsTitle: 'Metrics dashboard',
    qualityTitle: 'Text quality',
    topWordsTitle: 'Top words',
    repeatedWordsTitle: 'Repeated words',
    alertsTitle: 'Smart alerts',
    transformsTitle: 'Quick text actions',
    privacyTitle: 'Privacy',
    privacyText: 'Your text is processed locally in-browser. Nothing is sent to server by default.',
    statusByLimit: {
      'too-short': 'Too short',
      ideal: 'Ideal range',
      'near-limit': 'Near limit',
      'over-limit': 'Over limit',
      ok: 'OK',
    },
    statusDetailIdeal: 'Inside recommended range for this preset.',
    statusDetailOver: 'Reduce text to avoid truncation or hard limits.',
    statusDetailShort: 'Text may be too short for this objective.',
    statusDetailNear: 'Close to max limit. Review to avoid truncation.',
    statusDetailOk: 'No critical warning for current preset.',
  },
  es: {
    textInputLabel: 'Texto para analizar',
    textInputPlaceholder: 'Pega o escribe tu texto aquí...',
    modeLabel: 'Modo',
    presetLabel: 'Preset de limite',
    targetLabel: 'Meta personalizada (max caracteres)',
    targetPlaceholder: 'Ej.: 280',
    clearText: 'Limpiar texto',
    copyText: 'Copiar texto',
    copiedText: 'Texto copiado',
    saveDraft: 'Guardar borrador',
    draftSaved: 'Borrador guardado',
    loadDraft: 'Cargar borrador',
    exportTxt: 'Exportar TXT',
    exportJson: 'Exportar JSON',
    exportCsv: 'Exportar CSV',
    splitText: 'Dividir texto',
    splitResultTitle: 'Texto dividido',
    splitLimitLabel: 'Limite por parte',
    splitNumberedLabel: 'Numerar partes automáticamente',
    metricsTitle: 'Panel de metricas',
    qualityTitle: 'Calidad del texto',
    topWordsTitle: 'Top palabras',
    repeatedWordsTitle: 'Palabras repetidas',
    alertsTitle: 'Alertas inteligentes',
    transformsTitle: 'Acciones rápidas de texto',
    privacyTitle: 'Privacidad',
    privacyText: 'Tu texto se procesa localmente en el navegador. Nada se envía al servidor por defecto.',
    statusByLimit: {
      'too-short': 'Muy corto',
      ideal: 'Rango ideal',
      'near-limit': 'Cerca del límite',
      'over-limit': 'Supero el límite',
      ok: 'OK',
    },
    statusDetailIdeal: 'Dentro del rango recomendado para este preset.',
    statusDetailOver: 'Reduce texto para evitar truncamiento o limite estricto.',
    statusDetailShort: 'Texto corto para este objetivo.',
    statusDetailNear: 'Cerca del límite máximo. Revisa para evitar corte.',
    statusDetailOk: 'Sin alerta critica para el preset actual.',
  },
  zh: {
    textInputLabel: 'Text to analyze',
    textInputPlaceholder: 'Paste or type your text here...',
    modeLabel: 'Mode',
    presetLabel: 'Limit preset',
    targetLabel: 'Custom target (max chars)',
    targetPlaceholder: 'e.g. 280',
    clearText: 'Clear text',
    copyText: 'Copy text',
    copiedText: 'Text copied',
    saveDraft: 'Save draft',
    draftSaved: 'Draft saved',
    loadDraft: 'Load draft',
    exportTxt: 'Export TXT',
    exportJson: 'Export JSON',
    exportCsv: 'Export CSV',
    splitText: 'Split text',
    splitResultTitle: 'Split result',
    splitLimitLabel: 'Chars per part',
    splitNumberedLabel: 'Auto number parts',
    metricsTitle: 'Metrics dashboard',
    qualityTitle: 'Text quality',
    topWordsTitle: 'Top words',
    repeatedWordsTitle: 'Repeated words',
    alertsTitle: 'Smart alerts',
    transformsTitle: 'Quick text actions',
    privacyTitle: 'Privacy',
    privacyText: 'Your text is processed locally in-browser. Nothing is sent to server by default.',
    statusByLimit: {
      'too-short': 'Too short',
      ideal: 'Ideal range',
      'near-limit': 'Near limit',
      'over-limit': 'Over limit',
      ok: 'OK',
    },
    statusDetailIdeal: 'Inside recommended range for this preset.',
    statusDetailOver: 'Reduce text to avoid truncation or hard limits.',
    statusDetailShort: 'Text may be too short for this objective.',
    statusDetailNear: 'Close to max limit. Review to avoid truncation.',
    statusDetailOk: 'No critical warning for current preset.',
  },
};

const presetsByLocale: Localized< CharacterCounterPreset[]> = {
  'pt-br': [
    { id: 'general', mode: 'simple', label: 'Geral' },
    { id: 'seo-title', mode: 'seo', label: 'SEO - Title tag', idealMin: 40, idealMax: 60, max: 70 },
    {
      id: 'seo-meta-description',
      mode: 'seo',
      label: 'SEO - Meta description',
      idealMin: 120,
      idealMax: 155,
      max: 170,
      note: 'Faixa aproximada. Snippet pode variar por dispositivo e largura.',
    },
    { id: 'seo-h1', mode: 'seo', label: 'SEO - H1', idealMin: 20, idealMax: 70, max: 90 },
    { id: 'instagram-caption', mode: 'social', label: 'Instagram - Legenda', idealMin: 80, idealMax: 400, max: 2200 },
    { id: 'x-post', mode: 'social', label: 'X/Twitter - Post', idealMin: 40, idealMax: 240, max: 280 },
    { id: 'youtube-description', mode: 'social', label: 'YouTube - Descrição', idealMin: 200, idealMax: 1200, max: 5000 },
    { id: 'linkedin-post', mode: 'social', label: 'LinkedIn - Post', idealMin: 150, idealMax: 900, max: 3000 },
    { id: 'whatsapp-message', mode: 'social', label: 'WhatsApp - Mensagem', idealMin: 60, idealMax: 600, max: 4096 },
    { id: 'sms', mode: 'social', label: 'SMS', idealMin: 40, idealMax: 140, max: 160 },
  ],
  en: [
    { id: 'general', mode: 'simple', label: 'General' },
    { id: 'seo-title', mode: 'seo', label: 'SEO - Title tag', idealMin: 40, idealMax: 60, max: 70 },
    {
      id: 'seo-meta-description',
      mode: 'seo',
      label: 'SEO - Meta description',
      idealMin: 120,
      idealMax: 155,
      max: 170,
      note: 'Approximate range. Snippet can vary by device and width.',
    },
    { id: 'seo-h1', mode: 'seo', label: 'SEO - H1', idealMin: 20, idealMax: 70, max: 90 },
    { id: 'instagram-caption', mode: 'social', label: 'Instagram - Caption', idealMin: 80, idealMax: 400, max: 2200 },
    { id: 'x-post', mode: 'social', label: 'X/Twitter - Post', idealMin: 40, idealMax: 240, max: 280 },
    { id: 'youtube-description', mode: 'social', label: 'YouTube - Description', idealMin: 200, idealMax: 1200, max: 5000 },
    { id: 'linkedin-post', mode: 'social', label: 'LinkedIn - Post', idealMin: 150, idealMax: 900, max: 3000 },
    { id: 'whatsapp-message', mode: 'social', label: 'WhatsApp - Message', idealMin: 60, idealMax: 600, max: 4096 },
    { id: 'sms', mode: 'social', label: 'SMS', idealMin: 40, idealMax: 140, max: 160 },
  ],
  es: [
    { id: 'general', mode: 'simple', label: 'General' },
    { id: 'seo-title', mode: 'seo', label: 'SEO - Title tag', idealMin: 40, idealMax: 60, max: 70 },
    {
      id: 'seo-meta-description',
      mode: 'seo',
      label: 'SEO - Meta description',
      idealMin: 120,
      idealMax: 155,
      max: 170,
      note: 'Rango aproximado. El snippet puede variar por dispositivo y ancho.',
    },
    { id: 'seo-h1', mode: 'seo', label: 'SEO - H1', idealMin: 20, idealMax: 70, max: 90 },
    { id: 'instagram-caption', mode: 'social', label: 'Instagram - Leyenda', idealMin: 80, idealMax: 400, max: 2200 },
    { id: 'x-post', mode: 'social', label: 'X/Twitter - Post', idealMin: 40, idealMax: 240, max: 280 },
    { id: 'youtube-description', mode: 'social', label: 'YouTube - Descripción', idealMin: 200, idealMax: 1200, max: 5000 },
    { id: 'linkedin-post', mode: 'social', label: 'LinkedIn - Post', idealMin: 150, idealMax: 900, max: 3000 },
    { id: 'whatsapp-message', mode: 'social', label: 'WhatsApp - Mensaje', idealMin: 60, idealMax: 600, max: 4096 },
    { id: 'sms', mode: 'social', label: 'SMS', idealMin: 40, idealMax: 140, max: 160 },
  ],
  zh: [
    { id: 'general', mode: 'simple', label: 'General' },
    { id: 'seo-title', mode: 'seo', label: 'SEO - Title tag', idealMin: 40, idealMax: 60, max: 70 },
    {
      id: 'seo-meta-description',
      mode: 'seo',
      label: 'SEO - Meta description',
      idealMin: 120,
      idealMax: 155,
      max: 170,
      note: 'Approximate range. Snippet can vary by device and width.',
    },
    { id: 'seo-h1', mode: 'seo', label: 'SEO - H1', idealMin: 20, idealMax: 70, max: 90 },
    { id: 'instagram-caption', mode: 'social', label: 'Instagram - Caption', idealMin: 80, idealMax: 400, max: 2200 },
    { id: 'x-post', mode: 'social', label: 'X/Twitter - Post', idealMin: 40, idealMax: 240, max: 280 },
    { id: 'youtube-description', mode: 'social', label: 'YouTube - Description', idealMin: 200, idealMax: 1200, max: 5000 },
    { id: 'linkedin-post', mode: 'social', label: 'LinkedIn - Post', idealMin: 150, idealMax: 900, max: 3000 },
    { id: 'whatsapp-message', mode: 'social', label: 'WhatsApp - Message', idealMin: 60, idealMax: 600, max: 4096 },
    { id: 'sms', mode: 'social', label: 'SMS', idealMin: 40, idealMax: 140, max: 160 },
  ],
};

const modesByLocale: Localized< Array<{ id: CharacterCounterMode; label: string }>> = {
  'pt-br': [
    { id: 'simple', label: 'Simples' },
    { id: 'advanced', label: 'Avançado' },
    { id: 'programming', label: 'Programação' },
    { id: 'seo', label: 'SEO' },
    { id: 'social', label: 'Redes sociais' },
    { id: 'writing', label: 'Redação' },
  ],
  en: [
    { id: 'simple', label: 'Simple' },
    { id: 'advanced', label: 'Advanced' },
    { id: 'programming', label: 'Programming' },
    { id: 'seo', label: 'SEO' },
    { id: 'social', label: 'Social media' },
    { id: 'writing', label: 'Writing' },
  ],
  es: [
    { id: 'simple', label: 'Simple' },
    { id: 'advanced', label: 'Avanzado' },
    { id: 'programming', label: 'Programación' },
    { id: 'seo', label: 'SEO' },
    { id: 'social', label: 'Redes sociales' },
    { id: 'writing', label: 'Redacción' },
  ],
  zh: [
    { id: 'simple', label: 'Simple' },
    { id: 'advanced', label: 'Advanced' },
    { id: 'programming', label: 'Programming' },
    { id: 'seo', label: 'SEO' },
    { id: 'social', label: 'Social media' },
    { id: 'writing', label: 'Writing' },
  ],
};

export const getCharacterCounterContent = (locale: AppLocale): CharacterCounterLocaleContent =>
  pickLocale(contentByLocale, locale);

export const getCharacterCounterUiCopy = (locale: AppLocale): CharacterCounterUiCopy =>
  pickLocale(uiByLocale, locale);

export const getCharacterCounterPresets = (locale: AppLocale): CharacterCounterPreset[] =>
  pickLocale(presetsByLocale, locale);

export const getCharacterCounterModes = (locale: AppLocale): Array<{ id: CharacterCounterMode; label: string }> =>
  pickLocale(modesByLocale, locale);

export const characterCounterIntro = contentByLocale['pt-br'].intro;
export const characterCounterFaq = contentByLocale['pt-br'].faq;
export const characterCounterContentBlocks = contentByLocale['pt-br'].contentBlocks;
