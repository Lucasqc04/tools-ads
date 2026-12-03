import type { AppLocale } from '@/lib/i18n/config';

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
  noMatches: 'No hay partidas disponibles en esta lista.',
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

const byLocale: Record<AppLocale, Cs2DemoExplorerCopy> = { 'pt-br': ptBr, en, es, zh: en };

export const getCs2DemoExplorerCopy = (locale: AppLocale): Cs2DemoExplorerCopy => byLocale[locale];
