import type { Localized } from '@/lib/i18n/config';
import type { ToolCategoryFilter, ToolGameFilter } from '@/lib/tools/catalog';

type CatalogLabels = {
  category: Record<ToolCategoryFilter, string>;
  game: Record<ToolGameFilter, string>;
  section: { technical: string; gaming: string; utility: string };
  categoryGroup: string;
  gameGroup: string;
  newTools: string;
  newBadge: string;
  clearFilters: string;
};

export const catalogLabels: Localized<CatalogLabels> = {
  'pt-br': {
    category: { all: 'Todas', technical: 'Técnicas', gaming: 'Jogos', utility: 'Dia a dia', crypto: 'Cripto e Pix', dev: 'Programação', documents: 'Vídeo, áudio e arquivos' },
    game: { all: 'Todos os jogos', cs2: 'Counter-Strike 2', gta: 'GTA', other: 'Outros jogos' },
    section: { technical: 'Ferramentas técnicas', gaming: 'Ferramentas para jogos', utility: 'Ferramentas do dia a dia' },
    categoryGroup: 'Filtrar por categoria',
    gameGroup: 'Filtrar por jogo',
    newTools: 'Novas ferramentas',
    newBadge: 'Nova',
    clearFilters: 'Limpar filtros',
  },
  en: {
    category: { all: 'All', technical: 'Technical', gaming: 'Gaming', utility: 'Everyday', crypto: 'Crypto and Pix', dev: 'Coding', documents: 'Video, audio and files' },
    game: { all: 'All games', cs2: 'Counter-Strike 2', gta: 'GTA', other: 'Other games' },
    section: { technical: 'Technical tools', gaming: 'Tools for games', utility: 'Everyday tools' },
    categoryGroup: 'Filter by category',
    gameGroup: 'Filter by game',
    newTools: 'New tools',
    newBadge: 'New',
    clearFilters: 'Clear filters',
  },
  es: {
    category: { all: 'Todas', technical: 'Técnicas', gaming: 'Juegos', utility: 'Día a día', crypto: 'Cripto y Pix', dev: 'Programación', documents: 'Video, audio y archivos' },
    game: { all: 'Todos los juegos', cs2: 'Counter-Strike 2', gta: 'GTA', other: 'Otros juegos' },
    section: { technical: 'Herramientas técnicas', gaming: 'Herramientas para juegos', utility: 'Herramientas para el día a día' },
    categoryGroup: 'Filtrar por categoría',
    gameGroup: 'Filtrar por juego',
    newTools: 'Herramientas nuevas',
    newBadge: 'Nueva',
    clearFilters: 'Quitar filtros',
  },
  zh: {
    category: { all: '全部', technical: '技术', gaming: '游戏', utility: '日常', crypto: '加密货币与 Pix', dev: '编程', documents: '视频、音频和文件' },
    game: { all: '全部游戏', cs2: 'Counter-Strike 2', gta: 'GTA', other: '其他游戏' },
    section: { technical: '技术工具', gaming: '游戏工具', utility: '日常工具' },
    categoryGroup: '按类别筛选',
    gameGroup: '按游戏筛选',
    newTools: '新工具',
    newBadge: '新',
    clearFilters: '清除筛选',
  },
  fr: {
    category: { all: 'Tous', technical: 'Technique', gaming: 'Jeux', utility: 'Quotidien', crypto: 'Crypto et Pix', dev: 'Code', documents: 'Vidéo, audio et fichiers' },
    game: { all: 'Tous les jeux', cs2: 'Counter-Strike 2', gta: 'GTA', other: 'Autres jeux' },
    section: { technical: 'Outils techniques', gaming: 'Outils pour les jeux', utility: 'Outils du quotidien' },
    categoryGroup: 'Filtrer par catégorie',
    gameGroup: 'Filtrer par jeu',
    newTools: 'Nouveaux outils',
    newBadge: 'Nouveau',
    clearFilters: 'Effacer les filtres',
  },
};
