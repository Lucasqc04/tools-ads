import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';
import type { ContentBlock } from '@/types/content';
import type { Cs2DemoStudioContent } from '@/data/content/cs2-demo-studio';
import { getCs2DemoStudioContent } from '@/data/content/cs2-demo-studio';

type AliasIntent = 'analyzer' | 'review' | 'replay' | 'match-analysis';
type AliasCopy = {
  sectionTitle: string;
  paragraphs: [string, string];
  intro: (keyword: string) => string;
  seoTitle: (keyword: string) => string;
  seoDescription: (keyword: string) => string;
  searchIntent: (keyword: string) => string;
};

const intentBySlug: Record<string, Partial<Localized< AliasIntent>>> = {
  'analisador-de-demo-cs2': { 'pt-br': 'analyzer' },
  'cs2-demo-viewer': { en: 'analyzer', zh: 'analyzer' },
  'visor-de-demos-de-cs2': { es: 'analyzer' },
  'revisar-demo-cs2': { 'pt-br': 'review', es: 'review' },
  'review-cs2-demo': { en: 'review', zh: 'review' },
  'replay-cs2-online': { 'pt-br': 'replay' },
  'analyze-counter-strike-2-demo': { en: 'match-analysis', zh: 'match-analysis' },
  'analizar-partida-cs2': { es: 'match-analysis' },
};

const copyByLocale: Localized< Record<AliasIntent, AliasCopy>> = {
  'pt-br': {
    analyzer: {
      sectionTitle: 'Abra a partida e encontre os dados importantes',
      intro: (keyword) => `Use ${keyword} para abrir uma gravação Source 2 no navegador e organizar a partida por round. A leitura acontece no seu dispositivo e deixa os eventos principais acessíveis sem procurar manualmente pelo arquivo.`,
      seoTitle: (keyword) => `${keyword} no navegador | CS2 Demo Studio`,
      seoDescription: (keyword) => `Abra uma demo .dem localmente, navegue por rounds, eventos e posições com ${keyword}. A gravação permanece no seu dispositivo.`,
      searchIntent: (keyword) => `Jogadores que buscam ${keyword} para abrir uma demo local do CS2 e identificar rapidamente os dados de cada round.`,
      paragraphs: [
        'O primeiro passo é baixar uma demo que você tem autorização para rever e abrir o arquivo .dem nesta página. A fila valida o formato, mostra o andamento da leitura e guarda os dados processados no navegador. Você pode incluir várias partidas sem misturar seus eventos, posições ou notas.',
        'Depois da leitura, a biblioteca resume mapa, quantidade de rounds, jogadores e duração. Escolha um round para consultar abates, disparos, dano registrado, bomba e granadas. A ferramenta não estima valores que não estejam no arquivo e avisa quando um limite de segurança reduziu a quantidade de amostras.',
      ],
    },
    review: {
      sectionTitle: 'Transforme um round em uma revisão objetiva',
      intro: (keyword) => `${keyword} ajuda a voltar ao ponto certo depois da partida. Escolha o round, encontre eventos da equipe e registre uma nota local ligada ao tick que você quer discutir.`,
      seoTitle: (keyword) => `${keyword} com eventos e notas locais | CS2 Demo Studio`,
      seoDescription: (keyword) => `Revise rounds do CS2 por evento, consulte posições e salve notas de treino no navegador com ${keyword}.`,
      searchIntent: (keyword) => `Jogadores ou treinadores que procuram ${keyword} para revisar decisões de jogo e preparar uma conversa de treino baseada nos eventos.`,
      paragraphs: [
        'Uma revisão útil começa com uma pergunta: a equipe tinha espaço para avançar, havia alguém pronto para trocar o abate ou uma granada mudou a rota? A linha do tempo agrupa os eventos registrados pelo servidor. Ao selecionar um evento, o cursor da visualização vai para o tick correspondente quando a demo fornece uma taxa de ticks utilizável.',
        'Notas de treino ficam no armazenamento local e podem ser organizadas por posicionamento, utilitário, trade, decisão ou jogada positiva. Elas não alteram a demo. Exporte um workspace para guardar notas e referências de rounds; esse arquivo não leva o vídeo, a demo nem os dados completos de posição.',
      ],
    },
    replay: {
      sectionTitle: 'Entenda o que a reprodução mostra',
      intro: (keyword) => `${keyword} apresenta o movimento amostrado dos jogadores ao longo do round, sincronizado com eventos como abates e plant. É uma revisão visual local das posições, não uma gravação de vídeo.`,
      seoTitle: (keyword) => `${keyword} com posições da partida | CS2 Demo Studio`,
      seoDescription: (keyword) => `Percorra uma demo de CS2 por ticks, eventos e posições X/Y locais. Veja os limites de reprodução de ${keyword}.`,
      searchIntent: (keyword) => `Pessoas que procuram ${keyword} para acompanhar o ritmo de um round e rever onde os jogadores estavam quando um evento ocorreu.`,
      paragraphs: [
        'Os marcadores são calculados a partir das posições presentes na demo e desenhados em um plano X/Y. Ao avançar ou voltar, a ferramenta interpola entre amostras próximas; por isso o movimento é resumido e não representa cada atualização original do servidor. Rastros, densidade e seleção de jogador ajudam a encontrar trajetos sem transformar a leitura em um mapa oficial.',
        'Use os controles de velocidade e os marcadores de sincronização para comparar o início da fase ativa, o primeiro abate, o plant ou a primeira granada. Quando um round não contém o evento escolhido, a reprodução usa o início da fase ativa e informa esse ajuste. A imagem de radar e os nomes de callouts não são exibidos nesta versão.',
      ],
    },
    'match-analysis': {
      sectionTitle: 'Use estatísticas como ponto de partida',
      intro: (keyword) => `${keyword} reúne estatísticas disponíveis no arquivo e deixa você relacionar números com rounds e eventos. Os dados são processados localmente para revisão individual ou em equipe.`,
      seoTitle: (keyword) => `${keyword}: estatísticas e rounds | CS2 Demo Studio`,
      seoDescription: (keyword) => `Consulte placar e estatísticas registradas de uma partida de CS2, depois confira rounds e eventos usando ${keyword}.`,
      searchIntent: (keyword) => `Jogadores e treinadores que procuram ${keyword} para contextualizar o placar com os eventos registrados na partida.`,
      paragraphs: [
        'O placar reúne os campos disponíveis no estado final dos jogadores, incluindo abates, mortes, assistências, dano, headshots, dano de utilitário e inimigos cegados. Esses números ajudam a localizar partes da partida que merecem revisão, mas não explicam sozinhos as decisões, a função de cada jogador ou o contexto de uma troca.',
        'Não calcule ADR, KAST ou outras métricas derivadas a partir de valores incompletos. A interface informa apenas o que o parser consegue ler e permite abrir qualquer round para consultar os eventos e as posições amostradas. Use a linha do tempo para validar a interpretação do placar antes de tirar conclusões sobre a partida.',
      ],
    },
  },
  en: {
    analyzer: {
      sectionTitle: 'Open a match and find the useful details',
      intro: (keyword) => `Use ${keyword} to open a Source 2 recording in your browser and group the match by round. Processing stays on your device, so the main events are available without manually searching through the demo.`,
      seoTitle: (keyword) => `${keyword} in your browser | CS2 Demo Studio`,
      seoDescription: (keyword) => `Open a local .dem file and browse rounds, events, and positions with ${keyword}. The match stays on your device.`,
      searchIntent: (keyword) => `Players searching for ${keyword} to open a local CS2 demo and find the important details of each round.`,
      paragraphs: [
        'Start with a demo you are allowed to review and open the .dem file on this page. The queue checks the format, reports parsing progress, and saves extracted data in this browser. Add multiple matches without mixing their events, positions, or notes.',
        'After parsing, the library summarizes the map, round count, players, and duration. Choose a round to inspect kills, shots, recorded damage, bomb events, and grenades. The tool does not estimate values that are missing from the file and warns when a safety cap limits the number of samples.',
      ],
    },
    review: {
      sectionTitle: 'Turn a round into a focused review',
      intro: (keyword) => `${keyword} helps you return to the right moment after a match. Choose a round, find team events, and save a local note linked to the tick you want to discuss.`,
      seoTitle: (keyword) => `${keyword} with events and local notes | CS2 Demo Studio`,
      seoDescription: (keyword) => `Review CS2 rounds by event, inspect positions, and save browser-only training notes with ${keyword}.`,
      searchIntent: (keyword) => `Players and coaches searching for ${keyword} to review decisions and prepare a practice conversation around match events.`,
      paragraphs: [
        'A useful review starts with a question: did the team have room to advance, was a teammate ready to trade, or did utility change the route? The timeline groups events recorded by the server. Selecting an event moves the view to its tick when the demo provides a usable tick rate.',
        'Training notes stay in local browser storage and can be tagged as positioning, utility, trade, decision, or positive play. They do not change the source demo. Export a workspace to keep notes and round references; it does not contain video, the demo file, or full position data.',
      ],
    },
    replay: {
      sectionTitle: 'Know what the replay view shows',
      intro: (keyword) => `${keyword} shows sampled player movement over a round and can align it with events such as kills or a bomb plant. It is a local visual review of positions, not a video recording.`,
      seoTitle: (keyword) => `${keyword} with match positions | CS2 Demo Studio`,
      seoDescription: (keyword) => `Move through a CS2 demo by ticks, events, and local X/Y positions. Learn what ${keyword} can replay.`,
      searchIntent: (keyword) => `People looking for ${keyword} to follow a round and review where players were when an event happened.`,
      paragraphs: [
        'Markers come from positions in the demo and appear on an X/Y plane. As you move through the round, the tool interpolates between nearby samples; motion is therefore summarized and does not show every original server update. Trails, density, and player selection help trace routes without presenting an unverified official map.',
        'Use playback speed and synchronization anchors to compare active-phase start, first kill, bomb plant, or first utility. If a round lacks the selected event, playback falls back to active-phase start and tells you. This version does not draw a radar image or identify map callouts.',
      ],
    },
    'match-analysis': {
      sectionTitle: 'Use the scoreboard as a starting point',
      intro: (keyword) => `${keyword} brings together statistics available in the file and lets you relate numbers to rounds and events. Data is processed locally for individual or team review.`,
      seoTitle: (keyword) => `${keyword}: match statistics and rounds | CS2 Demo Studio`,
      seoDescription: (keyword) => `Check a CS2 match scoreboard and recorded statistics, then inspect rounds and events with ${keyword}.`,
      searchIntent: (keyword) => `Players and coaches searching for ${keyword} to put a match scoreboard in context with recorded events.`,
      paragraphs: [
        'The scoreboard lists fields available from final player state, including kills, deaths, assists, damage, headshots, utility damage, and enemies flashed. These values can help locate moments worth reviewing, but they do not explain decisions, player roles, or the context behind a trade on their own.',
        'Do not infer ADR, KAST, or other derived metrics from incomplete values. The interface reports only what the parser can read and lets you open each round to inspect events and sampled positions. Check the timeline before drawing conclusions from a match statistic.',
      ],
    },
  },
  es: {
    analyzer: {
      sectionTitle: 'Abre una partida y localiza sus datos clave',
      intro: (keyword) => `Usa ${keyword} para abrir una grabación Source 2 en el navegador y organizar la partida por ronda. El procesamiento ocurre en tu dispositivo y facilita encontrar los eventos principales.`,
      seoTitle: (keyword) => `${keyword} en el navegador | CS2 Demo Studio`,
      seoDescription: (keyword) => `Abre un archivo .dem local y consulta rondas, eventos y posiciones con ${keyword}. La partida permanece en tu dispositivo.`,
      searchIntent: (keyword) => `Jugadores que buscan ${keyword} para abrir una demo local de CS2 y consultar los datos importantes de cada ronda.`,
      paragraphs: [
        'Empieza con una demo que tengas permiso para revisar y abre el archivo .dem en esta página. La cola comprueba el formato, muestra el avance del análisis y guarda los datos extraídos en este navegador. Puedes añadir varias partidas sin mezclar eventos, posiciones ni notas.',
        'Al terminar, la biblioteca resume el mapa, las rondas, los jugadores y la duración. Elige una ronda para consultar bajas, disparos, daño registrado, bomba y granadas. La herramienta no estima datos que faltan en el archivo y avisa cuando un límite de seguridad reduce las muestras.',
      ],
    },
    review: {
      sectionTitle: 'Convierte una ronda en una revisión concreta',
      intro: (keyword) => `${keyword} permite volver al momento adecuado después de la partida. Elige una ronda, localiza eventos del equipo y guarda una nota local vinculada al tick que quieras comentar.`,
      seoTitle: (keyword) => `${keyword} con eventos y notas locales | CS2 Demo Studio`,
      seoDescription: (keyword) => `Revisa rondas de CS2 por evento, consulta posiciones y guarda notas de entrenamiento en el navegador con ${keyword}.`,
      searchIntent: (keyword) => `Jugadores y entrenadores que buscan ${keyword} para revisar decisiones y preparar una sesión de práctica con eventos de la partida.`,
      paragraphs: [
        'Una revisión útil empieza con una pregunta: ¿el equipo podía avanzar, alguien estaba listo para intercambiar la baja o una granada cambió la ruta? La línea de tiempo agrupa los eventos registrados por el servidor. Al elegir un evento, la vista salta a su tick si la demo proporciona una tasa de ticks válida.',
        'Las notas de entrenamiento permanecen en el almacenamiento local del navegador y se clasifican como posicionamiento, utilidad, trade, decisión o jugada positiva. No modifican la demo. Exporta un workspace para conservar notas y referencias de rondas; no incluye video, la demo ni todas las posiciones.',
      ],
    },
    replay: {
      sectionTitle: 'Qué muestra la vista de replay',
      intro: (keyword) => `${keyword} muestra el movimiento muestreado durante una ronda y puede sincronizarlo con bajas o con el plant de bomba. Es una revisión visual local de posiciones, no una grabación de video.`,
      seoTitle: (keyword) => `${keyword} con posiciones de la partida | CS2 Demo Studio`,
      seoDescription: (keyword) => `Recorre una demo de CS2 por ticks, eventos y posiciones X/Y locales. Conoce los límites de ${keyword}.`,
      searchIntent: (keyword) => `Personas que buscan ${keyword} para seguir el ritmo de una ronda y revisar dónde estaban los jugadores cuando ocurrió un evento.`,
      paragraphs: [
        'Los marcadores se obtienen de las posiciones de la demo y aparecen en un plano X/Y. Al avanzar, la herramienta interpola entre muestras cercanas; por eso el movimiento es resumido y no representa cada actualización original del servidor. Los rastros, la densidad y la selección de jugador ayudan a seguir rutas sin mostrar un mapa oficial sin validar.',
        'Usa la velocidad y los marcadores de sincronización para comparar el inicio de la fase activa, la primera baja, el plant o la primera granada. Si falta el evento elegido, la reproducción vuelve al inicio de la fase activa y lo indica. Esta versión no dibuja un radar ni reconoce zonas del mapa.',
      ],
    },
    'match-analysis': {
      sectionTitle: 'Relaciona el marcador con lo ocurrido',
      intro: (keyword) => `${keyword} reúne las estadísticas presentes en el archivo para que puedas relacionar los números con rondas y eventos. Los datos se procesan localmente para revisar la partida en equipo.`,
      seoTitle: (keyword) => `${keyword}: estadísticas y rondas | CS2 Demo Studio`,
      seoDescription: (keyword) => `Consulta el marcador y las estadísticas registradas de una partida de CS2 y revisa rondas con ${keyword}.`,
      searchIntent: (keyword) => `Jugadores y entrenadores que buscan ${keyword} para entender el marcador junto con los eventos registrados en la partida.`,
      paragraphs: [
        'El marcador muestra los campos disponibles al final de la partida: bajas, muertes, asistencias, daño, headshots, daño de utilidad y enemigos cegados. Estas cifras pueden señalar momentos para revisar, pero por sí solas no explican decisiones, roles ni el contexto de un intercambio.',
        'No se estiman ADR, KAST ni otras métricas derivadas a partir de datos incompletos. La interfaz solo presenta lo que el parser puede leer y permite abrir cada ronda para consultar eventos y posiciones muestreadas. Comprueba la línea de tiempo antes de sacar conclusiones sobre una estadística.',
      ],
    },
  },
  zh: {
    analyzer: {
      sectionTitle: '打开比赛并找到关键记录',
      intro: (keyword) => `使用 ${keyword} 在浏览器中打开 Source 2 录像，并按回合整理比赛。文件在本机处理，便于查找服务器记录的主要事件。`,
      seoTitle: (keyword) => `${keyword} 浏览器工具 | CS2 Demo Studio`,
      seoDescription: (keyword) => `在本机打开 .dem 文件，查看回合、事件和位置。使用 ${keyword}，比赛文件不会离开你的设备。`,
      searchIntent: (keyword) => `搜索 ${keyword} 并希望本地打开 CS2 demo、查看各回合主要数据的玩家。`,
      paragraphs: [
        '先准备一份你有权查看的 demo，然后在此页面打开 .dem 文件。导入队列会检查格式、显示解析进度，并将提取的数据保存在当前浏览器。可以添加多场比赛，事件、位置和训练笔记会按比赛分开保存。',
        '解析完成后，比赛库会显示地图、回合数、玩家和时长。选择一个回合即可查看击杀、开火、伤害、炸弹和投掷物事件。工具不会估算文件中没有的数据；当安全限制减少位置样本时，界面会显示提示。',
      ],
    },
    review: {
      sectionTitle: '让回合复盘更有针对性',
      intro: (keyword) => `使用 ${keyword} 在赛后返回关键时刻，按回合查找队伍事件，并为需要讨论的 tick 保存本地训练笔记。`,
      seoTitle: (keyword) => `${keyword}：事件与本地笔记 | CS2 Demo Studio`,
      seoDescription: (keyword) => `按事件复盘 CS2 回合、查看位置并在浏览器保存训练笔记。了解 ${keyword} 的本地工作方式。`,
      searchIntent: (keyword) => `搜索 ${keyword}，希望围绕比赛事件复盘决策并准备团队训练的玩家或教练。`,
      paragraphs: [
        '有效的复盘可以从一个问题开始：队伍是否有推进空间，队友是否能及时补枪，或者投掷物是否改变了路线？时间线按服务器事件整理记录。选择事件后，如果 demo 提供了可用的 tick rate，位置视图会跳转到对应 tick。',
        '训练笔记保存在当前浏览器，可按站位、投掷物、补枪、决策或精彩操作分类。笔记不会修改源 demo。导出的 workspace 包含笔记和回合引用，不包含视频、demo 文件或完整位置数据。',
      ],
    },
    replay: {
      sectionTitle: '了解回放视图包含的内容',
      intro: (keyword) => `${keyword}按时间展示回合内采样到的玩家位置，并可与击杀或下包等事件同步。它是本地位置复盘视图，不是视频录像。`,
      seoTitle: (keyword) => `${keyword}：比赛位置复盘 | CS2 Demo Studio`,
      seoDescription: (keyword) => `按 tick 和事件浏览本地 X/Y 位置，了解 ${keyword} 能呈现的回放范围。`,
      searchIntent: (keyword) => `搜索 ${keyword}，希望追踪回合节奏并查看事件发生时玩家所在位置的人。`,
      paragraphs: [
        '位置标记来自 demo，并显示在 X/Y 坐标平面上。拖动时间轴时，工具会在相邻样本之间插值，因此移动轨迹是摘要，不会展示服务器记录的每次更新。轨迹、密度和玩家选择有助于观察路线，但不会把未验证的地图冒充官方雷达。',
        '使用播放速度和同步标记比较活跃阶段开始、首杀、下包或首次投掷物。如果回合缺少选定事件，播放会回退到活跃阶段开始，并显示提示。当前版本不绘制雷达图，也不会识别地图区域名称。',
      ],
    },
    'match-analysis': {
      sectionTitle: '结合回合事件理解数据',
      intro: (keyword) => `${keyword}汇总文件中可读取的比赛统计，并帮助你把数据与回合和事件联系起来。所有处理都在本机完成，适合个人或团队复盘。`,
      seoTitle: (keyword) => `${keyword}：比赛统计与回合 | CS2 Demo Studio`,
      seoDescription: (keyword) => `查看 CS2 比赛记分板和文件中的统计数据，再用 ${keyword} 检查回合与事件。`,
      searchIntent: (keyword) => `搜索 ${keyword} 并希望结合比赛记录理解记分板数据的玩家或教练。`,
      paragraphs: [
        '记分板列出玩家最终状态中可读取的字段，包括击杀、死亡、助攻、伤害、爆头、道具伤害和致盲人数。这些数字可以帮助定位值得复盘的片段，但单独看无法说明决策、玩家职责或交换背后的上下文。',
        '数据不完整时，工具不会推算 ADR、KAST 或其他衍生指标。界面只展示解析器能够读取的字段，并允许打开回合查看事件和采样位置。对统计数据作出判断前，先检查对应的时间线。',
      ],
    },
  },
};

export const getCs2DemoStudioAliasContent = (
  slug: string,
  locale: AppLocale,
  keyword: string,
): {
  title: string;
  intro: string;
  seoTitle: string;
  seoDescription: string;
  searchIntent: string;
  keywords: string[];
  contentBlocks: ContentBlock[];
  faq: Cs2DemoStudioContent['faq'];
} | undefined => {
  const intent = intentBySlug[slug]?.[locale];
  if (!intent) return undefined;

  const copy = pickLocale(copyByLocale, locale)[intent];
  const base = getCs2DemoStudioContent(locale);
  const contextualBlock: ContentBlock = {
    title: copy.sectionTitle,
    paragraphs: copy.paragraphs.map((paragraph) => paragraph.replaceAll('{keyword}', keyword)),
  };

  return {
    title: 'CS2 Demo Studio — ' + keyword,
    intro: copy.intro(keyword),
    seoTitle: copy.seoTitle(keyword),
    seoDescription: copy.seoDescription(keyword),
    searchIntent: copy.searchIntent(keyword),
    keywords: [keyword, ...base.secondaryKeywords.filter((item) => item.toLowerCase() !== keyword.toLowerCase())],
    contentBlocks: [contextualBlock, ...base.contentBlocks],
    faq: base.faq,
  };
};
