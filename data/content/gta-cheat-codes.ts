import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';
import type { ContentBlock, FaqItem } from '@/types/content';

export type GtaCheatsUiCopy = {
  searchLabel: string;
  searchPlaceholder: string;
  gameLabel: string;
  categoryLabel: string;
  platformLabel: string;
  gameAll: string;
  categoryAll: string;
  platformAll: string;
  copyButton: string;
  copiedButton: string;
  showMoreButton: string;
  resultCount: string;
  noResults: string;
  warningTitle: string;
  warningBody: string;
  noteLabel: string;
  needsValidationLabel: string;
  categoryValues: Record<string, string>;
  gameValues: Record<string, string>;
  platformValues: Record<string, string>;
};

export type GtaCheatsLocaleContent = {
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
  ui: GtaCheatsUiCopy;
};

const uiByLocale: Localized< GtaCheatsUiCopy> = {
  'pt-br': {
    searchLabel: 'Buscar código',
    searchPlaceholder: 'Ex.: tanque, helicóptero, polícia, vida, armas, clima',
    gameLabel: 'Jogo',
    categoryLabel: 'Categoria',
    platformLabel: 'Plataforma',
    gameAll: 'Todos os jogos',
    categoryAll: 'Todas as categorias',
    platformAll: 'Todas as plataformas',
    copyButton: 'Copiar código',
    copiedButton: 'Copiado',
    showMoreButton: 'Carregar mais códigos',
    resultCount: 'resultado(s)',
    noResults: 'Nenhum código encontrado com esses filtros.',
    warningTitle: 'Aviso de uso',
    warningBody:
      'Cheats são para single-player/story mode. Em geral, podem desativar conquistas/troféus na sessão e não funcionam no GTA Online.',
    noteLabel: 'Observação',
    needsValidationLabel: 'Revisão recomendada',
    categoryValues: {
      armas: 'Armas',
      'vida-armadura': 'Vida/Armadura',
      policia: 'Polícia',
      veiculos: 'Veículos',
      'spawn-veiculos': 'Spawn de veículos',
      clima: 'Clima',
      mundo: 'Mundo',
      npc: 'NPC/Pedestres',
      skins: 'Skins',
      tema: 'Tema',
      movimento: 'Movimento',
      combate: 'Combate',
      dinheiro: 'Dinheiro',
      habilidade: 'Habilidade',
      equipamento: 'Equipamento',
      player: 'Player',
      musica: 'Música',
      episodes: 'Episodes',
    },
    gameValues: {
      'gta-san-andreas': 'GTA San Andreas',
      'gta-v': 'GTA V',
      'gta-iv': 'GTA IV',
      'gta-iii': 'GTA III',
      'gta-vice-city': 'GTA Vice City',
    },
    platformValues: {
      all: 'Todas',
      pc: 'PC',
      phone: 'Telefone',
      playstation: 'PlayStation',
      xbox: 'Xbox',
      switch: 'Switch',
    },
  },
  en: {
    searchLabel: 'Search cheat code',
    searchPlaceholder: 'e.g. tank, helicopter, police, health, weapons, weather',
    gameLabel: 'Game',
    categoryLabel: 'Category',
    platformLabel: 'Platform',
    gameAll: 'All games',
    categoryAll: 'All categories',
    platformAll: 'All platforms',
    copyButton: 'Copy code',
    copiedButton: 'Copied',
    showMoreButton: 'Load more codes',
    resultCount: 'result(s)',
    noResults: 'No cheat codes found for the selected filters.',
    warningTitle: 'Usage warning',
    warningBody:
      'Cheats are for single-player/story mode. They can disable achievements/trophies in-session and do not work in GTA Online.',
    noteLabel: 'Note',
    needsValidationLabel: 'Validation recommended',
    categoryValues: {
      armas: 'Weapons',
      'vida-armadura': 'Health/Armor',
      policia: 'Police',
      veiculos: 'Vehicles',
      'spawn-veiculos': 'Vehicle spawn',
      clima: 'Weather',
      mundo: 'World',
      npc: 'NPC/Pedestrians',
      skins: 'Skins',
      tema: 'Theme',
      movimento: 'Movement',
      combate: 'Combat',
      dinheiro: 'Money',
      habilidade: 'Ability',
      equipamento: 'Equipment',
      player: 'Player',
      musica: 'Music',
      episodes: 'Episodes',
    },
    gameValues: {
      'gta-san-andreas': 'GTA San Andreas',
      'gta-v': 'GTA V',
      'gta-iv': 'GTA IV',
      'gta-iii': 'GTA III',
      'gta-vice-city': 'GTA Vice City',
    },
    platformValues: {
      all: 'All',
      pc: 'PC',
      phone: 'Phone',
      playstation: 'PlayStation',
      xbox: 'Xbox',
      switch: 'Switch',
    },
  },
  es: {
    searchLabel: 'Buscar código',
    searchPlaceholder: 'Ej.: tanque, helicoptero, policia, vida, armas, clima',
    gameLabel: 'Juego',
    categoryLabel: 'Categoría',
    platformLabel: 'Plataforma',
    gameAll: 'Todos los juegos',
    categoryAll: 'Todas las categorías',
    platformAll: 'Todas las plataformas',
    copyButton: 'Copiar código',
    copiedButton: 'Copiado',
    showMoreButton: 'Cargar más códigos',
    resultCount: 'resultado(s)',
    noResults: 'No se encontraron códigos con esos filtros.',
    warningTitle: 'Aviso de uso',
    warningBody:
      'Los cheats son para single-player/story mode. Pueden desactivar logros/trofeos en la sesión y no funcionan en GTA Online.',
    noteLabel: 'Nota',
    needsValidationLabel: 'Validación recomendada',
    categoryValues: {
      armas: 'Armas',
      'vida-armadura': 'Vida/Armadura',
      policia: 'Policia',
      veiculos: 'Vehiculos',
      'spawn-veiculos': 'Generar vehiculos',
      clima: 'Clima',
      mundo: 'Mundo',
      npc: 'NPC/Peatones',
      skins: 'Skins',
      tema: 'Tema',
      movimento: 'Movimiento',
      combate: 'Combate',
      dinheiro: 'Dinero',
      habilidade: 'Habilidad',
      equipamento: 'Equipo',
      player: 'Jugador',
      musica: 'Música',
      episodes: 'Episodes',
    },
    gameValues: {
      'gta-san-andreas': 'GTA San Andreas',
      'gta-v': 'GTA V',
      'gta-iv': 'GTA IV',
      'gta-iii': 'GTA III',
      'gta-vice-city': 'GTA Vice City',
    },
    platformValues: {
      all: 'Todas',
      pc: 'PC',
      phone: 'Teléfono',
      playstation: 'PlayStation',
      xbox: 'Xbox',
      switch: 'Switch',
    },
  },
  zh: {
    searchLabel: 'Search cheat code',
    searchPlaceholder: 'e.g. tank, helicopter, police, health, weapons, weather',
    gameLabel: 'Game',
    categoryLabel: 'Category',
    platformLabel: 'Platform',
    gameAll: 'All games',
    categoryAll: 'All categories',
    platformAll: 'All platforms',
    copyButton: 'Copy code',
    copiedButton: 'Copied',
    showMoreButton: 'Load more codes',
    resultCount: 'result(s)',
    noResults: 'No cheat codes found for the selected filters.',
    warningTitle: 'Usage warning',
    warningBody:
      'Cheats are for single-player/story mode. They can disable achievements/trophies in-session and do not work in GTA Online.',
    noteLabel: 'Note',
    needsValidationLabel: 'Validation recommended',
    categoryValues: {
      armas: 'Weapons',
      'vida-armadura': 'Health/Armor',
      policia: 'Police',
      veiculos: 'Vehicles',
      'spawn-veiculos': 'Vehicle spawn',
      clima: 'Weather',
      mundo: 'World',
      npc: 'NPC/Pedestrians',
      skins: 'Skins',
      tema: 'Theme',
      movimento: 'Movement',
      combate: 'Combat',
      dinheiro: 'Money',
      habilidade: 'Ability',
      equipamento: 'Equipment',
      player: 'Player',
      musica: 'Music',
      episodes: 'Episodes',
    },
    gameValues: {
      'gta-san-andreas': 'GTA San Andreas',
      'gta-v': 'GTA V',
      'gta-iv': 'GTA IV',
      'gta-iii': 'GTA III',
      'gta-vice-city': 'GTA Vice City',
    },
    platformValues: {
      all: 'All',
      pc: 'PC',
      phone: 'Phone',
      playstation: 'PlayStation',
      xbox: 'Xbox',
      switch: 'Switch',
    },
  },
};

const contentByLocale: Localized< GtaCheatsLocaleContent> = {
  'pt-br': {
    name: 'Códigos GTA (San Andreas, V, IV, III e Vice City)',
    shortDescription:
      'Busque e copie códigos GTA por jogo, categoria e plataforma, com busca em português, inglês e espanhol.',
    primaryKeyword: 'códigos gta',
    secondaryKeywords: [
      'códigos gta san andreas',
      'códigos gta 5',
      'gta cheat codes',
      'códigos armas gta',
      'códigos tanque gta',
    ],
    searchIntent:
      'Usuários que querem achar e copiar rapidamente cheats de GTA por jogo e intenção (carro, tanque, helicóptero, polícia, vida, armas e clima).',
    seoTitle: 'Códigos GTA: San Andreas, GTA 5, GTA 4, GTA 3 e Vice City',
    seoDescription:
      'Copie códigos GTA por jogo com busca inteligente, filtros por categoria/plataforma e avisos de compatibilidade para single-player.',
    h1: 'Códigos GTA por jogo, categoria e plataforma',
    intro:
      'Encontre códigos para GTA San Andreas, GTA V, GTA IV, GTA III e GTA Vice City. Filtre por categoria, busque por termos comuns e copie o código certo em segundos.',
    contentBlocks: [
      {
        title: 'Como usar a lista de cheats de GTA',
        paragraphs: [
          'A página foi montada para buscas reais: carro, tanque, helicóptero, polícia, vida, armas, clima, moto e dinheiro. Em vez de listas longas sem organização, você escolhe jogo, categoria e plataforma antes de copiar.',
          'A base reúne 235 códigos. GTA San Andreas, Vice City e GTA III trazem códigos digitados no teclado do PC; o GTA IV traz números de telefone; o GTA V traz as duas opções. Ainda não há combinações de botões para PlayStation, Xbox ou Switch, então esses filtros não retornam resultados.',
          'Exemplo real: no GTA San Andreas, a entrada de vida e armadura mostra HESOYAM (também listado como INEEDSOMEHELP), que restaura vida e armadura e dá $250.000. Copie o código e digite no jogo, em single-player.',
        ],
      },
      {
        title: 'Single-player only e limites importantes',
        paragraphs: [
          'Cheats são para single-player/story mode. Em geral, podem desativar conquistas/troféus durante a sessão e não funcionam no GTA Online.',
          'Antes de testar sequências de spawn, clima e caos, faça save manual. Assim você consegue experimentar sem comprometer uma run principal.',
        ],
        list: [
          'Não usar no GTA Online.',
          'Pode desativar achievements/troféus na sessão.',
          'Alguns códigos variam por versão/remaster.',
        ],
      },
      {
        title: 'Busca inteligente multi-idioma',
        paragraphs: [
          'O motor de busca normaliza acentos e aceita termos em português, inglês e espanhol no mesmo índice. Também expande sinônimos como carro/car/coche, tanque/tank/rhino e polícia/police.',
          'Isso melhora o encontro de resultados mesmo quando o usuário não sabe o nome exato do cheat ou pesquisa em outro idioma.',
        ],
      },
    ],
    faq: [
      {
        question: 'Esses códigos funcionam no GTA Online?',
        answer: 'Não. A ferramenta é focada em single-player/story mode.',
      },
      {
        question: 'Cheats desativam conquistas?',
        answer:
          'Podem desativar conquistas/troféus na sessão atual. Salve o jogo antes de usar cheats.',
      },
      {
        question: 'A busca entende termos como tanque e helicóptero?',
        answer: 'Sim. A busca ignora acentos e aceita termos em português, inglês e espanhol, com sinônimos como tanque/tank/rhino e helicóptero/helicopter.',
      },
      {
        question: 'Tem códigos para GTA San Andreas, GTA 5, GTA 4, GTA 3 e Vice City?',
        answer: 'Sim. A base cobre os cinco jogos e permite filtrar por jogo. Os códigos de PC e telefone estão disponíveis; combinações de botões de console ainda não foram cadastradas.',
      },
      {
        question: 'A ferramenta é gratuita?',
        answer: 'Sim. O uso é gratuito e sem cadastro.',
      },
    ],
    ui: uiByLocale['pt-br'],
  },
  en: {
    name: 'GTA Cheat Codes (San Andreas, V, IV, III, Vice City)',
    shortDescription:
      'Search and copy GTA cheats by game, category, and platform with multilingual smart matching.',
    primaryKeyword: 'gta cheat codes',
    secondaryKeywords: [
      'gta san andreas cheats',
      'gta 5 cheat codes',
      'gta iv cheats',
      'gta tank cheat',
      'gta weapon cheats',
    ],
    searchIntent:
      'Players who want fast cheat lookup by game and intent terms such as car, tank, helicopter, police, health, and weapons.',
    seoTitle: 'GTA Cheat Codes: San Andreas, GTA 5, GTA 4, GTA 3, Vice City',
    seoDescription:
      'Copy GTA cheat codes with smart search, game/category/platform filters, and clear single-player compatibility warnings.',
    h1: 'GTA cheat codes by game, category, and platform',
    intro:
      'Find cheats for GTA San Andreas, GTA V, GTA IV, GTA III, and GTA Vice City. Filter by category, search with intent terms, and copy the exact code quickly.',
    contentBlocks: [
      {
        title: 'A practical GTA cheat search workflow',
        paragraphs: [
          'The tool is designed for real search behavior. Players usually type intent words like tank, helicopter, police, health, weather, or bike rather than official cheat names.',
          'Instead of forcing one giant list, the interface lets you filter by game, category, and platform first, then run a smart query across multilingual keywords.',
        ],
      },
      {
        title: 'Single-player scope and achievement warning',
        paragraphs: [
          'These cheats are for single-player/story mode. In many cases, enabling cheats can disable achievements or trophies for the current session.',
          'Keep a manual save before testing chaos-heavy or vehicle spawn chains so your main progression remains clean.',
        ],
        list: [
          'No GTA Online support.',
          'Session achievements/trophies may be affected.',
          'Some codes vary by edition/remaster.',
        ],
      },
      {
        title: 'Multilingual search and synonym expansion',
        paragraphs: [
          'The search normalizes accents and matches Portuguese, English, and Spanish terms in one index. It also expands synonyms like car/carro/coche and tank/tanque/rhino.',
          'This reduces false negatives when players search in mixed language terms or with shorthand words.',
        ],
      },
    ],
    faq: [
      {
        question: 'Do these cheats work in GTA Online?',
        answer: 'No. The tool is focused on single-player/story mode only.',
      },
      {
        question: 'Can cheat usage disable achievements?',
        answer:
          'Yes, often for the current play session. Create a manual save before using cheats.',
      },
      {
        question: 'Can I search for terms like tank or helicopter?',
        answer: 'Yes. Smart matching includes multilingual synonyms and intent-based lookup.',
      },
      {
        question: 'Which games are included?',
        answer: 'GTA San Andreas, GTA V, GTA IV, GTA III, and GTA Vice City.',
      },
    ],
    ui: uiByLocale.en,
  },
  es: {
    name: 'Códigos GTA (San Andreas, V, IV, III y Vice City)',
    shortDescription:
      'Busca y copia códigos GTA por juego, categoría y plataforma con búsqueda inteligente multilenguaje.',
    primaryKeyword: 'codigos gta',
    secondaryKeywords: [
      'codigos gta san andreas',
      'codigos gta 5',
      'gta cheat codes',
      'codigos armas gta',
      'codigos tanque gta',
    ],
    searchIntent:
      'Jugadores que necesitan encontrar cheats por juego e intención como coche, tanque, helicóptero, policía, vida y armas.',
    seoTitle: 'Códigos GTA: San Andreas, GTA 5, GTA 4, GTA 3 y Vice City',
    seoDescription:
      'Copia códigos GTA con búsqueda inteligente, filtros por juego/categoria/plataforma y advertencias de compatibilidad para single-player.',
    h1: 'Códigos GTA por juego, categoría y plataforma',
    intro:
      'Encuentra códigos para GTA San Andreas, GTA V, GTA IV, GTA III y GTA Vice City. Filtra por categoría, busca por intención y copia el código correcto en segundos.',
    contentBlocks: [
      {
        title: 'Como usar esta herramienta de cheats GTA',
        paragraphs: [
          'La herramienta esta orientada a consultas reales: coche, tanque, helicóptero, policía, vida, armas, clima, moto y dinero. Así encuentras el código más rápido sin revisar listas caoticas.',
          'La base prioriza códigos de PC y números de teléfono cuando existen. En GTA V y GTA IV esto acelera mucho el flujo para activar cheats en free roam.',
        ],
      },
      {
        title: 'Solo single-player y advertencia de logros',
        paragraphs: [
          'Los cheats son para single-player/story mode. En muchos casos pueden desactivar logros/trofeos en la sesión y no funcionan en GTA Online.',
          'Guarda partida manual antes de probar combinaciones de spawns o caos, para no afectar una progresión importante.',
        ],
        list: [
          'No usar en GTA Online.',
          'Puede afectar logros/trofeos de la sesión.',
          'Algunos códigos cambian por version/remaster.',
        ],
      },
      {
        title: 'Búsqueda inteligente en tres idiomas',
        paragraphs: [
          'El buscador normaliza acentos y acepta portugués, inglés y español en el mismo índice. También expande sinónimos como coche/car/carro y tanque/tank/rhino.',
          'Esto mejora resultados cuando el usuario no recuerda el nombre exacto del cheat o mezcla términos de varios idiomas.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Estos códigos funcionan en GTA Online?',
        answer: 'No. Esta herramienta está enfocada en single-player/story mode.',
      },
      {
        question: '¿Los cheats pueden desactivar logros?',
        answer:
          'Sí, en muchos casos para la sesión actual. Haz guardado manual antes de activar códigos.',
      },
      {
        question: '¿La búsqueda entiende términos como tanque y helicóptero?',
        answer: 'Sí. Incluye sinónimos multilenguaje para encontrar códigos más rápido.',
      },
      {
        question: '¿Qué juegos incluye?',
        answer: 'GTA San Andreas, GTA V, GTA IV, GTA III y GTA Vice City.',
      },
    ],
    ui: uiByLocale.es,
  },
  zh: {
    name: 'GTA Cheat Codes (San Andreas, V, IV, III, Vice City)',
    shortDescription:
      'Search and copy GTA cheats by game, category, and platform with multilingual smart matching.',
    primaryKeyword: 'gta cheat codes',
    secondaryKeywords: [
      'gta san andreas cheats',
      'gta 5 cheat codes',
      'gta iv cheats',
      'gta tank cheat',
      'gta weapon cheats',
    ],
    searchIntent:
      'Players who want fast cheat lookup by game and intent terms such as car, tank, helicopter, police, health, and weapons.',
    seoTitle: 'GTA Cheat Codes: San Andreas, GTA 5, GTA 4, GTA 3, Vice City',
    seoDescription:
      'Copy GTA cheat codes with smart search, game/category/platform filters, and clear single-player compatibility warnings.',
    h1: 'GTA cheat codes by game, category, and platform',
    intro:
      'Find cheats for GTA San Andreas, GTA V, GTA IV, GTA III, and GTA Vice City. Filter by category, search with intent terms, and copy the exact code quickly.',
    contentBlocks: [
      {
        title: 'A practical GTA cheat search workflow',
        paragraphs: [
          'The tool is designed for real search behavior. Players usually type intent words like tank, helicopter, police, health, weather, or bike rather than official cheat names.',
          'Instead of forcing one giant list, the interface lets you filter by game, category, and platform first, then run a smart query across multilingual keywords.',
        ],
      },
      {
        title: 'Single-player scope and achievement warning',
        paragraphs: [
          'These cheats are for single-player/story mode. In many cases, enabling cheats can disable achievements or trophies for the current session.',
          'Keep a manual save before testing chaos-heavy or vehicle spawn chains so your main progression remains clean.',
        ],
        list: [
          'No GTA Online support.',
          'Session achievements/trophies may be affected.',
          'Some codes vary by edition/remaster.',
        ],
      },
      {
        title: 'Multilingual search and synonym expansion',
        paragraphs: [
          'The search normalizes accents and matches Portuguese, English, and Spanish terms in one index. It also expands synonyms like car/carro/coche and tank/tanque/rhino.',
          'This reduces false negatives when players search in mixed language terms or with shorthand words.',
        ],
      },
    ],
    faq: [
      {
        question: 'Do these cheats work in GTA Online?',
        answer: 'No. The tool is focused on single-player/story mode only.',
      },
      {
        question: 'Can cheat usage disable achievements?',
        answer:
          'Yes, often for the current play session. Create a manual save before using cheats.',
      },
      {
        question: 'Can I search for terms like tank or helicopter?',
        answer: 'Yes. Smart matching includes multilingual synonyms and intent-based lookup.',
      },
      {
        question: 'Which games are included?',
        answer: 'GTA San Andreas, GTA V, GTA IV, GTA III, and GTA Vice City.',
      },
    ],
    ui: uiByLocale.en,
  },
};

export const getGtaCheatsContent = (locale: AppLocale): GtaCheatsLocaleContent =>
  pickLocale(contentByLocale, locale);

export const gtaCheatsIntro = contentByLocale['pt-br'].intro;
export const gtaCheatsFaq = contentByLocale['pt-br'].faq;
export const gtaCheatsContentBlocks = contentByLocale['pt-br'].contentBlocks;
