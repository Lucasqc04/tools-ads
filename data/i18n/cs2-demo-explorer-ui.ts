import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';

export interface Cs2DemoExplorerCopy {
  title: string;
  intro: string;
  searchPrivacy: string;
  queryLabel: string;
  queryPlaceholder: string;
  searchKindLabel: string;
  kinds: { player: string; team: string; tournament: string };
  searchButton: string;
  searching: string;
  minChars: string;
  queryTooLong: string;
  faceitReady: string;
  faceitUnavailable: string;
  noResults: string;
  searchError: string;
  rateLimited: string;
  noMatches: string;
  noTournaments: string;
  loadMatches: string;
  loadTournaments: string;
  loading: string;
  matchesHeading: string;
  tournamentsHeading: string;
  matchDetails: string;
  event: string;
  score: string;
  region: string;
  played: string;
  demos: string;
  demosAvailable: string;
  demosUnavailable: string;
  demosUnknown: string;
  openSource: string;
  favorite: string;
  unfavorite: string;
  favoritesHeading: string;
  emptyFavorites: string;
  collectionsHeading: string;
  collectionNameLabel: string;
  collectionNamePlaceholder: string;
  createCollection: string;
  renameCollection: string;
  selectCollection: string;
  noCollections: string;
  addToCollection: string;
  removeFromCollection: string;
  deleteCollection: string;
  confirmDeleteCollection: string;
  exportCollections: string;
  importCollections: string;
  collectionCreated: string;
  collectionUpdated: string;
  collectionDeleted: string;
  collectionImported: string;
  collectionImportError: string;
  emptyCollection: string;
  localImportTitle: string;
  localImportHint: string;
  importFile: string;
  manualDownload: string;
  hltvManual: string;
  unsupportedUrl: string;
  openFaceitProfile: string;
  sourceFaceit: string;
  sourceHltv: string;
  nextPage: string;
  previousPage: string;
  pageNumber: string;
  providerName: string;
}

const ptBr: Cs2DemoExplorerCopy = {
  title: 'Explorar partidas',
  intro: 'Busque jogadores, equipes e torneios da FACEIT e confira partidas com dados publicados pela plataforma.',
  searchPrivacy: 'A busca opcional consulta metadados públicos da FACEIT com o termo digitado. Um identificador temporário da conexão limita excessos. Demos e análises ficam no dispositivo.',
  queryLabel: 'Jogador, equipe, torneio ou link de partida',
  queryPlaceholder: 'Ex.: FalleN, FURIA ou link de partida FACEIT',
  searchKindLabel: 'Pesquisar por',
  kinds: { player: 'Jogador', team: 'Equipe', tournament: 'Torneio' },
  searchButton: 'Pesquisar',
  searching: 'Pesquisando…',
  minChars: 'Digite pelo menos 2 caracteres.',
  queryTooLong: 'Use até 80 caracteres para pesquisar nomes.',
  faceitReady: 'Pesquisa oficial da FACEIT disponível. O download de demos ainda depende de autorização própria.',
  faceitUnavailable: 'A busca da FACEIT está indisponível agora. Você ainda pode importar demos do seu dispositivo.',
  noResults: 'Nenhum resultado nesta fonte para essa pesquisa.',
  searchError: 'Não foi possível concluir a pesquisa. Tente novamente ou importe um arquivo local.',
  rateLimited: 'O limite temporário de pesquisas foi atingido. Aguarde e tente novamente.',
  noMatches: 'Não há partidas disponíveis nesta lista.',
  noTournaments: 'Esta equipe ainda não tem torneios listados pela FACEIT.',
  loadMatches: 'Ver partidas',
  loadTournaments: 'Ver torneios',
  loading: 'Carregando…',
  matchesHeading: 'Partidas da FACEIT',
  tournamentsHeading: 'Torneios da equipe',
  matchDetails: 'Ver detalhes da partida',
  event: 'Torneio',
  score: 'Placar',
  region: 'Região',
  played: 'Data',
  demos: 'Demos',
  demosAvailable: 'A fonte informa demo disponível',
  demosUnavailable: 'A fonte não informa uma demo para esta partida',
  demosUnknown: 'Disponibilidade da demo não informada',
  openSource: 'Abrir partida na FACEIT',
  favorite: 'Favoritar',
  unfavorite: 'Remover dos favoritos',
  favoritesHeading: 'Partidas favoritas',
  emptyFavorites: 'As partidas que você favoritar aparecerão aqui, salvas neste navegador.',
  collectionsHeading: 'Coleções locais',
  collectionNameLabel: 'Nome da coleção',
  collectionNamePlaceholder: 'Ex.: Estudo de Mirage',
  createCollection: 'Criar coleção',
  renameCollection: 'Renomear',
  selectCollection: 'Coleção ativa',
  noCollections: 'Crie uma coleção para guardar partidas que deseja estudar.',
  addToCollection: 'Adicionar à coleção',
  removeFromCollection: 'Remover da coleção',
  deleteCollection: 'Excluir coleção',
  confirmDeleteCollection: 'Excluir esta coleção local?',
  exportCollections: 'Exportar',
  importCollections: 'Importar',
  collectionCreated: 'Coleção criada neste navegador.',
  collectionUpdated: 'Coleção atualizada.',
  collectionDeleted: 'Coleção excluída.',
  collectionImported: 'Coleções importadas neste navegador.',
  collectionImportError: 'Não foi possível importar este arquivo de coleções.',
  emptyCollection: 'Adicione partidas a esta coleção pelos resultados da pesquisa.',
  localImportTitle: 'Importar uma demo',
  localImportHint: 'Se o download direto não estiver disponível, baixe o arquivo na fonte original e abra o .dem aqui.',
  importFile: 'Escolher arquivo .dem',
  manualDownload: 'Se a demo estiver disponível, baixe-a pela página oficial da partida. O arquivo não passa pelo Tools.',
  hltvManual: 'Links da HLTV são abertos manualmente; consultas automáticas a essa fonte estão desativadas.',
  unsupportedUrl: 'Este link não será consultado pelo servidor. Use uma pesquisa por nome ou abra a fonte original manualmente.',
  openFaceitProfile: 'Abrir perfil na FACEIT',
  sourceFaceit: 'FACEIT',
  sourceHltv: 'HLTV',
  nextPage: 'Próxima página',
  previousPage: 'Página anterior',
  pageNumber: 'Página',
  providerName: 'Fonte de metadados',
};

const en: Cs2DemoExplorerCopy = {
  title: 'Explore matches',
  intro: 'Search FACEIT players, teams, and tournaments, then review match data published by the platform.',
  searchPrivacy: 'Optional search sends the entered term to FACEIT to find public metadata. A temporary connection identifier limits excessive requests. Demos and analysis stay on your device.',
  queryLabel: 'Player, team, tournament, or match link',
  queryPlaceholder: 'For example: FalleN, FURIA, or a FACEIT match link',
  searchKindLabel: 'Search by',
  kinds: { player: 'Player', team: 'Team', tournament: 'Tournament' },
  searchButton: 'Search',
  searching: 'Searching…',
  minChars: 'Enter at least 2 characters.',
  queryTooLong: 'Use up to 80 characters to search names.',
  faceitReady: 'Official FACEIT search is available. Demo downloads still need separate authorization.',
  faceitUnavailable: 'FACEIT search is unavailable right now. You can still import demos from your device.',
  noResults: 'This source returned no results for that search.',
  searchError: 'The search could not be completed. Try again or import a local file.',
  rateLimited: 'The temporary search limit was reached. Wait a moment and try again.',
  noMatches: 'There are no matches in this list.',
  noTournaments: 'FACEIT has no listed tournaments for this team.',
  loadMatches: 'View matches',
  loadTournaments: 'View tournaments',
  loading: 'Loading…',
  matchesHeading: 'FACEIT matches',
  tournamentsHeading: 'Team tournaments',
  matchDetails: 'View match details',
  event: 'Tournament',
  score: 'Score',
  region: 'Region',
  played: 'Date',
  demos: 'Demos',
  demosAvailable: 'The source reports a demo',
  demosUnavailable: 'The source reports no demo for this match',
  demosUnknown: 'Demo availability was not provided',
  openSource: 'Open match on FACEIT',
  favorite: 'Add favorite',
  unfavorite: 'Remove favorite',
  favoritesHeading: 'Favorite matches',
  emptyFavorites: 'Matches you favorite appear here, saved in this browser.',
  collectionsHeading: 'Local collections',
  collectionNameLabel: 'Collection name',
  collectionNamePlaceholder: 'For example: Mirage study',
  createCollection: 'Create collection',
  renameCollection: 'Rename',
  selectCollection: 'Active collection',
  noCollections: 'Create a collection to group matches you want to review.',
  addToCollection: 'Add to collection',
  removeFromCollection: 'Remove from collection',
  deleteCollection: 'Delete collection',
  confirmDeleteCollection: 'Delete this local collection?',
  exportCollections: 'Export',
  importCollections: 'Import',
  collectionCreated: 'Collection saved in this browser.',
  collectionUpdated: 'Collection updated.',
  collectionDeleted: 'Collection deleted.',
  collectionImported: 'Collections imported in this browser.',
  collectionImportError: 'This collection file could not be imported.',
  emptyCollection: 'Add matches to this collection from search results.',
  localImportTitle: 'Import a demo',
  localImportHint: 'If direct download is unavailable, download the file from its original source and open the .dem here.',
  importFile: 'Choose .dem file',
  manualDownload: 'If a demo is available, download it from the official match page. The file never passes through Tools.',
  hltvManual: 'HLTV links open manually; automated queries to this source are disabled.',
  unsupportedUrl: 'The server will not fetch this link. Search by name or open the original source manually.',
  openFaceitProfile: 'Open FACEIT profile',
  sourceFaceit: 'FACEIT',
  sourceHltv: 'HLTV',
  nextPage: 'Next page',
  previousPage: 'Previous page',
  pageNumber: 'Page',
  providerName: 'Metadata source',
};

const es: Cs2DemoExplorerCopy = {
  title: 'Explorar partidas',
  intro: 'Busca jugadores, equipos y torneos de FACEIT y consulta los datos de partidas publicados por la plataforma.',
  searchPrivacy: 'La búsqueda opcional consulta metadatos públicos de FACEIT con el término escrito. Un identificador temporal de conexión limita excesos. Los archivos y el análisis permanecen en tu dispositivo.',
  queryLabel: 'Jugador, equipo, torneo o enlace de partida',
  queryPlaceholder: 'Ej.: FalleN, FURIA o un enlace de partida de FACEIT',
  searchKindLabel: 'Buscar por',
  kinds: { player: 'Jugador', team: 'Equipo', tournament: 'Torneo' },
  searchButton: 'Buscar',
  searching: 'Buscando…',
  minChars: 'Escribe al menos 2 caracteres.',
  queryTooLong: 'Usa hasta 80 caracteres para buscar nombres.',
  faceitReady: 'La búsqueda oficial de FACEIT está disponible. Las descargas requieren una autorización aparte.',
  faceitUnavailable: 'La búsqueda de FACEIT no está disponible ahora. Aún puedes importar demos de tu dispositivo.',
  noResults: 'Esta fuente no encontró resultados para esa búsqueda.',
  searchError: 'No se pudo completar la búsqueda. Inténtalo de nuevo o importa un archivo local.',
  rateLimited: 'Se alcanzó el límite temporal de búsquedas. Espera y vuelve a intentarlo.',
  noMatches: 'No hay partidas disponibles en está lista.',
  noTournaments: 'FACEIT no tiene torneos listados para este equipo.',
  loadMatches: 'Ver partidas',
  loadTournaments: 'Ver torneos',
  loading: 'Cargando…',
  matchesHeading: 'Partidas de FACEIT',
  tournamentsHeading: 'Torneos del equipo',
  matchDetails: 'Ver detalles de la partida',
  event: 'Torneo',
  score: 'Marcador',
  region: 'Región',
  played: 'Fecha',
  demos: 'Demos',
  demosAvailable: 'La fuente indica que hay una demo',
  demosUnavailable: 'La fuente no indica una demo para esta partida',
  demosUnknown: 'La disponibilidad de la demo no está indicada',
  openSource: 'Abrir partida en FACEIT',
  favorite: 'Añadir a favoritos',
  unfavorite: 'Quitar de favoritos',
  favoritesHeading: 'Partidas favoritas',
  emptyFavorites: 'Las partidas favoritas aparecen aquí, guardadas en este navegador.',
  collectionsHeading: 'Colecciones locales',
  collectionNameLabel: 'Nombre de la colección',
  collectionNamePlaceholder: 'Ej.: Estudio de Mirage',
  createCollection: 'Crear colección',
  renameCollection: 'Renombrar',
  selectCollection: 'Colección activa',
  noCollections: 'Crea una colección para agrupar partidas que quieras revisar.',
  addToCollection: 'Añadir a la colección',
  removeFromCollection: 'Quitar de la colección',
  deleteCollection: 'Eliminar colección',
  confirmDeleteCollection: '¿Eliminar esta colección local?',
  exportCollections: 'Exportar',
  importCollections: 'Importar',
  collectionCreated: 'Colección guardada en este navegador.',
  collectionUpdated: 'Colección actualizada.',
  collectionDeleted: 'Colección eliminada.',
  collectionImported: 'Colecciones importadas en este navegador.',
  collectionImportError: 'No se pudo importar este archivo de colecciones.',
  emptyCollection: 'Añade partidas a esta colección desde los resultados.',
  localImportTitle: 'Importar una demo',
  localImportHint: 'Si no hay descarga directa, descarga el archivo desde la fuente original y abre aquí el .dem.',
  importFile: 'Elegir archivo .dem',
  manualDownload: 'Si hay una demo disponible, descárgala desde la página oficial de la partida. El archivo no pasa por Tools.',
  hltvManual: 'Los enlaces de HLTV se abren manualmente; las consultas automáticas están desactivadas.',
  unsupportedUrl: 'El servidor no consultará este enlace. Busca por nombre o abre la fuente original manualmente.',
  openFaceitProfile: 'Abrir perfil en FACEIT',
  sourceFaceit: 'FACEIT',
  sourceHltv: 'HLTV',
  nextPage: 'Página siguiente',
  previousPage: 'Página anterior',
  pageNumber: 'Página',
  providerName: 'Fuente de metadatos',
};

const zh: Cs2DemoExplorerCopy = {
  title: '探索比赛',
  intro: '搜索 FACEIT 玩家、队伍和赛事，并查看平台公开的比赛数据。',
  searchPrivacy: '可选搜索会将输入的关键词发送给 FACEIT，以查找公开元数据。临时连接标识用于限制过量请求。Demo 和分析数据保留在你的设备上。',
  queryLabel: '玩家、队伍、赛事或比赛链接',
  queryPlaceholder: '例如：FalleN、FURIA 或 FACEIT 比赛链接',
  searchKindLabel: '搜索类型', kinds: { player: '玩家', team: '队伍', tournament: '赛事' },
  searchButton: '搜索', searching: '正在搜索…', minChars: '请输入至少 2 个字符。', queryTooLong: '搜索名称最多可输入 80 个字符。',
  faceitReady: 'FACEIT 官方搜索可用。下载 demo 仍需单独授权。', faceitUnavailable: 'FACEIT 搜索暂不可用。你仍可从设备导入 demo。',
  noResults: '此来源没有返回匹配结果。', searchError: '搜索失败。请重试或导入本地文件。', rateLimited: '已达到临时搜索限制，请稍后重试。',
  noMatches: '此列表中没有比赛。', noTournaments: 'FACEIT 未列出此队伍的赛事。', loadMatches: '查看比赛', loadTournaments: '查看赛事', loading: '正在加载…',
  matchesHeading: 'FACEIT 比赛', tournamentsHeading: '队伍赛事', matchDetails: '查看比赛详情', event: '赛事', score: '比分', region: '地区', played: '日期', demos: 'Demo',
  demosAvailable: '来源显示此比赛有 demo', demosUnavailable: '来源显示此比赛没有 demo', demosUnknown: '来源未提供 demo 可用性信息', openSource: '在 FACEIT 打开比赛',
  favorite: '加入收藏', unfavorite: '取消收藏', favoritesHeading: '收藏的比赛', emptyFavorites: '收藏的比赛会保存在此浏览器并显示在这里。',
  collectionsHeading: '本地合集', collectionNameLabel: '合集名称', collectionNamePlaceholder: '例如：Mirage 复盘', createCollection: '创建合集', renameCollection: '重命名', selectCollection: '当前合集',
  noCollections: '创建合集以整理需要复盘的比赛。', addToCollection: '添加到合集', removeFromCollection: '从合集移除', deleteCollection: '删除合集', confirmDeleteCollection: '要删除此本地合集吗？',
  exportCollections: '导出', importCollections: '导入', collectionCreated: '合集已保存在此浏览器。', collectionUpdated: '合集已更新。', collectionDeleted: '合集已删除。', collectionImported: '合集已导入此浏览器。', collectionImportError: '无法导入此合集文件。', emptyCollection: '从搜索结果向此合集添加比赛。',
  localImportTitle: '导入 demo', localImportHint: '如果无法直接下载，请从原始来源下载文件，再在此打开 .dem。', importFile: '选择 .dem 文件',
  manualDownload: '如果有可用 demo，请从官方比赛页面下载。文件不会经过 Tools。', hltvManual: 'HLTV 链接需手动打开；此来源的自动查询已关闭。', unsupportedUrl: '服务器不会获取此链接。请按名称搜索，或手动打开原始来源。',
  openFaceitProfile: '打开 FACEIT 个人资料', sourceFaceit: 'FACEIT', sourceHltv: 'HLTV', nextPage: '下一页', previousPage: '上一页', pageNumber: '页码', providerName: '元数据来源',
};

const byLocale: Localized< Cs2DemoExplorerCopy> = { 'pt-br': ptBr, en, es, zh };

export const getCs2DemoExplorerCopy = (locale: AppLocale): Cs2DemoExplorerCopy => pickLocale(byLocale, locale);
