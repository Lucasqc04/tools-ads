import type { AppLocale } from '@/lib/i18n/config';
import type { ContentBlock, FaqItem } from '@/types/content';

export type VideoDownloaderLocaleContent = {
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

const ptBr: VideoDownloaderLocaleContent = {
  name: 'Baixar Vídeos do X, Pinterest e Links Diretos',
  shortDescription:
    'Cole um link público do X ou Pinterest, ou o endereço direto de um arquivo de vídeo, para salvar no celular ou computador.',
  primaryKeyword: 'baixar vídeo online grátis',
  secondaryKeywords: [
    'baixar vídeo pelo link',
    'baixador de vídeos online',
    'salvar vídeo do twitter e pinterest',
    'baixar vídeo de link direto',
    'baixar arquivo mp4 por url',
    'baixar vídeo sem aplicativo',
    'extrair áudio mp3 de vídeo',
    'baixar imagem do pinterest',
  ],
  searchIntent:
    'Pessoas que querem salvar um vídeo público do X, um pin público do Pinterest ou um arquivo de vídeo por seu link direto.',
  seoTitle: 'Baixar Vídeos do X, Pinterest e Links Diretos',
  seoDescription:
    'Baixe vídeos públicos do X, vídeos e imagens do Pinterest e arquivos MP4, WebM, MOV e mais por link direto. Grátis e sem cadastro.',
  h1: 'Baixar Vídeos do X, Pinterest e Links Diretos',
  intro:
    'Cole o link de um post público do X ou pin do Pinterest, ou o endereço direto de um arquivo de vídeo. No X, escolha a qualidade; para links diretos, mantenha o formato original.',
  contentBlocks: [
    {
      title: 'Como salvar um vídeo ou imagem pelo link',
      paragraphs: [
        'Esta ferramenta serve para salvar vídeos públicos do X, mídia de pins públicos do Pinterest ou arquivos de vídeo cujo link aponta diretamente para o arquivo. No X, lista os vídeos do post na ordem original e mostra as qualidades disponíveis; no Pinterest, reconhece vários itens quando a página expõe os arquivos públicos.',
        'Copie o link, cole no campo e toque em analisar. Para vídeos do X, escolha a qualidade e baixe um ou mais vídeos em sequência. Pins do Pinterest abrem cada mídia em uma nova aba. Em links diretos, o formato original é mantido e o download acontece no navegador.',
      ],
      list: [
        'Copie o link do post no aplicativo ou no site.',
        'Cole no campo e toque em analisar link.',
        'Confira a prévia e o formato de mídia encontrado.',
        'Para vídeos do X, escolha a qualidade e marque os vídeos desejados. Para links diretos, baixe o formato encontrado; no Pinterest, abra cada mídia e salve pelo navegador.',
      ],
    },
    {
      title: 'Links aceitos e formatos disponíveis',
      paragraphs: [
        'A ferramenta aceita posts públicos do X (x.com e twitter.com), pins públicos de vídeo ou imagem do Pinterest (inclusive pin.it) e links diretos para arquivos de vídeo. Há uma página com instruções específicas para cada tipo de link.',
        'No X, você pode escolher entre as qualidades MP4 e extrair o áudio em MP3 no navegador. No Pinterest, o arquivo abre em outra aba para ser salvo pelo navegador ou player. Links diretos podem apontar para MP4, WebM, MOV, M4V, MKV, AVI, OGV ou 3GP; o formato original é mantido.',
        'Links de posts que exigem login, cookies ou não expõem um arquivo de mídia público não funcionam. A ferramenta não contorna contas privadas nem controles de acesso.',
      ],
    },
    {
      title: 'Limitações, privacidade e uso responsável',
      paragraphs: [
        'Só funcionam posts e pins públicos ainda disponíveis e links diretos para arquivos acessíveis. Conteúdo apagado, protegido, com login ou DRM não pode ser acessado. Em posts do X com vários vídeos, você pode escolher um ou selecionar mais de um para baixar em sequência. Cada arquivo baixado dentro do navegador tem limite de 1 GB.',
        'O link é enviado ao servidor para localizar ou identificar a mídia. O arquivo é obtido diretamente da plataforma ou do endereço de origem; não armazenamos vídeos nem imagens. A conversão para MP3 acontece no seu aparelho. Salve somente conteúdo que você tem direito de usar.',
      ],
    },
  ],
  faq: [
    {
      question: 'Quais plataformas e tipos de mídia funcionam?',
      answer:
        'Posts públicos do X, pins públicos de vídeo ou imagem do Pinterest e links diretos para arquivos MP4, WebM, MOV, M4V, MKV, AVI, OGV ou 3GP.',
    },
    {
      question: 'É grátis e precisa de cadastro?',
      answer: 'É grátis, sem cadastro e sem instalar nada. Funciona no navegador do celular e do computador.',
    },
    {
      question: 'A mídia passa pelo servidor do site?',
      answer:
        'O link é enviado ao servidor para identificar a mídia. O arquivo é obtido diretamente da plataforma ou do endereço original; não é armazenado pelo site nem enviado aos eventos de análise.',
    },
    {
      question: 'Por que o Pinterest abre a mídia em outra aba?',
      answer:
        'Os servidores de mídia do Pinterest não deixam outras páginas lerem o arquivo diretamente. Abrimos a mídia em uma nova aba para você salvar pelo menu do navegador ou do player.',
    },
    {
      question: 'Posso abrir mídia de posts privados ou apagados?',
      answer: 'Não. Apenas conteúdo público e ainda disponível. A ferramenta não contorna login, contas privadas ou proteções das plataformas.',
    },
  ],
};

const en: VideoDownloaderLocaleContent = {
  name: 'Download X, Pinterest and Direct Video Links',
  shortDescription:
    'Paste a public X or Pinterest link, or the direct address of a video file, to save it on your device.',
  primaryKeyword: 'online video downloader',
  secondaryKeywords: [
    'download video from link',
    'save twitter and pinterest videos',
    'download video from direct link',
    'download mp4 file from url',
    'video downloader no app',
    'download video free no sign up',
    'extract mp3 from video',
    'download pinterest image',
  ],
  searchIntent:
    'People who want to save a public X video, a public Pinterest pin or a video file from its direct link.',
  seoTitle: 'Download X, Pinterest and Direct Video Links',
  seoDescription:
    'Download public X videos, Pinterest videos and images, and MP4, WebM, MOV files from direct links. Free and no sign-up.',
  h1: 'Download X, Pinterest and Direct Video Links',
  intro:
    'Paste a public X post or Pinterest pin link, or the direct address of a video file. Choose an available X quality or keep the original format of a direct file.',
  contentBlocks: [
    {
      title: 'How to save a video or image from its link',
      paragraphs: [
        'This tool saves public X videos, media from public Pinterest pins or video files when a link points directly to the file. On X, it lists post videos in their original order and shows available qualities. On Pinterest, it recognizes multiple items when the public page exposes their files.',
        'Copy the link, paste it and tap analyze. Choose a quality and select the X videos to download in sequence. Each Pinterest item opens in a new tab. Direct file links keep their original format and download in your browser.',
      ],
      list: [
        'Copy the post link from the app or the website.',
        'Paste it into the field and tap analyze link.',
        'Check the preview and the media format found.',
        'For X videos, pick a quality. For direct links, save the detected file format; on Pinterest, open and save the media in your browser.',
      ],
    },
    {
      title: 'Supported links and available formats',
      paragraphs: [
        'The tool accepts public X posts, public Pinterest video or image pins (including pin.it short links), and direct links to video files. Each link type has its own page with instructions and limits.',
        'X videos offer the available MP4 qualities and MP3 audio extraction in your browser. Pinterest media opens in a new tab so you can save it from the browser or player menu. Direct links can point to MP4, WebM, MOV, M4V, MKV, AVI, OGV or 3GP files; the original format is preserved.',
        'Links to posts that require login, cookies or do not expose a public media file are not processed. The tool does not bypass private accounts or access controls.',
      ],
    },
    {
      title: 'Limits, privacy and responsible use',
      paragraphs: [
        'Only available public posts, pins and direct file links work. Protected, deleted, login-required or DRM-protected content cannot be reached. For X posts with several videos, choose one or select more than one to download in sequence. Each in-page download is limited to 1 GB.',
        'The link is sent to our server to locate or identify the media. The file comes directly from its platform or source address; we do not store videos or images. MP3 conversion happens on your device. Save only content you have the right to use.',
      ],
    },
  ],
  faq: [
    {
      question: 'Which platforms and media types work?',
      answer:
        'Public X posts, public Pinterest video or image pins, and direct links to MP4, WebM, MOV, M4V, MKV, AVI, OGV or 3GP files.',
    },
    {
      question: 'Is it free and do I need an account?',
      answer: 'It is free, with no sign-up and nothing to install. It works in phone and desktop browsers.',
    },
    {
      question: 'Does the media go through the site server?',
      answer:
        'The link is sent to the server to identify the media. The file is retrieved directly from the platform or original address; it is not stored by the site or sent to analytics.',
    },
    {
      question: 'Why does Pinterest open media in another tab?',
      answer:
        'Pinterest media servers do not let other pages read the file directly. We open the media in a new tab so you can save it from the browser or player menu.',
    },
    {
      question: 'Can I open media from private or deleted posts?',
      answer: 'No. Only public content that is still available. The tool does not bypass logins, private accounts or platform protections.',
    },
  ],
};

const es: VideoDownloaderLocaleContent = {
  name: 'Descargar Videos de X, Pinterest y Enlaces Directos',
  shortDescription:
    'Pega un enlace público de X o Pinterest, o la dirección directa de un archivo de video, para guardarlo en tu dispositivo.',
  primaryKeyword: 'descargar videos online gratis',
  secondaryKeywords: [
    'descargar video con el enlace',
    'guardar videos de twitter y pinterest',
    'descargar video desde enlace directo',
    'descargar archivo mp4 desde url',
    'descargar video sin aplicación',
    'descargador de videos online',
    'extraer audio mp3 de un video',
    'descargar imagen de pinterest',
  ],
  searchIntent:
    'Personas que quieren guardar un video público de X, un pin público de Pinterest o un archivo de video desde su enlace directo.',
  seoTitle: 'Descargar Videos de X, Pinterest y Enlaces Directos',
  seoDescription:
    'Descarga videos públicos de X, videos e imágenes de Pinterest y archivos MP4, WebM, MOV y más por enlace directo. Gratis y sin registro.',
  h1: 'Descargar Videos de X, Pinterest y Enlaces Directos',
  intro:
    'Pega el enlace de una publicación pública de X o un pin de Pinterest, o la dirección directa de un archivo de video. Elige la calidad en X y conserva el formato original de los enlaces directos.',
  contentBlocks: [
    {
      title: 'Cómo guardar un video o una imagen desde su enlace',
      paragraphs: [
        'Esta herramienta permite guardar videos públicos de X, contenido de pines públicos de Pinterest o archivos de video cuando el enlace apunta directamente al archivo. En X, muestra los videos en el orden original y las calidades disponibles. En Pinterest, reconoce varios elementos cuando la página pública expone sus archivos.',
        'Copia el enlace, pégalo y pulsa analizar. Elige una calidad para descargar videos de X en MP4. Los archivos de Pinterest se abren en otra pestaña. Los enlaces directos conservan el formato original y se descargan desde el navegador.',
      ],
      list: [
        'Copia el enlace de la publicación desde la app o la web.',
        'Pégalo en el campo y pulsa analizar enlace.',
        'Revisa la vista previa y el formato de contenido encontrado.',
        'Para videos de X, elige una calidad. Para enlaces directos, guarda el formato detectado; en Pinterest, abre y guarda el contenido desde el navegador.',
      ],
    },
    {
      title: 'Enlaces compatibles y formatos disponibles',
      paragraphs: [
        'La herramienta acepta publicaciones públicas de X, pines públicos de video o imagen de Pinterest (incluidos los enlaces cortos pin.it) y enlaces directos a archivos de video. Cada tipo de enlace tiene su propia página con instrucciones y límites.',
        'En X puedes elegir entre las calidades MP4 y extraer audio a MP3 en el navegador. Los archivos de Pinterest se abren en otra pestaña para guardarlos desde el navegador o el reproductor. Los enlaces directos pueden apuntar a MP4, WebM, MOV, M4V, MKV, AVI, OGV o 3GP; se conserva el formato original.',
        'No se procesan enlaces a publicaciones que requieren iniciar sesión, cookies o no exponen un archivo público. La herramienta no elude cuentas privadas ni controles de acceso.',
      ],
    },
    {
      title: 'Límites, privacidad y uso responsable',
      paragraphs: [
        'Solo funcionan publicaciones y pines públicos disponibles y enlaces directos a archivos accesibles. No se puede acceder a contenido protegido, borrado, con inicio de sesión o DRM. En publicaciones de X con varios videos, puedes elegir uno o seleccionar varios para descargarlos en secuencia. Cada descarga dentro de la página tiene un límite de 1 GB.',
        'El enlace se envía al servidor para localizar o identificar el contenido. El archivo se obtiene directamente de la plataforma o dirección de origen; no almacenamos videos ni imágenes. La conversión a MP3 ocurre en tu dispositivo. Guarda solo contenido que tengas derecho a usar.',
      ],
    },
  ],
  faq: [
    {
      question: '¿Qué plataformas y tipos de contenido funcionan?',
      answer:
        'Publicaciones públicas de X, pines públicos de video o imagen de Pinterest y enlaces directos a archivos MP4, WebM, MOV, M4V, MKV, AVI, OGV o 3GP.',
    },
    {
      question: '¿Es gratis y necesito registrarme?',
      answer: 'Es gratis, sin registro y sin instalar nada. Funciona en el navegador del móvil y del ordenador.',
    },
    {
      question: '¿El contenido pasa por el servidor del sitio?',
      answer:
        'El enlace se envía al servidor para identificar el contenido. El archivo se obtiene directamente de la plataforma o dirección original; el sitio no lo almacena ni lo envía a los eventos de análisis.',
    },
    {
      question: '¿Por qué Pinterest abre el contenido en otra pestaña?',
      answer:
        'Los servidores de Pinterest no permiten que otras páginas lean el archivo directamente. Abrimos el contenido en una pestaña nueva para que lo guardes desde el menú del navegador o del reproductor.',
    },
    {
      question: '¿Puedo abrir contenido de publicaciones privadas o borradas?',
      answer: 'No. Solo contenido público que siga disponible. La herramienta no elude inicios de sesión, cuentas privadas ni protecciones de las plataformas.',
    },
  ],
};

const contentByLocale: Record<AppLocale, VideoDownloaderLocaleContent> = {
  'pt-br': ptBr,
  en,
  es,
  // No Chinese copy yet: the zh pages render English and show the "not translated" notice.
  zh: en,
};

export const getVideoDownloaderContent = (locale: AppLocale): VideoDownloaderLocaleContent =>
  contentByLocale[locale] ?? contentByLocale['pt-br'];

export const videoDownloaderIntro = ptBr.intro;
export const videoDownloaderContentBlocks = ptBr.contentBlocks;
export const videoDownloaderFaq = ptBr.faq;
