import type { ContentBlock, FaqItem } from '@/types/content';
import type { AppLocale } from '@/lib/i18n/config';

export interface Cs2DemoStudioContent {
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
}

export interface Cs2DemoStudioCopy {
  tabs: { library: string; explore: string; replay: string; compare: string; statistics: string; playlists: string; strategy: string };
  roundFinderTitle: string;
  playlistsTitle: string;
  playlistNamePlaceholder: string;
  createPlaylist: string;
  selectPlaylist: string;
  addClip: string;
  clipLength: string;
  clipComment: string;
  playClip: string;
  playPlaylist: string;
  moveClipUp: string;
  moveClipDown: string;
  removeClip: string;
  deletePlaylist: string;
  exportPlaylist: string;
  playlistEmpty: string;
  playlistNoClips: string;
  playlistSaved: string;
  clipAdded: string;
  playlistError: string;
  clipDemoMissing: string;
  strategyNew: string;
  strategyName: string;
  strategyMap: string;
  strategySide: string;
  strategyCT: string;
  strategyT: string;
  strategyPlayer: string;
  strategyRole: string;
  strategyRoles: { entry: string; support: string; lurk: string; awper: string; caller: string };
  strategyPlaceHint: string;
  strategyRouteMode: string;
  strategyFinishRoute: string;
  strategyCancelRoute: string;
  strategyClear: string;
  strategySave: string;
  strategyDelete: string;
  strategyNotes: string;
  strategyDisclaimer: string;
  strategyExport: string;
  strategySaved: string;
  strategyError: string;
  strategyEmpty: string;
  roundFinderHint: string;
  roundSearchLabel: string;
  eventFilterLabel: string;
  allEvents: string;
  noMatchingRounds: string;
  matchingRounds: string;
  shortcutsTitle: string;
  shortcutsHint: string;
  uploadTitle: string;
  uploadHint: string;
  chooseFiles: string;
  supportedFormats: string;
  localProcessing: string;
  storageNote: string;
  libraryTitle: string;
  searchMatches: string;
  emptyLibrary: string;
  emptyLibraryHint: string;
  queueTitle: string;
  queuePaused: string;
  pauseQueue: string;
  resumeQueue: string;
  cancelActive: string;
  removeFromQueue: string;
  moveUp: string;
  moveDown: string;
  retry: string;
  statusQueued: string;
  statusValidating: string;
  statusDecompressing: string;
  statusProcessing: string;
  statusReady: string;
  statusError: string;
  statusCancelled: string;
  errorUnsupportedFormat: string;
  errorTooLarge: string;
  errorInvalidFile: string;
  errorInvalidArchive: string;
  errorEmptyArchive: string;
  errorArchiveTooLarge: string;
  errorDecompressionUnavailable: string;
  errorProcessing: string;
  alreadyImported: string;
  deleteCache: string;
  confirmDelete: string;
  importedOn: string;
  rounds: string;
  players: string;
  duration: string;
  sampleCount: string;
  samplesTruncated: string;
  eventsTruncated: string;
  incompleteParse: string;
  openReplay: string;
  openCompare: string;
  backToLibrary: string;
  replayTitle: string;
  round: string;
  previousRound: string;
  nextRound: string;
  play: string;
  pause: string;
  rewind: string;
  forward: string;
  restart: string;
  playbackSpeed: string;
  activePhase: string;
  timelineTitle: string;
  noEvents: string;
  eventLabels: Record<string, string>;
  compareTitle: string;
  compareHint: string;
  syncLabel: string;
  syncOptions: Record<string, string>;
  syncFallback: string;
  panelEmpty: string;
  placeRound: string;
  panel: string;
  coordinatesTitle: string;
  coordinatesNotice: string;
  radarTitle: string;
  resetMapView: string;
  mapUnsupportedNotice: string;
  mapAssetLoading: string;
  mapAssetFailed: string;
  mapCalibrationNotice: string;
  mapAttribution: string;
  mapFloorNotice: string;
  xAxis: string;
  yAxis: string;
  positionLayer: string;
  trailLayer: string;
  heatmapLayer: string;
  roundOverlay: string;
  drawPath: string;
  drawArrow: string;
  drawingColor: string;
  drawingWidth: string;
  undoDrawing: string;
  drawingHint: string;
  drawingColorBrand: string;
  drawingColorAccent: string;
  exportPng: string;
  imageExportComplete: string;
  imageExportFailed: string;
  exportWebm: string;
  cancelVideoExport: string;
  videoExportNote: string;
  videoExporting: string;
  videoExportComplete: string;
  videoExportCancelled: string;
  videoExportUnsupported: string;
  videoExportFailed: string;
  videoExportRestart: string;
  heatmapSamples: string;
  teamPalette: string;
  paletteDefault: string;
  paletteMonochrome: string;
  ct: string;
  t: string;
  alive: string;
  dead: string;
  scoreboardTitle: string;
  player: string;
  kills: string;
  deaths: string;
  assists: string;
  damage: string;
  headshots: string;
  kdRatio: string;
  adr: string;
  hsPercent: string;
  killsPerRound: string;
  openingKills: string;
  utilityDamage: string;
  flashed: string;
  teamScore: string;
  statsMethodology: string;
  noteTitle: string;
  notePlaceholder: string;
  noteBodyPlaceholder: string;
  noteCategory: string;
  addNote: string;
  noNotes: string;
  deleteNote: string;
  noteCategories: Record<Cs2StudioNoteCategory, string>;
  theme: string;
  themeOptions: { light: string; dark: string; system: string };
  exportWorkspace: string;
  importWorkspace: string;
  workspaceImported: string;
  workspaceExported: string;
  workspaceInvalid: string;
  workspaceTooLarge: string;
  noLocalDemos: string;
  unknown: string;
  storageUsed: string;
  close: string;
}

export type Cs2StudioNoteCategory = 'positioning' | 'utility' | 'trade' | 'decision' | 'positive';

const ptBr: Cs2DemoStudioContent = {
  name: 'CS2 Demo Studio',
  shortDescription: 'Leia demos de Counter-Strike 2 no navegador, explore eventos e posições e compare rounds sem enviar partidas para um servidor.',
  primaryKeyword: 'analisador de demo cs2',
  secondaryKeywords: ['visualizador de demo cs2 grátis', 'analisar demo cs2', 'replay de demo cs2 no navegador', 'estatísticas de demo cs2'],
  searchIntent: 'Jogadores e treinadores que querem revisar localmente partidas gravadas do CS2, consultar eventos e comparar o posicionamento entre rounds.',
  seoTitle: 'Analisador de Demo CS2 Grátis | CS2 Demo Studio',
  seoDescription: 'Abra demos .dem do CS2 no navegador, consulte rounds, abates, eventos, estatísticas e posições. O processamento acontece localmente, sem enviar a partida.',
  h1: 'Analise demos de CS2 no navegador',
  intro: 'Revise rounds, eventos, estatísticas e posições de uma demo .dem. O arquivo é processado localmente e não sai do seu dispositivo.',
  contentBlocks: [
    {
      title: 'O que você encontra em uma demo de CS2',
      paragraphs: [
        'Uma demo é a gravação de uma partida que permite rever o andamento do jogo depois que ele termina. Ela pode incluir o mapa, os jogadores, os ticks, os abates, o plant da bomba e outros eventos registrados pelo servidor. O CS2 Demo Studio lê esses dados no navegador e organiza a partida por rounds para facilitar a revisão.',
        'Você pode abrir mais de uma partida, navegar pelos eventos e comparar rounds. Em mapas com radar compatível, sobreponha trajetórias e salve desenhos presos às coordenadas do mapa. Playlists guardam momentos de várias demos; o quadro tático organiza cinco jogadores e rotas planejadas. A tabela calcula K/D, ADR, HS%, abates por round e abates iniciais com dados registrados, sem inventar KAST.',
      ],
    },
    {
      title: 'Como obter e abrir uma demo',
      paragraphs: [
        'No Premier e no competitivo, a gravação costuma ficar disponível no histórico de partidas do CS2 para baixar depois do jogo. Em partidas de FACEIT, use a gravação oferecida pela página da partida. Demos de campeonatos podem ser publicadas pela organizadora ou pela plataforma de transmissão. Baixe somente partidas que você tem autorização para acessar e mantenha uma cópia original caso o arquivo precise ser analisado novamente.',
        'Arraste um ou vários arquivos .dem, .dem.gz, .gz ou .zip para a área de importação. A extração e a leitura acontecem localmente, uma partida por vez, e os dados ficam no armazenamento deste navegador. Ao terminar, escolha um round na biblioteca para acompanhar o replay 2D, os eventos e as posições no mapa.',
        'A importação aceita demos Source 2 de até 512 MiB, incluindo arquivos GZIP e ZIP que contenham demos válidas. BZIP2 e Zstandard ainda não são compatíveis. O limite também se aplica ao tamanho total extraído de um ZIP.',
      ],
    },
    {
      title: 'Privacidade, mapas e limites dos dados',
      paragraphs: [
        'A partida é lida por um Web Worker neste dispositivo. O arquivo, o nome do arquivo, Steam IDs, chat, posições e anotações não são enviados ao servidor. Se você usar a busca opcional, o termo pesquisado passa pelo servidor do Tools e é enviado à Data API oficial da FACEIT para localizar metadados públicos; um identificador temporário da conexão é usado para limitar excessos. Os eventos e amostras resumidas ficam no IndexedDB local; o navegador pode limpar esse armazenamento, então exporte workspaces importantes.',
        'O radar 2D usa desenhos vetoriais licenciados e calibração específica para Mirage, Dust II, Anubis, Inferno, Ancient, Nuke, Cache e Cobblestone. O desenho de Nuke cobre apenas o piso superior; posições do piso inferior são ocultadas. Mapas sem desenho compatível continuam disponíveis como coordenadas X/Y, sem uma calibração presumida. Os parâmetros correspondem aos valores de overview da build CS2 26879581, de 23/11/2026; ainda falta conferir visualmente o resultado com uma demo recente autorizada. Os nomes de callouts não são identificados automaticamente.',
      ],
    },
  ],
  faq: [
    { question: 'O CS2 Demo Studio envia minha demo para um servidor?', answer: 'Não. A leitura é feita localmente em um Web Worker. O arquivo e os dados da partida não são enviados pelo site.' },
    { question: 'Quais arquivos posso abrir?', answer: 'Demos Source 2 .dem, .dem.gz, .gz e arquivos .zip que contenham demos, até 512 MiB. BZIP2 e Zstandard ainda não são compatíveis.' },
    { question: 'Quais mapas têm radar 2D?', answer: 'Mirage, Dust II, Anubis, Inferno, Ancient, Nuke, Cache e Cobblestone. O desenho de Nuke mostra apenas o piso superior. A calibração corresponde aos dados de overview da build CS2 26879581; a revisão com demo autorizada recente ainda está pendente.' },
    { question: 'As partidas ficam salvas depois que fecho a página?', answer: 'Os dados processados ficam no IndexedDB deste navegador. O navegador pode removê-los; para conservar notas e comparação, exporte um workspace .cs2studio.' },
    { question: 'O que é enviado quando pesquiso uma partida?', answer: 'Se você usar a busca opcional, o termo informado é enviado ao servidor do Tools e à Data API oficial da FACEIT para pesquisar metadados. Um identificador temporário da conexão também é usado para limitar excessos. O arquivo da demo nunca é enviado.' },
  ],
};

const en: Cs2DemoStudioContent = {
  name: 'CS2 Demo Studio',
  shortDescription: 'Read Counter-Strike 2 demos in your browser, inspect events and positions, and compare rounds without uploading match files.',
  primaryKeyword: 'cs2 demo viewer',
  secondaryKeywords: ['free cs2 demo analyzer', 'analyze cs2 demo online', 'cs2 replay viewer in browser', 'cs2 demo statistics'],
  searchIntent: 'Players and coaches who want to review recorded CS2 matches locally, inspect events, and compare positioning across rounds.',
  seoTitle: 'Free CS2 Demo Viewer and Analyzer | CS2 Demo Studio',
  seoDescription: 'Open CS2 .dem files in your browser to review rounds, kills, events, statistics, and positions. Processing stays on your device.',
  h1: 'Analyze CS2 demos in your browser',
  intro: 'Review rounds, events, statistics, and positions from a .dem file. The match is processed locally and stays on your device.',
  contentBlocks: [
    {
      title: 'What a CS2 demo can show',
      paragraphs: [
        'A demo is a recorded match that you can review after the game ends. It can include the map name, players, ticks, kills, bomb plants, and other events recorded by the server. CS2 Demo Studio reads this data in your browser and groups it by round so you can review a match with less searching.',
        'You can open multiple matches, browse events, and compare rounds. On supported map radars, overlay trajectories and save drawings anchored to map coordinates. Playlists collect moments from multiple demos; the strategy board organizes five players and planned routes. The scoreboard calculates K/D, ADR, HS%, kills per round, and opening kills from recorded data without inventing KAST.',
      ],
    },
    {
      title: 'Get and open a demo',
      paragraphs: [
        'For Premier and Competitive, a recording is usually available to download from the CS2 match history after the game. For FACEIT, use the demo offered on the match page. Tournament demos may be published by the organizer or broadcast platform. Only download matches you are allowed to access, and keep the original file if you may need to analyze it again.',
        'Drop one or more .dem, .dem.gz, .gz, or .zip files into the import area. Extraction and parsing run locally, one match at a time, and the resulting data stays in this browser. When parsing is done, select a round to follow the 2D replay, events, and positions on the map.',
        'Import accepts Source 2 demos up to 512 MiB, including GZIP and ZIP files that contain valid demos. BZIP2 and Zstandard are not supported yet. ZIP imports are also limited to 512 MiB total expanded data.',
      ],
    },
    {
      title: 'Privacy, maps, and data limits',
      paragraphs: [
        'The demo is read by a Web Worker on this device. The file, file name, Steam IDs, chat, positions, and notes are not sent to the server. If you use optional search, the query goes through the Tools server and is sent to the official FACEIT Data API to find public metadata; a temporary connection identifier is used to limit excessive requests. Parsed events and sampled positions stay in this browser’s IndexedDB; browsers may clear local storage, so export important workspaces.',
        'The 2D radar uses licensed vector drawings and map-specific calibration for Mirage, Dust II, Anubis, Inferno, Ancient, Nuke, Cache, and Cobblestone. The Nuke drawing covers the upper floor only; lower-floor positions are hidden. Other maps remain available as X/Y coordinates without an assumed calibration. The transforms match overview values from CS2 build 26879581 (Nov 23, 2026), but still need a visual check against a recent authorized demo. Map callouts are not identified automatically.',
      ],
    },
  ],
  faq: [
    { question: 'Does CS2 Demo Studio upload my demo?', answer: 'No. A Web Worker processes the file locally. The site does not upload the demo or match data.' },
    { question: 'Which files can I open?', answer: 'Source 2 .dem, .dem.gz, .gz, and .zip files containing demos, up to 512 MiB. BZIP2 and Zstandard are not supported yet.' },
    { question: 'Which maps have a 2D radar?', answer: 'Mirage, Dust II, Anubis, Inferno, Ancient, Nuke, Cache, and Cobblestone. The Nuke drawing covers the upper floor only. Calibration matches CS2 build 26879581 overview data; checking it against a recent authorized demo is still pending.' },
    { question: 'Will my matches still be here when I return?', answer: 'Processed data is stored in this browser’s IndexedDB. Browsers may clear it; export a .cs2studio workspace to keep notes and comparison settings.' },
    { question: 'What is sent when I search for a match?', answer: 'If you use optional search, the query is sent to the Tools server and the official FACEIT Data API to look up metadata. A temporary connection identifier is also used to limit excessive requests. The demo file is never uploaded.' },
  ],
};

const es: Cs2DemoStudioContent = {
  name: 'CS2 Demo Studio',
  shortDescription: 'Lee demos de Counter-Strike 2 en el navegador, consulta eventos y posiciones y compara rondas sin subir partidas.',
  primaryKeyword: 'visor de demos de cs2',
  secondaryKeywords: ['analizador de demos cs2 gratis', 'analizar demo de cs2', 'replay de cs2 en el navegador', 'estadísticas de demo cs2'],
  searchIntent: 'Jugadores y entrenadores que quieren revisar partidas grabadas de CS2 localmente, consultar eventos y comparar posiciones entre rondas.',
  seoTitle: 'Visor y analizador de demos CS2 gratis | CS2 Demo Studio',
  seoDescription: 'Abre archivos .dem de CS2 en el navegador y revisa rondas, bajas, eventos, estadísticas y posiciones. El procesamiento se queda en tu dispositivo.',
  h1: 'Analiza demos de CS2 en el navegador',
  intro: 'Revisa rondas, eventos, estadísticas y posiciones de un archivo .dem. La partida se procesa localmente y permanece en tu dispositivo.',
  contentBlocks: [
    {
      title: 'Qué puedes ver en una demo de CS2',
      paragraphs: [
        'Una demo es una grabación de una partida que puedes revisar cuando termina el juego. Puede incluir el mapa, los jugadores, los ticks, las bajas, los plants de bomba y otros eventos registrados por el servidor. CS2 Demo Studio lee esos datos en el navegador y los organiza por ronda para facilitar la revisión.',
        'Puedes abrir varias partidas, recorrer eventos y comparar rondas. En los radares compatibles, superpón trayectorias y guarda dibujos vinculados a coordenadas del mapa. Las listas reúnen momentos de varias demos; el cuadro táctico organiza cinco jugadores y rutas planeadas. El marcador calcula K/D, ADR, HS%, bajas por ronda y bajas iniciales con datos registrados, sin inventar KAST.',
      ],
    },
    {
      title: 'Cómo obtener y abrir una demo',
      paragraphs: [
        'En Premier y Competitivo, normalmente puedes descargar la grabación desde el historial de partidas de CS2 después del juego. En FACEIT, usa la demo disponible en la página del partido. Los organizadores o plataformas de transmisión pueden publicar demos de torneos. Descarga solo partidas a las que tengas derecho de acceso y conserva el archivo original si quieres volver a analizarlo.',
        'Arrastra uno o varios archivos .dem, .dem.gz, .gz o .zip al área de importación. La extracción y la lectura se ejecutan localmente, una partida a la vez, y los datos quedan en este navegador. Después, elige una ronda para seguir el replay 2D, los eventos y las posiciones en el mapa.',
        'La importación acepta demos Source 2 de hasta 512 MiB, incluidos archivos GZIP y ZIP con demos válidas. BZIP2 y Zstandard aún no son compatibles. Los ZIP también tienen un límite total de 512 MiB de contenido extraído.',
      ],
    },
    {
      title: 'Privacidad, mapas y límites de los datos',
      paragraphs: [
        'La demo se lee mediante un Web Worker en este dispositivo. El archivo, su nombre, Steam IDs, chat, posiciones y notas no se envían al servidor. Si usas la búsqueda opcional, el término pasa por el servidor de Tools y se envía a la Data API oficial de FACEIT para buscar metadatos públicos; un identificador temporal de conexión limita solicitudes excesivas. Los eventos y las muestras quedan en el IndexedDB de este navegador; exporta los workspaces importantes porque el navegador puede borrar esos datos.',
        'El radar 2D usa dibujos vectoriales con licencia y calibración específica para Mirage, Dust II, Anubis, Inferno, Ancient, Nuke, Cache y Cobblestone. El dibujo de Nuke solo cubre la planta superior; las posiciones de la inferior se ocultan. Los demás mapas siguen disponibles como coordenadas X/Y sin asumir una calibración. Las transformaciones coinciden con los datos de overview de CS2 build 26879581 (23/11/2026), pero falta revisarlas visualmente con una demo reciente autorizada. Los nombres de zonas no se reconocen automáticamente.',
      ],
    },
  ],
  faq: [
    { question: '¿CS2 Demo Studio sube mi demo?', answer: 'No. Un Web Worker procesa el archivo localmente. El sitio no sube la demo ni los datos de la partida.' },
    { question: '¿Qué archivos puedo abrir?', answer: 'Demos Source 2 .dem, .dem.gz, .gz y archivos .zip que contengan demos, hasta 512 MiB. BZIP2 y Zstandard todavía no son compatibles.' },
    { question: '¿Qué mapas tienen radar 2D?', answer: 'Mirage, Dust II, Anubis, Inferno, Ancient, Nuke, Cache y Cobblestone. El dibujo de Nuke solo cubre la planta superior. La calibración coincide con los datos de overview de CS2 build 26879581; falta revisarla con una demo reciente autorizada.' },
    { question: '¿Mis partidas seguirán guardadas cuando vuelva?', answer: 'Los datos procesados se guardan en el IndexedDB de este navegador. El navegador puede borrarlos; exporta un workspace .cs2studio para conservar notas y ajustes de comparación.' },
    { question: '¿Qué se envía al buscar una partida?', answer: 'Si utilizas la búsqueda opcional, el término se envía al servidor de Tools y a la Data API oficial de FACEIT para buscar metadatos. También se usa un identificador temporal de conexión para limitar solicitudes excesivas. El archivo de demo nunca se sube.' },
  ],
};

const zh: Cs2DemoStudioContent = {
  ...en,
  name: 'CS2 Demo Studio',
};

const contentByLocale: Record<AppLocale, Cs2DemoStudioContent> = { 'pt-br': ptBr, en, es, zh };

export const getCs2DemoStudioContent = (locale: AppLocale): Cs2DemoStudioContent => contentByLocale[locale];

const ptBrCopy: Cs2DemoStudioCopy = {
  tabs: { library: 'Biblioteca', explore: 'Explorar demos', replay: 'Replay', compare: 'MultiView', statistics: 'Estatísticas', playlists: 'Playlists', strategy: 'Quadro tático' },
  roundFinderTitle: 'Encontrar round', roundFinderHint: 'Filtre os rounds pelas palavras da linha do tempo ou por um tipo de evento.',
  playlistsTitle: 'Playlists de treino', playlistNamePlaceholder: 'Nome da playlist', createPlaylist: 'Criar playlist', selectPlaylist: 'Escolher playlist', addClip: 'Adicionar momento',
  clipLength: 'Duração do clipe', clipComment: 'Comentário do treinador', playClip: 'Reproduzir momento', playPlaylist: 'Reproduzir sequência', moveClipUp: 'Mover momento para cima', moveClipDown: 'Mover momento para baixo',
  removeClip: 'Remover momento', deletePlaylist: 'Excluir playlist', exportPlaylist: 'Exportar playlist', playlistEmpty: 'Crie uma playlist para reunir momentos de várias demos.', playlistNoClips: 'Ainda não há momentos nesta playlist.', playlistSaved: 'Playlist salva.', clipAdded: 'Momento adicionado à playlist.', playlistError: 'Não foi possível salvar a playlist.', clipDemoMissing: 'Importe a demo desta playlist para reproduzir o momento.',
  strategyNew: 'Nova estratégia', strategyName: 'Nome da estratégia', strategyMap: 'Mapa', strategySide: 'Lado', strategyCT: 'CT', strategyT: 'TR', strategyPlayer: 'Jogador', strategyRole: 'Função',
  strategyRoles: { entry: 'Entry', support: 'Suporte', lurk: 'Lurker', awper: 'AWPer', caller: 'IGL' }, strategyPlaceHint: 'Escolha um jogador e clique no mapa para posicioná-lo. Ative uma rota e clique no mapa para planejar o caminho.',
  strategyRouteMode: 'Desenhar rota', strategyFinishRoute: 'Salvar rota', strategyCancelRoute: 'Cancelar rota', strategyClear: 'Limpar quadro', strategySave: 'Salvar estratégia', strategyDelete: 'Excluir estratégia', strategyNotes: 'Anotações',
  strategyDisclaimer: 'Este quadro mostra um plano tático. Ele não simula a física nem os resultados de uma partida no CS2.', strategyExport: 'Exportar estratégia', strategySaved: 'Estratégia salva neste navegador.', strategyError: 'Não foi possível salvar a estratégia.', strategyEmpty: 'Crie uma estratégia para começar o quadro.',
  roundSearchLabel: 'Buscar evento, jogador ou round', eventFilterLabel: 'Tipo de evento', allEvents: 'Todos os eventos',
  noMatchingRounds: 'Nenhum round corresponde aos filtros.', matchingRounds: 'round(s) encontrado(s)',
  shortcutsTitle: 'Atalhos de teclado', shortcutsHint: 'Espaço reproduz ou pausa · ←/→ volta ou avança 5 s · J/K troca de round · +/- muda a velocidade · R reinicia · Esc pausa · M abre a biblioteca · N foca a nota.',
  uploadTitle: 'Adicionar demos', uploadHint: 'Arraste arquivos .dem, .dem.gz, .gz ou .zip, ou escolha do dispositivo', chooseFiles: 'Abrir demos',
  supportedFormats: '.dem, GZIP ou ZIP · até 512 MiB · extração local', localProcessing: 'Processamento local',
  storageNote: 'Demos e anotações ficam neste navegador. A busca opcional consulta metadados públicos da FACEIT.', libraryTitle: 'Partidas locais',
  searchMatches: 'Buscar partidas', emptyLibrary: 'Sua biblioteca está vazia', emptyLibraryHint: 'Adicione .dem, .dem.gz, .gz ou .zip para começar a revisão.',
  queueTitle: 'Fila de importação', queuePaused: 'A fila será retomada após a partida atual.', pauseQueue: 'Pausar após esta demo',
  resumeQueue: 'Retomar fila', cancelActive: 'Cancelar demo atual', removeFromQueue: 'Remover da fila', moveUp: 'Mover para cima',
  moveDown: 'Mover para baixo', retry: 'Tentar novamente', statusQueued: 'Na fila', statusValidating: 'Validando', statusDecompressing: 'Extraindo',
  statusProcessing: 'Processando', statusReady: 'Pronta', statusError: 'Erro', statusCancelled: 'Cancelada',
  errorUnsupportedFormat: 'Use .dem, .dem.gz, .gz ou .zip. BZIP2 e Zstandard ainda não são aceitos.',
  errorTooLarge: 'O arquivo ultrapassa o limite de 512 MiB desta versão.', errorInvalidFile: 'O arquivo não parece ser uma demo Source 2 válida.',
  errorInvalidArchive: 'Não foi possível extrair uma demo válida deste arquivo compactado.', errorEmptyArchive: 'O ZIP não contém arquivos .dem.',
  errorArchiveTooLarge: 'A extração ultrapassaria o limite seguro desta versão.', errorDecompressionUnavailable: 'Este navegador não oferece suporte à extração GZIP. Extraia o .dem no dispositivo e tente novamente.',
  errorProcessing: 'Não foi possível processar a demo. Ela pode estar incompleta ou usar dados que o parser ainda não reconhece.',
  alreadyImported: 'Esta demo já está na biblioteca.', deleteCache: 'Remover cache', confirmDelete: 'Remover os dados processados desta partida? As notas serão preservadas.',
  importedOn: 'Importada', rounds: 'rounds', players: 'jogadores', duration: 'duração', sampleCount: 'amostras',
  samplesTruncated: 'Amostras limitadas por segurança; a movimentação pode terminar antes do fim do round.',
  eventsTruncated: 'Parte dos eventos foi omitida para limitar o uso de memória.', incompleteParse: 'A demo foi lida parcialmente; alguns dados podem faltar.',
  openReplay: 'Abrir replay', openCompare: 'Comparar rounds', backToLibrary: 'Biblioteca', replayTitle: 'Replay da partida',
  round: 'Round', previousRound: 'Round anterior', nextRound: 'Próximo round', play: 'Reproduzir', pause: 'Pausar',
  rewind: 'Voltar 5 s', forward: 'Avançar 5 s', restart: 'Reiniciar', playbackSpeed: 'Velocidade', activePhase: 'Fase ativa',
  timelineTitle: 'Eventos do round', noEvents: 'Nenhum evento registrado neste round.',
  eventLabels: { round_start: 'Início do round', round_live: 'Fim do freeze time', round_end: 'Fim do round', player_death: 'Abate', player_hurt: 'Dano', weapon_fire: 'Disparo', bomb_planted: 'Bomba plantada', bomb_defused: 'Bomba desarmada', bomb_exploded: 'Bomba explodiu', grenade_thrown: 'Granada lançada', grenade_detonated: 'Granada detonada' },
  compareTitle: 'MultiView', compareHint: 'Arraste rounds da biblioteca para os painéis. Cada demo mantém sua própria escala de coordenadas.', syncLabel: 'Sincronizar por',
  syncOptions: { live_start: 'Início da fase ativa', first_kill: 'Primeiro abate', bomb_plant: 'Plant da bomba', first_utility: 'Primeira granada', independent: 'Reprodução independente' },
  syncFallback: 'Este marcador não existe no round; o início da fase ativa foi usado.', panelEmpty: 'Solte um round aqui', placeRound: 'Adicionar round', panel: 'Painel',
  coordinatesTitle: 'Radar 2D do mapa', coordinatesNotice: 'Posições da demo sobre o mapa calibrado quando há suporte. Mapas não incluídos continuam no plano X/Y; selecione um jogador para consultar Z.',
  radarTitle: 'Radar 2D', resetMapView: 'Centralizar mapa', mapUnsupportedNotice: 'Radar sem calibração para {map}. As posições continuam visíveis em um plano X/Y.',
  mapAssetLoading: 'Carregando o mapa…', mapAssetFailed: 'Não foi possível abrir o desenho deste mapa.',
  mapCalibrationNotice: 'Calibração conforme os dados de overview da build CS2 26879581 (23/11/2026); conferência com demo recente pendente.',
  mapAttribution: 'Arte por setpos.gg · CC BY 4.0', mapFloorNotice: 'Nuke: o desenho cobre apenas o piso superior; posições abaixo de -495 em Z ficam ocultas.',
  xAxis: 'X (unidades do jogo)', yAxis: 'Y (unidades do jogo)', positionLayer: 'Posições', trailLayer: 'Rastros recentes', heatmapLayer: 'Densidade', roundOverlay: 'Sobrepor outros rounds',
  drawPath: 'Caneta', drawArrow: 'Seta', drawingColor: 'Cor do traço', drawingWidth: 'Espessura', undoDrawing: 'Desfazer último desenho', drawingHint: 'Desenhe no mapa para salvar caminhos neste round. Os traços acompanham zoom e movimentação.', drawingColorBrand: 'Azul', drawingColorAccent: 'Laranja',
  exportPng: 'Exportar PNG', imageExportComplete: 'Imagem do radar baixada.', imageExportFailed: 'Não foi possível criar a imagem.', exportWebm: 'Exportar WebM', cancelVideoExport: 'Cancelar exportação', videoExportNote: 'O vídeo mostra o radar 2D e é criado neste navegador. A exportação grava do ponto atual até o fim do round.',
  videoExporting: 'Gravando o replay…', videoExportComplete: 'Vídeo WebM baixado.', videoExportCancelled: 'Exportação cancelada.', videoExportUnsupported: 'Este navegador não oferece gravação WebM do canvas.', videoExportFailed: 'Não foi possível gravar o vídeo.', videoExportRestart: 'Volte a reprodução para antes do fim do round para exportar.',
  heatmapSamples: 'amostras de posição neste round', teamPalette: 'Cores das equipes', paletteDefault: 'Azul e laranja', paletteMonochrome: 'Monocromático e formas',
  ct: 'CT', t: 'TR', alive: 'Vivo', dead: 'Eliminado', scoreboardTitle: 'Estatísticas registradas', player: 'Jogador', kills: 'Abates', deaths: 'Mortes',
  assists: 'Assistências', damage: 'Dano', headshots: 'Headshots', kdRatio: 'K/D', adr: 'ADR', hsPercent: 'HS%', killsPerRound: 'Abates/round', openingKills: 'Abates iniciais', utilityDamage: 'Dano de utilitário', flashed: 'Inimigos cegados', teamScore: 'Placar das equipes',
  statsMethodology: 'K/D, ADR, HS% e abates por round são calculados dos totais registrados; abates iniciais usam o primeiro evento de morte de cada round. KAST não é calculado porque faltam dados por round de trade e assistência.',
  noteTitle: 'Nota de treino', notePlaceholder: 'Título da nota', noteBodyPlaceholder: 'O que revisar neste momento?', noteCategory: 'Categoria', addNote: 'Salvar nota',
  noNotes: 'Nenhuma nota nesta partida.', deleteNote: 'Excluir nota', noteCategories: { positioning: 'Posicionamento', utility: 'Utility', trade: 'Trade', decision: 'Decisão', positive: 'Jogada positiva' },
  theme: 'Tema do estúdio', themeOptions: { light: 'Claro', dark: 'Escuro', system: 'Sistema' }, exportWorkspace: 'Exportar workspace', importWorkspace: 'Importar workspace',
  workspaceImported: 'Workspace importado.', workspaceExported: 'Workspace baixado.', workspaceInvalid: 'O arquivo de workspace é inválido ou não é compatível.',
  workspaceTooLarge: 'O arquivo de workspace excede o tamanho permitido.', noLocalDemos: 'Importe a demo referenciada para abrir este painel.', unknown: 'Não informado',
  storageUsed: 'Armazenamento usado', close: 'Fechar',
};

const enCopy: Cs2DemoStudioCopy = {
  tabs: { library: 'Library', explore: 'Explore demos', replay: 'Replay', compare: 'MultiView', statistics: 'Statistics', playlists: 'Playlists', strategy: 'Strategy board' },
  roundFinderTitle: 'Find a round', roundFinderHint: 'Filter rounds by timeline text or event type.',
  playlistsTitle: 'Training playlists', playlistNamePlaceholder: 'Playlist name', createPlaylist: 'Create playlist', selectPlaylist: 'Choose a playlist', addClip: 'Add moment',
  clipLength: 'Clip duration', clipComment: 'Coach comment', playClip: 'Play moment', playPlaylist: 'Play sequence', moveClipUp: 'Move moment up', moveClipDown: 'Move moment down',
  removeClip: 'Remove moment', deletePlaylist: 'Delete playlist', exportPlaylist: 'Export playlist', playlistEmpty: 'Create a playlist to collect moments from multiple demos.', playlistNoClips: 'This playlist has no moments yet.', playlistSaved: 'Playlist saved.', clipAdded: 'Moment added to playlist.', playlistError: 'The playlist could not be saved.', clipDemoMissing: 'Import this playlist’s demo to play the moment.',
  strategyNew: 'New strategy', strategyName: 'Strategy name', strategyMap: 'Map', strategySide: 'Side', strategyCT: 'CT', strategyT: 'T', strategyPlayer: 'Player', strategyRole: 'Role',
  strategyRoles: { entry: 'Entry', support: 'Support', lurk: 'Lurker', awper: 'AWPer', caller: 'IGL' }, strategyPlaceHint: 'Choose a player and click the map to place them. Turn on a route and click the map to plan a path.',
  strategyRouteMode: 'Draw route', strategyFinishRoute: 'Save route', strategyCancelRoute: 'Cancel route', strategyClear: 'Clear board', strategySave: 'Save strategy', strategyDelete: 'Delete strategy', strategyNotes: 'Notes',
  strategyDisclaimer: 'This board shows a tactical plan. It does not simulate CS2 physics or match outcomes.', strategyExport: 'Export strategy', strategySaved: 'Strategy saved in this browser.', strategyError: 'The strategy could not be saved.', strategyEmpty: 'Create a strategy to start planning.',
  roundSearchLabel: 'Search event, player, or round', eventFilterLabel: 'Event type', allEvents: 'All events',
  noMatchingRounds: 'No rounds match these filters.', matchingRounds: 'round(s) found',
  shortcutsTitle: 'Keyboard shortcuts', shortcutsHint: 'Space plays or pauses · ←/→ moves 5 s · J/K changes round · +/- changes speed · R restarts · Esc pauses · M opens the library · N focuses the note.',
  uploadTitle: 'Add demos', uploadHint: 'Drop .dem, .dem.gz, .gz, or .zip files, or choose them from your device', chooseFiles: 'Open demos',
  supportedFormats: '.dem, GZIP, or ZIP · up to 512 MiB · extracted locally', localProcessing: 'Local processing',
  storageNote: 'Demos and notes stay in this browser. Optional search checks public FACEIT metadata.', libraryTitle: 'Local matches',
  searchMatches: 'Search matches', emptyLibrary: 'Your library is empty', emptyLibraryHint: 'Add a .dem, .dem.gz, .gz, or .zip file to start reviewing a match.',
  queueTitle: 'Import queue', queuePaused: 'The queue will resume after the current match.', pauseQueue: 'Pause after this demo',
  resumeQueue: 'Resume queue', cancelActive: 'Cancel current demo', removeFromQueue: 'Remove from queue', moveUp: 'Move up',
  moveDown: 'Move down', retry: 'Retry', statusQueued: 'Queued', statusValidating: 'Validating', statusDecompressing: 'Extracting', statusProcessing: 'Processing',
  statusReady: 'Ready', statusError: 'Error', statusCancelled: 'Cancelled',
  errorUnsupportedFormat: 'Use .dem, .dem.gz, .gz, or .zip. BZIP2 and Zstandard files are not supported yet.',
  errorTooLarge: 'This file exceeds the 512 MiB limit for this version.', errorInvalidFile: 'This does not look like a valid Source 2 demo.',
  errorInvalidArchive: 'A valid demo could not be extracted from this archive.', errorEmptyArchive: 'This ZIP does not contain any .dem files.',
  errorArchiveTooLarge: 'Extraction would exceed the safe limit for this version.', errorDecompressionUnavailable: 'This browser cannot extract GZIP files. Extract the .dem on your device and try again.',
  errorProcessing: 'The demo could not be parsed. It may be incomplete or use data the parser does not recognize yet.',
  alreadyImported: 'This demo is already in your library.', deleteCache: 'Remove cache', confirmDelete: 'Remove processed data for this match? Saved notes will stay.',
  importedOn: 'Imported', rounds: 'rounds', players: 'players', duration: 'duration', sampleCount: 'samples',
  samplesTruncated: 'Samples were capped for safety; movement may stop before the round ends.', eventsTruncated: 'Some events were omitted to limit memory use.',
  incompleteParse: 'The demo was only partially read; some data may be missing.', openReplay: 'Open replay', openCompare: 'Compare rounds', backToLibrary: 'Library',
  replayTitle: 'Match replay', round: 'Round', previousRound: 'Previous round', nextRound: 'Next round', play: 'Play', pause: 'Pause',
  rewind: 'Back 5 s', forward: 'Forward 5 s', restart: 'Restart', playbackSpeed: 'Speed', activePhase: 'Active phase', timelineTitle: 'Round events',
  noEvents: 'No events were recorded in this round.',
  eventLabels: { round_start: 'Round start', round_live: 'Freeze time ended', round_end: 'Round end', player_death: 'Kill', player_hurt: 'Damage', weapon_fire: 'Shot', bomb_planted: 'Bomb planted', bomb_defused: 'Bomb defused', bomb_exploded: 'Bomb exploded', grenade_thrown: 'Grenade thrown', grenade_detonated: 'Grenade detonated' },
  compareTitle: 'MultiView', compareHint: 'Drag rounds from the library into panels. Each demo keeps its own coordinate scale.', syncLabel: 'Sync by',
  syncOptions: { live_start: 'Active phase start', first_kill: 'First kill', bomb_plant: 'Bomb plant', first_utility: 'First grenade', independent: 'Independent playback' },
  syncFallback: 'This marker is missing from the round; active phase start was used.', panelEmpty: 'Drop a round here', placeRound: 'Add round', panel: 'Panel',
  coordinatesTitle: '2D map radar', coordinatesNotice: 'Demo positions use map calibration when available. Unsupported maps remain on an X/Y plane; select a player to check Z.',
  radarTitle: '2D radar', resetMapView: 'Center map', mapUnsupportedNotice: 'No calibrated radar for {map}. Positions remain visible on an X/Y plane.',
  mapAssetLoading: 'Loading map…', mapAssetFailed: 'This map drawing could not be loaded.',
  mapCalibrationNotice: 'Calibration matches CS2 build 26879581 overview data (Nov 23, 2026); a recent demo check is pending.',
  mapAttribution: 'Map art by setpos.gg · CC BY 4.0', mapFloorNotice: 'Nuke: this drawing covers the upper floor only; positions below Z -495 are hidden.',
  xAxis: 'X (game units)', yAxis: 'Y (game units)', positionLayer: 'Positions', trailLayer: 'Recent trails', heatmapLayer: 'Density', roundOverlay: 'Overlay other rounds',
  drawPath: 'Pen', drawArrow: 'Arrow', drawingColor: 'Line color', drawingWidth: 'Width', undoDrawing: 'Undo last drawing', drawingHint: 'Draw on the map to save routes for this round. Strokes follow zoom and pan.', drawingColorBrand: 'Blue', drawingColorAccent: 'Orange',
  exportPng: 'Export PNG', imageExportComplete: 'Radar image downloaded.', imageExportFailed: 'The image could not be created.', exportWebm: 'Export WebM', cancelVideoExport: 'Cancel export', videoExportNote: 'The video shows the 2D radar and is created in this browser. Export records from the current point to the end of the round.',
  videoExporting: 'Recording replay…', videoExportComplete: 'WebM video downloaded.', videoExportCancelled: 'Export cancelled.', videoExportUnsupported: 'This browser cannot record canvas as WebM.', videoExportFailed: 'The video could not be recorded.', videoExportRestart: 'Move playback before the end of the round to export.',
  heatmapSamples: 'position samples in this round', teamPalette: 'Team colors', paletteDefault: 'Blue and orange', paletteMonochrome: 'Monochrome and shapes',
  ct: 'CT', t: 'T', alive: 'Alive', dead: 'Eliminated', scoreboardTitle: 'Recorded statistics', player: 'Player', kills: 'Kills', deaths: 'Deaths',
  assists: 'Assists', damage: 'Damage', headshots: 'Headshots', kdRatio: 'K/D', adr: 'ADR', hsPercent: 'HS%', killsPerRound: 'Kills/round', openingKills: 'Opening kills', utilityDamage: 'Utility damage', flashed: 'Enemies flashed', teamScore: 'Team score',
  statsMethodology: 'K/D, ADR, HS%, and kills per round are calculated from recorded totals; opening kills use the first death event in each round. KAST is not calculated because per-round trade and assist data are unavailable.',
  noteTitle: 'Review note', notePlaceholder: 'Note title', noteBodyPlaceholder: 'What should be reviewed here?', noteCategory: 'Category', addNote: 'Save note',
  noNotes: 'No notes for this match.', deleteNote: 'Delete note', noteCategories: { positioning: 'Positioning', utility: 'Utility', trade: 'Trade', decision: 'Decision', positive: 'Good play' },
  theme: 'Studio theme', themeOptions: { light: 'Light', dark: 'Dark', system: 'System' }, exportWorkspace: 'Export workspace', importWorkspace: 'Import workspace',
  workspaceImported: 'Workspace imported.', workspaceExported: 'Workspace downloaded.', workspaceInvalid: 'This workspace is invalid or incompatible.',
  workspaceTooLarge: 'This workspace exceeds the allowed size.', noLocalDemos: 'Import the referenced demo to open this panel.', unknown: 'Not provided',
  storageUsed: 'Storage used', close: 'Close',
};

const esCopy: Cs2DemoStudioCopy = {
  tabs: { library: 'Biblioteca', explore: 'Explorar demos', replay: 'Replay', compare: 'MultiView', statistics: 'Estadísticas', playlists: 'Listas', strategy: 'Plan táctico' },
  roundFinderTitle: 'Buscar una ronda', roundFinderHint: 'Filtra rondas por el texto de la línea de tiempo o por tipo de evento.',
  playlistsTitle: 'Listas de entrenamiento', playlistNamePlaceholder: 'Nombre de la lista', createPlaylist: 'Crear lista', selectPlaylist: 'Elegir lista', addClip: 'Añadir momento',
  clipLength: 'Duración del clip', clipComment: 'Comentario del entrenador', playClip: 'Reproducir momento', playPlaylist: 'Reproducir secuencia', moveClipUp: 'Mover momento arriba', moveClipDown: 'Mover momento abajo',
  removeClip: 'Eliminar momento', deletePlaylist: 'Eliminar lista', exportPlaylist: 'Exportar lista', playlistEmpty: 'Crea una lista para reunir momentos de varias demos.', playlistNoClips: 'Esta lista aún no tiene momentos.', playlistSaved: 'Lista guardada.', clipAdded: 'Momento añadido a la lista.', playlistError: 'No se pudo guardar la lista.', clipDemoMissing: 'Importa la demo de esta lista para reproducir el momento.',
  strategyNew: 'Nueva estrategia', strategyName: 'Nombre de la estrategia', strategyMap: 'Mapa', strategySide: 'Lado', strategyCT: 'CT', strategyT: 'TR', strategyPlayer: 'Jugador', strategyRole: 'Función',
  strategyRoles: { entry: 'Entry', support: 'Apoyo', lurk: 'Lurker', awper: 'AWPer', caller: 'IGL' }, strategyPlaceHint: 'Elige un jugador y haz clic en el mapa para colocarlo. Activa una ruta y haz clic en el mapa para planear el camino.',
  strategyRouteMode: 'Dibujar ruta', strategyFinishRoute: 'Guardar ruta', strategyCancelRoute: 'Cancelar ruta', strategyClear: 'Limpiar el cuadro', strategySave: 'Guardar estrategia', strategyDelete: 'Eliminar estrategia', strategyNotes: 'Notas',
  strategyDisclaimer: 'Este cuadro muestra un plan táctico. No simula la física ni los resultados de una partida de CS2.', strategyExport: 'Exportar estrategia', strategySaved: 'Estrategia guardada en este navegador.', strategyError: 'No se pudo guardar la estrategia.', strategyEmpty: 'Crea una estrategia para empezar a planear.',
  roundSearchLabel: 'Buscar evento, jugador o ronda', eventFilterLabel: 'Tipo de evento', allEvents: 'Todos los eventos',
  noMatchingRounds: 'No hay rondas que coincidan con estos filtros.', matchingRounds: 'ronda(s) encontrada(s)',
  shortcutsTitle: 'Atajos de teclado', shortcutsHint: 'Espacio reproduce o pausa · ←/→ avanza 5 s · J/K cambia de ronda · +/- cambia la velocidad · R reinicia · Esc pausa · M abre la biblioteca · N enfoca la nota.',
  uploadTitle: 'Añadir demos', uploadHint: 'Arrastra archivos .dem, .dem.gz, .gz o .zip, o selecciónalos en tu dispositivo', chooseFiles: 'Abrir demos',
  supportedFormats: '.dem, GZIP o ZIP · hasta 512 MiB · extracción local', localProcessing: 'Procesamiento local',
  storageNote: 'Las demos y notas quedan en este navegador. La búsqueda opcional consulta metadatos públicos de FACEIT.', libraryTitle: 'Partidas locales',
  searchMatches: 'Buscar partidas', emptyLibrary: 'Tu biblioteca está vacía', emptyLibraryHint: 'Añade .dem, .dem.gz, .gz o .zip para empezar a revisar.',
  queueTitle: 'Cola de importación', queuePaused: 'La cola continuará al terminar la partida actual.', pauseQueue: 'Pausar después de esta demo',
  resumeQueue: 'Reanudar cola', cancelActive: 'Cancelar demo actual', removeFromQueue: 'Quitar de la cola', moveUp: 'Subir', moveDown: 'Bajar', retry: 'Reintentar',
  statusQueued: 'En cola', statusValidating: 'Validando', statusDecompressing: 'Extrayendo', statusProcessing: 'Procesando', statusReady: 'Lista', statusError: 'Error', statusCancelled: 'Cancelada',
  errorUnsupportedFormat: 'Usa .dem, .dem.gz, .gz o .zip. BZIP2 y Zstandard aún no son compatibles.',
  errorTooLarge: 'El archivo supera el límite de 512 MiB de esta versión.', errorInvalidFile: 'El archivo no parece ser una demo Source 2 válida.',
  errorInvalidArchive: 'No se pudo extraer una demo válida de este archivo comprimido.', errorEmptyArchive: 'El ZIP no contiene archivos .dem.',
  errorArchiveTooLarge: 'La extracción superaría el límite seguro de esta versión.', errorDecompressionUnavailable: 'Este navegador no puede extraer archivos GZIP. Extrae el .dem en tu dispositivo e inténtalo de nuevo.',
  errorProcessing: 'No se pudo procesar la demo. Puede estar incompleta o usar datos que el parser aún no reconoce.',
  alreadyImported: 'Esta demo ya está en tu biblioteca.', deleteCache: 'Eliminar caché', confirmDelete: '¿Eliminar los datos procesados de esta partida? Las notas se conservarán.',
  importedOn: 'Importada', rounds: 'rondas', players: 'jugadores', duration: 'duración', sampleCount: 'muestras',
  samplesTruncated: 'Las muestras se limitaron por seguridad; el movimiento puede terminar antes que la ronda.', eventsTruncated: 'Se omitieron algunos eventos para limitar el uso de memoria.',
  incompleteParse: 'La demo se leyó parcialmente; pueden faltar datos.', openReplay: 'Abrir replay', openCompare: 'Comparar rondas', backToLibrary: 'Biblioteca',
  replayTitle: 'Replay de la partida', round: 'Ronda', previousRound: 'Ronda anterior', nextRound: 'Siguiente ronda', play: 'Reproducir', pause: 'Pausar',
  rewind: 'Retroceder 5 s', forward: 'Avanzar 5 s', restart: 'Reiniciar', playbackSpeed: 'Velocidad', activePhase: 'Fase activa', timelineTitle: 'Eventos de la ronda',
  noEvents: 'No se registraron eventos en esta ronda.',
  eventLabels: { round_start: 'Inicio de ronda', round_live: 'Fin del freeze time', round_end: 'Fin de ronda', player_death: 'Baja', player_hurt: 'Daño', weapon_fire: 'Disparo', bomb_planted: 'Bomba plantada', bomb_defused: 'Bomba desactivada', bomb_exploded: 'Bomba explotó', grenade_thrown: 'Granada lanzada', grenade_detonated: 'Granada detonada' },
  compareTitle: 'MultiView', compareHint: 'Arrastra rondas de la biblioteca a los paneles. Cada demo conserva su propia escala de coordenadas.', syncLabel: 'Sincronizar por',
  syncOptions: { live_start: 'Inicio de fase activa', first_kill: 'Primera baja', bomb_plant: 'Plant de bomba', first_utility: 'Primera granada', independent: 'Reproducción independiente' },
  syncFallback: 'Este marcador no existe en la ronda; se usó el inicio de la fase activa.', panelEmpty: 'Suelta una ronda aquí', placeRound: 'Añadir ronda', panel: 'Panel',
  coordinatesTitle: 'Radar 2D del mapa', coordinatesNotice: 'Las posiciones usan calibración del mapa cuando está disponible. Los mapas no incluidos siguen en el plano X/Y; selecciona un jugador para ver Z.',
  radarTitle: 'Radar 2D', resetMapView: 'Centrar mapa', mapUnsupportedNotice: 'No hay radar calibrado para {map}. Las posiciones siguen visibles en un plano X/Y.',
  mapAssetLoading: 'Cargando el mapa…', mapAssetFailed: 'No se pudo abrir el dibujo de este mapa.',
  mapCalibrationNotice: 'Calibración según los datos de overview de CS2 build 26879581 (23/11/2026); falta revisarla con una demo reciente.',
  mapAttribution: 'Arte de setpos.gg · CC BY 4.0', mapFloorNotice: 'Nuke: el dibujo solo cubre la planta superior; se ocultan las posiciones por debajo de Z -495.',
  xAxis: 'X (unidades del juego)', yAxis: 'Y (unidades del juego)', positionLayer: 'Posiciones', trailLayer: 'Rastros recientes', heatmapLayer: 'Densidad', roundOverlay: 'Superponer otras rondas',
  drawPath: 'Lápiz', drawArrow: 'Flecha', drawingColor: 'Color del trazo', drawingWidth: 'Grosor', undoDrawing: 'Deshacer último dibujo', drawingHint: 'Dibuja en el mapa para guardar rutas de esta ronda. Los trazos siguen el zoom y el movimiento.', drawingColorBrand: 'Azul', drawingColorAccent: 'Naranja',
  exportPng: 'Exportar PNG', imageExportComplete: 'Imagen del radar descargada.', imageExportFailed: 'No se pudo crear la imagen.', exportWebm: 'Exportar WebM', cancelVideoExport: 'Cancelar exportación', videoExportNote: 'El video muestra el radar 2D y se crea en este navegador. La exportación graba desde el punto actual hasta el final de la ronda.',
  videoExporting: 'Grabando la repetición…', videoExportComplete: 'Video WebM descargado.', videoExportCancelled: 'Exportación cancelada.', videoExportUnsupported: 'Este navegador no puede grabar el canvas en WebM.', videoExportFailed: 'No se pudo grabar el video.', videoExportRestart: 'Vuelve a un punto anterior al final de la ronda para exportar.',
  heatmapSamples: 'muestras de posición en esta ronda', teamPalette: 'Colores de equipo', paletteDefault: 'Azul y naranja', paletteMonochrome: 'Monocromático y formas',
  ct: 'CT', t: 'TR', alive: 'Vivo', dead: 'Eliminado', scoreboardTitle: 'Estadísticas registradas', player: 'Jugador', kills: 'Bajas', deaths: 'Muertes',
  assists: 'Asistencias', damage: 'Daño', headshots: 'Headshots', kdRatio: 'K/D', adr: 'ADR', hsPercent: 'HS%', killsPerRound: 'Bajas/ronda', openingKills: 'Bajas iniciales', utilityDamage: 'Daño de utilidad', flashed: 'Enemigos cegados', teamScore: 'Marcador de equipos',
  statsMethodology: 'K/D, ADR, HS% y bajas por ronda se calculan con los totales registrados; las bajas iniciales usan el primer evento de muerte de cada ronda. No se calcula KAST porque faltan datos por ronda de trade y asistencias.',
  noteTitle: 'Nota de revisión', notePlaceholder: 'Título de la nota', noteBodyPlaceholder: '¿Qué hay que revisar aquí?', noteCategory: 'Categoría', addNote: 'Guardar nota',
  noNotes: 'No hay notas para esta partida.', deleteNote: 'Eliminar nota', noteCategories: { positioning: 'Posicionamiento', utility: 'Utility', trade: 'Trade', decision: 'Decisión', positive: 'Buena jugada' },
  theme: 'Tema del estudio', themeOptions: { light: 'Claro', dark: 'Oscuro', system: 'Sistema' }, exportWorkspace: 'Exportar workspace', importWorkspace: 'Importar workspace',
  workspaceImported: 'Workspace importado.', workspaceExported: 'Workspace descargado.', workspaceInvalid: 'El archivo workspace no es válido o no es compatible.',
  workspaceTooLarge: 'El archivo workspace supera el tamaño permitido.', noLocalDemos: 'Importa la demo referenciada para abrir este panel.', unknown: 'Sin datos',
  storageUsed: 'Almacenamiento usado', close: 'Cerrar',
};

const copyByLocale: Record<AppLocale, Cs2DemoStudioCopy> = { 'pt-br': ptBrCopy, en: enCopy, es: esCopy, zh: enCopy };

export const getCs2DemoStudioCopy = (locale: AppLocale): Cs2DemoStudioCopy => copyByLocale[locale];
