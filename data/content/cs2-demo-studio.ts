import type { ContentBlock, FaqItem } from '@/types/content';
import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';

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
  name: 'CS2 Demo Studio',
  shortDescription: '在浏览器中读取 Counter-Strike 2 demo，查看事件和位置并比较回合；比赛文件不会上传。',
  primaryKeyword: 'CS2 demo 查看器',
  secondaryKeywords: ['免费 CS2 demo 分析器', '在线分析 CS2 demo', '浏览器版 CS2 回放查看器', 'CS2 demo 统计'],
  searchIntent: '希望在本地复盘 CS2 比赛、查看事件并比较各回合站位的玩家和教练。',
  seoTitle: '免费 CS2 Demo 查看器与分析器 | CS2 Demo Studio',
  seoDescription: '在浏览器中打开 CS2 .dem 文件，查看回合、击杀、事件、统计和位置。文件仅在你的设备上处理。',
  h1: '在浏览器中分析 CS2 Demo',
  intro: '复盘 .dem 文件中的回合、事件、统计和位置。比赛在本机处理，不会离开你的设备。',
  contentBlocks: [
    {
      title: 'CS2 demo 可以显示哪些内容',
      paragraphs: [
        'Demo 是比赛结束后可供复盘的记录文件。它可能包含地图、玩家、tick、击杀、下包以及服务器记录的其他事件。CS2 Demo Studio 在浏览器中读取这些数据，并按回合整理，方便查找比赛过程。',
        '你可以打开多场比赛、浏览事件并比较回合。在支持雷达图的地图上叠加移动轨迹，并将绘图保存到地图坐标。训练播放列表可收集多场 demo 的精彩片段；战术板可安排五名队员和计划路线。记分板根据文件记录计算 K/D、ADR、HS%、每回合击杀和首杀，不会虚构 KAST。',
      ],
    },
    {
      title: '获取并打开 demo',
      paragraphs: [
        '在 Premier 和竞技模式中，通常可以在 CS2 比赛记录里下载比赛结束后的录像。FACEIT 比赛请使用其比赛页面提供的 demo。赛事 demo 可能由赛事组织方或转播平台发布。只下载你有权访问的比赛；如需重新分析，请保留原始文件。',
        '将一个或多个 .dem、.dem.gz、.gz 或 .zip 文件拖入导入区域。解压和解析都在本机进行，每次处理一场比赛，结果保存在当前浏览器。完成后，在比赛库中选择回合，即可查看 2D 回放、事件和地图位置。',
        '支持最大 512 MiB 的 Source 2 demo，包括含有效 demo 的 GZIP 和 ZIP 文件。暂不支持 BZIP2 和 Zstandard。ZIP 解压后的总数据也不得超过 512 MiB。',
      ],
    },
    {
      title: '隐私、地图与数据限制',
      paragraphs: [
        'Demo 由此设备上的 Web Worker 读取。文件、文件名、Steam ID、聊天、位置和笔记不会发送到服务器。如果使用可选搜索，搜索词会经过 Tools 服务器并发送到 FACEIT 官方 Data API，以查找公开元数据；系统还会使用临时连接标识限制过量请求。事件和位置样本保存在本浏览器的 IndexedDB 中。浏览器可能清理本地数据，请导出重要的 workspace。',
        '2D 雷达使用已授权的矢量地图绘图，并针对 Mirage、Dust II、Anubis、Inferno、Ancient、Nuke、Cache 和 Cobblestone 单独校准。Nuke 仅显示上层；下层位置会隐藏。其他地图以 X/Y 坐标显示，不会套用未经确认的校准。坐标变换依据 CS2 build 26879581（2026 年 11 月 23 日）的 overview 数据，但仍需使用近期且获授权的 demo 进行视觉验证。工具不会自动识别地图报点名称。',
      ],
    },
  ],
  faq: [
    { question: 'CS2 Demo Studio 会上传我的 demo 吗？', answer: '不会。Web Worker 在本机处理文件。网站不会上传 demo 或比赛数据。' },
    { question: '可以打开哪些文件？', answer: '支持 Source 2 .dem、.dem.gz、.gz，以及包含 demo 的 .zip，最大 512 MiB。暂不支持 BZIP2 和 Zstandard。' },
    { question: '哪些地图有 2D 雷达？', answer: 'Mirage、Dust II、Anubis、Inferno、Ancient、Nuke、Cache 和 Cobblestone。Nuke 仅显示上层。校准依据 CS2 build 26879581 的 overview 数据，仍待近期且获授权的 demo 验证。' },
    { question: '之后回来还能看到我的比赛吗？', answer: '处理后的数据保存在此浏览器的 IndexedDB 中，浏览器可能会清理这些数据。导出 .cs2studio workspace 可保留笔记和比较设置。' },
    { question: '搜索比赛时会发送什么信息？', answer: '使用可选搜索时，搜索词会发送到 Tools 服务器和 FACEIT 官方 Data API，以查询元数据。系统还会使用临时连接标识限制过量请求。Demo 文件不会上传。' },
  ],
};

const contentByLocale: Localized< Cs2DemoStudioContent> = { 'pt-br': ptBr, en, es, zh };

export const getCs2DemoStudioContent = (locale: AppLocale): Cs2DemoStudioContent => pickLocale(contentByLocale, locale);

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
  removeClip: 'Eliminar momento', deletePlaylist: 'Eliminar lista', exportPlaylist: 'Exportar lista', playlistEmpty: 'Crea una lista para reunir momentos de varias demos.', playlistNoClips: 'Está lista aún no tiene momentos.', playlistSaved: 'Lista guardada.', clipAdded: 'Momento añadido a la lista.', playlistError: 'No se pudo guardar la lista.', clipDemoMissing: 'Importa la demo de está lista para reproducir el momento.',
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

const zhCopy: Cs2DemoStudioCopy = {
  tabs: { library: '比赛库', explore: '探索比赛', replay: '回放', compare: '多视图', statistics: '统计', playlists: '播放列表', strategy: '战术板' },
  roundFinderTitle: '查找回合', roundFinderHint: '按时间线文字或事件类型筛选回合。',
  playlistsTitle: '训练播放列表', playlistNamePlaceholder: '播放列表名称', createPlaylist: '创建播放列表', selectPlaylist: '选择播放列表', addClip: '添加片段',
  clipLength: '片段时长', clipComment: '教练备注', playClip: '播放片段', playPlaylist: '播放序列', moveClipUp: '上移片段', moveClipDown: '下移片段',
  removeClip: '移除片段', deletePlaylist: '删除播放列表', exportPlaylist: '导出播放列表', playlistEmpty: '创建播放列表，收集多场 demo 中的片段。', playlistNoClips: '此播放列表还没有片段。', playlistSaved: '播放列表已保存。', clipAdded: '片段已加入播放列表。', playlistError: '无法保存播放列表。', clipDemoMissing: '导入此播放列表引用的 demo 后即可播放片段。',
  strategyNew: '新建战术', strategyName: '战术名称', strategyMap: '地图', strategySide: '阵营', strategyCT: 'CT 方', strategyT: 'T 方', strategyPlayer: '队员', strategyRole: '职责',
  strategyRoles: { entry: '突破手', support: '支援', lurk: '绕后', awper: '狙击手', caller: '指挥' }, strategyPlaceHint: '选择队员并点击地图放置标记。启用路线后，点击地图规划移动路径。',
  strategyRouteMode: '绘制路线', strategyFinishRoute: '保存路线', strategyCancelRoute: '取消路线', strategyClear: '清空战术板', strategySave: '保存战术', strategyDelete: '删除战术', strategyNotes: '备注',
  strategyDisclaimer: '此战术板用于制定计划，不会模拟 CS2 的物理效果或比赛结果。', strategyExport: '导出战术', strategySaved: '战术已保存在此浏览器。', strategyError: '无法保存战术。', strategyEmpty: '创建战术以开始规划。',
  roundSearchLabel: '搜索事件、玩家或回合', eventFilterLabel: '事件类型', allEvents: '所有事件',
  noMatchingRounds: '没有符合筛选条件的回合。', matchingRounds: '个回合符合条件',
  shortcutsTitle: '键盘快捷键', shortcutsHint: '空格：播放/暂停 · ←/→：前后移动 5 秒 · J/K：切换回合 · +/-：调整速度 · R：重置 · Esc：暂停 · M：打开比赛库 · N：聚焦笔记。',
  uploadTitle: '添加 demo', uploadHint: '拖入 .dem、.dem.gz、.gz 或 .zip 文件，也可以从设备中选择', chooseFiles: '打开 demo',
  supportedFormats: '.dem、GZIP 或 ZIP · 最大 512 MiB · 本机解压', localProcessing: '本机处理',
  storageNote: 'Demo 和笔记保存在此浏览器。可选搜索会查询 FACEIT 公开元数据。', libraryTitle: '本地比赛',
  searchMatches: '搜索比赛', emptyLibrary: '比赛库为空', emptyLibraryHint: '添加 .dem、.dem.gz、.gz 或 .zip 文件以开始复盘。',
  queueTitle: '导入队列', queuePaused: '当前比赛处理完成后会继续队列。', pauseQueue: '当前 demo 完成后暂停',
  resumeQueue: '继续队列', cancelActive: '取消当前 demo', removeFromQueue: '从队列移除', moveUp: '上移', moveDown: '下移', retry: '重试',
  statusQueued: '排队中', statusValidating: '正在验证', statusDecompressing: '正在解压', statusProcessing: '正在处理', statusReady: '已就绪', statusError: '出错', statusCancelled: '已取消',
  errorUnsupportedFormat: '请使用 .dem、.dem.gz、.gz 或 .zip。暂不支持 BZIP2 和 Zstandard。', errorTooLarge: '文件超过此版本的 512 MiB 限制。', errorInvalidFile: '此文件似乎不是有效的 Source 2 demo。',
  errorInvalidArchive: '无法从此压缩文件中提取有效 demo。', errorEmptyArchive: '此 ZIP 文件中没有 .dem 文件。', errorArchiveTooLarge: '解压后的数据将超过安全限制。', errorDecompressionUnavailable: '此浏览器无法解压 GZIP。请先在设备上解压 .dem，然后重试。',
  errorProcessing: '无法解析此 demo。文件可能不完整，或包含解析器尚不支持的数据。', alreadyImported: '此 demo 已在比赛库中。', deleteCache: '删除缓存', confirmDelete: '删除此比赛的已处理数据吗？已保存的笔记会保留。',
  importedOn: '导入时间', rounds: '回合', players: '玩家', duration: '时长', sampleCount: '样本',
  samplesTruncated: '为安全起见，位置样本数量受到限制；移动轨迹可能会在回合结束前停止。', eventsTruncated: '为控制内存使用，部分事件已省略。', incompleteParse: 'Demo 仅完成部分解析；部分数据可能缺失。',
  openReplay: '打开回放', openCompare: '比较回合', backToLibrary: '比赛库', replayTitle: '比赛回放', round: '回合', previousRound: '上一回合', nextRound: '下一回合', play: '播放', pause: '暂停',
  rewind: '后退 5 秒', forward: '前进 5 秒', restart: '重新开始', playbackSpeed: '速度', activePhase: '活跃阶段', timelineTitle: '回合事件', noEvents: '此回合没有记录的事件。',
  eventLabels: { round_start: '回合开始', round_live: '冻结时间结束', round_end: '回合结束', player_death: '击杀', player_hurt: '伤害', weapon_fire: '开火', bomb_planted: '已下包', bomb_defused: '已拆包', bomb_exploded: '炸弹爆炸', grenade_thrown: '投掷物已投出', grenade_detonated: '投掷物已引爆' },
  compareTitle: '多视图', compareHint: '将比赛库中的回合拖入面板。每场 demo 使用各自的坐标比例。', syncLabel: '同步方式',
  syncOptions: { live_start: '活跃阶段开始', first_kill: '首杀', bomb_plant: '下包', first_utility: '首个投掷物', independent: '独立播放' },
  syncFallback: '此回合没有选定的同步事件，已改用活跃阶段开始。', panelEmpty: '将回合拖到这里', placeRound: '添加回合', panel: '面板',
  coordinatesTitle: '2D 地图雷达', coordinatesNotice: '有校准数据时，demo 位置会显示在地图上。未支持的地图仍显示 X/Y 坐标平面；选择玩家可查看 Z 坐标。',
  radarTitle: '2D 雷达', resetMapView: '居中地图', mapUnsupportedNotice: '{map} 暂无已校准的雷达图，位置仍会显示在 X/Y 坐标平面上。',
  mapAssetLoading: '正在加载地图…', mapAssetFailed: '无法加载此地图图纸。', mapCalibrationNotice: '校准依据 CS2 build 26879581（2026 年 11 月 23 日）的 overview 数据；近期 demo 验证尚未完成。',
  mapAttribution: '地图图纸：setpos.gg · CC BY 4.0', mapFloorNotice: 'Nuke：此图纸仅覆盖上层；Z 坐标低于 -495 的位置会隐藏。',
  xAxis: 'X（游戏单位）', yAxis: 'Y（游戏单位）', positionLayer: '位置', trailLayer: '近期轨迹', heatmapLayer: '密度图', roundOverlay: '叠加其他回合',
  drawPath: '画笔', drawArrow: '箭头', drawingColor: '线条颜色', drawingWidth: '线条宽度', undoDrawing: '撤销上一个绘图', drawingHint: '在地图上绘制并保存本回合路线。缩放或平移地图时，线条会保持在对应位置。', drawingColorBrand: '蓝色', drawingColorAccent: '橙色',
  exportPng: '导出 PNG', imageExportComplete: '雷达图片已下载。', imageExportFailed: '无法创建图片。', exportWebm: '导出 WebM', cancelVideoExport: '取消导出', videoExportNote: '视频仅显示 2D 雷达，并在此浏览器中生成。导出会从当前播放位置录制到回合结束。',
  videoExporting: '正在录制回放…', videoExportComplete: 'WebM 视频已下载。', videoExportCancelled: '已取消导出。', videoExportUnsupported: '此浏览器不支持将画布录制为 WebM。', videoExportFailed: '无法录制视频。', videoExportRestart: '请将播放位置移到回合结束之前再导出。',
  heatmapSamples: '本回合的位置样本', teamPalette: '队伍颜色', paletteDefault: '蓝色和橙色', paletteMonochrome: '单色和形状',
  ct: 'CT 方', t: 'T 方', alive: '存活', dead: '已淘汰', scoreboardTitle: '已记录的统计', player: '玩家', kills: '击杀', deaths: '死亡',
  assists: '助攻', damage: '伤害', headshots: '爆头', kdRatio: 'K/D', adr: 'ADR', hsPercent: 'HS%', killsPerRound: '每回合击杀', openingKills: '首杀', utilityDamage: '投掷物伤害', flashed: '致盲敌人数', teamScore: '队伍比分',
  statsMethodology: 'K/D、ADR、HS% 和每回合击杀根据已记录的总数计算；首杀依据每回合的首个死亡事件。由于缺少逐回合的补枪和助攻数据，因此不计算 KAST。',
  noteTitle: '复盘笔记', notePlaceholder: '笔记标题', noteBodyPlaceholder: '这里需要复盘什么？', noteCategory: '类别', addNote: '保存笔记',
  noNotes: '此比赛没有笔记。', deleteNote: '删除笔记', noteCategories: { positioning: '站位', utility: '投掷物', trade: '补枪', decision: '决策', positive: '精彩操作' },
  theme: '工作区主题', themeOptions: { light: '浅色', dark: '深色', system: '跟随系统' }, exportWorkspace: '导出工作区', importWorkspace: '导入工作区',
  workspaceImported: '工作区已导入。', workspaceExported: '工作区已下载。', workspaceInvalid: '工作区文件无效或不兼容。', workspaceTooLarge: '工作区文件超过大小限制。', noLocalDemos: '请导入此面板引用的 demo。', unknown: '未提供',
  storageUsed: '已使用的存储空间', close: '关闭',
};

const copyByLocale: Localized< Cs2DemoStudioCopy> = { 'pt-br': ptBrCopy, en: enCopy, es: esCopy, zh: zhCopy };

export const getCs2DemoStudioCopy = (locale: AppLocale): Cs2DemoStudioCopy => pickLocale(copyByLocale, locale);
