import { frVideoDownloaderPlatforms } from '@/data/i18n/fr/video-downloader';
import { zhVideoDownloaderPlatforms } from '@/data/i18n/zh/video-downloader';
import type { VideoPlatformId } from '@/lib/video-downloader/types';
import type { ContentBlock, FaqItem } from '@/types/content';
import type { Localized } from '@/lib/i18n/config';

export type VideoDownloaderPlatformContent = {
  title: string;
  intro: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  placeholder: string;
  /** Short line shown next to the input, specific to what this platform delivers. */
  hint: string;
  contentBlocks: ContentBlock[];
  faq: FaqItem[];
};

type PlatformContentMap = Record<VideoPlatformId, Localized< VideoDownloaderPlatformContent>>;

const twitterPt: VideoDownloaderPlatformContent = {
  title: 'Baixar Vídeo do Twitter (X) em MP4',
  intro:
    'Cole o link de um post público do X ou Twitter e baixe o vídeo ou GIF em MP4, escolhendo entre as qualidades que o post tem. O arquivo vem direto da plataforma para o seu navegador.',
  seoTitle: 'Baixar Vídeo do Twitter (X) Grátis | MP4 e MP3',
  seoDescription:
    'Baixe vídeos e GIFs do Twitter (X) pelo link, escolha a qualidade em MP4 ou extraia o áudio em MP3. Grátis, sem cadastro e direto no navegador.',
  keywords: ['baixar video do twitter', 'baixar video do x', 'download twitter video', 'salvar gif do twitter', 'extrair audio do twitter'],
  placeholder: 'https://x.com/usuario/status/1234567890',
  hint: 'Aceita links x.com e twitter.com, inclusive com /video/1 no final.',
  contentBlocks: [
    {
      title: 'Como baixar um vídeo do Twitter (X)',
      paragraphs: [
        'No aplicativo ou no site do X, abra o post com o vídeo, toque em compartilhar e escolha copiar link. Cole o endereço no campo acima e toque em analisar. A página lê os dados públicos do post e mostra cada vídeo encontrado na ordem original, com miniatura, duração e versões MP4 disponíveis.',
        'Escolha a qualidade e toque em baixar. Em posts com vários vídeos, selecione um ou mais para baixar em sequência. Os arquivos são transferidos direto do X para o navegador, com barra de progresso, e salvos no aparelho.',
      ],
      list: [
        'Cada vídeo costuma ter versões de 270p a 720p; vídeos enviados em alta podem ter 1080p ou mais.',
        'Posts com GIF animado são entregues como MP4 sem áudio.',
        'O botão de MP3 converte o som no seu dispositivo, sem enviar o vídeo a nenhum servidor.',
      ],
    },
    {
      title: 'Qual qualidade escolher',
      paragraphs: [
        'A lista mostra apenas as versões que o X realmente oferece para o post, da maior para a menor. Para assistir em tela cheia ou editar, use a maior resolução; para mandar por mensagem ou economizar plano de dados, uma versão de 360p ou 480p costuma bastar e gera arquivos bem menores.',
        'Quando o servidor informa o tamanho exato, ele aparece ao lado da qualidade. Se esse dado não estiver disponível, mostramos uma estimativa com base na taxa de bits e na duração. O tamanho recebido também aparece durante e depois do download.',
      ],
    },
    {
      title: 'O que não funciona e por quê',
      paragraphs: [
        'Posts de contas protegidas, tweets apagados e conteúdo que o X exige login para mostrar não podem ser acessados. Cada arquivo tem limite de 1 GB no navegador. Vídeos que só existem em lista HLS, sem versão MP4, não são oferecidos para download.',
        'Baixe somente vídeos que você tem direito de salvar. A ferramenta usa apenas as informações públicas do post e não contorna nenhuma proteção.',
      ],
    },
  ],
  faq: [
    {
      question: 'Funciona com links twitter.com e x.com?',
      answer: 'Sim. Os dois domínios são aceitos, inclusive links copiados do celular com parâmetros extras e terminados em /video/1.',
    },
    {
      question: 'Consigo baixar só o áudio do vídeo?',
      answer:
        'Sim. Depois de analisar o link, use a opção de extrair áudio em MP3. A conversão acontece no seu navegador e o primeiro uso carrega o conversor, o que pode levar alguns instantes.',
    },
    {
      question: 'Por que o GIF vem sem som?',
      answer: 'O X guarda GIFs como vídeos MP4 curtos sem faixa de áudio. Por isso o arquivo baixado também não tem som.',
    },
    {
      question: 'Por que aparece que o post não está disponível?',
      answer: 'O post pode ter sido apagado, ser de uma conta protegida ou exigir login para ser exibido. Nesses casos não há como acessar o vídeo.',
    },
  ],
};

const twitterEn: VideoDownloaderPlatformContent = {
  title: 'Download Twitter (X) Vídeos as MP4',
  intro:
    'Paste the link of a public X or Twitter post and download the video or GIF as MP4, choosing from the qualities the post has. The file comes straight from the platform to your browser.',
  seoTitle: 'Free Twitter (X) Video Downloader | MP4 and MP3',
  seoDescription:
    'Download Twitter (X) videos and GIFs from the link, pick the MP4 quality or extract the audio as MP3. Free, no sign-up and right in your browser.',
  keywords: ['download twitter video', 'twitter video downloader', 'x video downloader', 'save twitter gif', 'extract audio from twitter video'],
  placeholder: 'https://x.com/username/status/1234567890',
  hint: 'Accepts x.com and twitter.com links, including ones ending in /video/1.',
  contentBlocks: [
    {
      title: 'How to download a Twitter (X) video',
      paragraphs: [
        'In the X app or website, open the post with the video, tap share and choose copy link. Paste the address in the field above and tap analyze. The page reads public post data and lists each video in its original order, with a thumbnail, duration and the available MP4 versions.',
        'Pick a quality and tap download. For posts with several videos, select one or more to download in sequence. Files are transferred straight from X to your browser, with a progress bar, and saved on your device.',
      ],
      list: [
        'Each video usually has versions from 270p to 720p; clips uploaded in high quality can offer 1080p or more.',
        'Posts with an animated GIF are delivered as an MP4 without audio.',
        'The MP3 button converts the sound on your device, without sending the video to any server.',
      ],
    },
    {
      title: 'Which quality to choose',
      paragraphs: [
        'The list shows only the versions X really offers for the post, from largest to smallest. To watch full screen or edit, use the highest resolution; to send in a message or save mobile data, a 360p or 480p version is usually enough and produces much smaller files.',
        'When the server provides an exact size, it appears next to the quality. If not, we show an estimate based on bitrate and duration. The received file size also appears during and after download.',
      ],
    },
    {
      title: 'What does not work and why',
      paragraphs: [
        'Posts from protected accounts, deleted tweets and content X requires a login to show cannot be reached. Each file has a 1 GB in-browser limit. Ongoing live broadcasts and videos that only exist as an HLS playlist are not offered for download.',
        'Download only videos you have the right to save. The tool uses just the public information of the post and does not bypass any protection.',
      ],
    },
  ],
  faq: [
    {
      question: 'Does it work with twitter.com and x.com links?',
      answer: 'Yes. Both domains are accepted, including links copied from a phone with extra parameters or ending in /video/1.',
    },
    {
      question: 'Can I download only the audio?',
      answer:
        'Yes. After analyzing the link, use the extract audio (MP3) option. The conversion runs in your browser and the first use loads the converter, which can take a moment.',
    },
    {
      question: 'Why does the GIF have no sound?',
      answer: 'X stores GIFs as short MP4 videos with no audio track, so the downloaded file has no sound either.',
    },
    {
      question: 'Why does it say the post is unavailable?',
      answer: 'The post may have been deleted, belong to a protected account or require a login to be displayed. In those cases the video cannot be reached.',
    },
  ],
};

const twitterEs: VideoDownloaderPlatformContent = {
  title: 'Descargar Videos de Twitter (X) en MP4',
  intro:
    'Pega el enlace de una publicación pública de X o Twitter y descarga el video o GIF en MP4, eligiendo entre las calidades que tenga. El archivo llega directo de la plataforma a tu navegador.',
  seoTitle: 'Descargar Videos de Twitter (X) Gratis | MP4 y MP3',
  seoDescription:
    'Descarga videos y GIF de Twitter (X) con el enlace, elige la calidad en MP4 o extrae el audio en MP3. Gratis, sin registro y directo en el navegador.',
  keywords: ['descargar video de twitter', 'descargar video de x', 'guardar gif de twitter', 'bajar videos de twitter', 'extraer audio de twitter'],
  placeholder: 'https://x.com/usuario/status/1234567890',
  hint: 'Acepta enlaces de x.com y twitter.com, incluso los que terminan en /video/1.',
  contentBlocks: [
    {
      title: 'Cómo descargar un video de Twitter (X)',
      paragraphs: [
        'En la app o la web de X, abre la publicación con el video, pulsa compartir y elige copiar enlace. Pega la dirección en el campo de arriba y pulsa analizar. La página lee los datos públicos de la publicación y muestra cada video encontrado en el orden original, con miniatura, duración y las versiones MP4 disponibles.',
        'Elige una calidad y pulsa descargar. En publicaciones con varios videos, selecciona uno o más para descargarlos en secuencia. Los archivos se transfieren directamente de X al navegador, con barra de progreso, y se guardan en el dispositivo.',
      ],
      list: [
        'Cada video suele tener versiones de 270p a 720p; los subidos en alta calidad pueden ofrecer 1080p o más.',
        'Las publicaciones con GIF animado se entregan como MP4 sin audio.',
        'El botón de MP3 convierte el sonido en tu dispositivo, sin enviar el video a ningún servidor.',
      ],
    },
    {
      title: 'Qué calidad elegir',
      paragraphs: [
        'La lista muestra solo las versiones que X realmente ofrece para la publicación, de mayor a menor. Para verlo en pantalla completa o editarlo usa la mayor resolución; para enviarlo por mensaje o ahorrar datos, una versión de 360p o 480p suele bastar y genera archivos mucho más pequeños.',
        'Cuando el servidor informa el tamaño exacto, aparece junto a la calidad. Si ese dato no está disponible, mostramos una estimación basada en la tasa de bits y la duración. El tamaño recibido también aparece durante y después de la descarga.',
      ],
    },
    {
      title: 'Qué no funciona y por qué',
      paragraphs: [
        'Las publicaciones de cuentas protegidas, los tuits borrados y el contenido que X solo muestra con sesión iniciada no son accesibles. Cada archivo tiene un límite de 1 GB en el navegador. Las transmisiones en vivo en curso y los videos que solo existen como lista HLS no se ofrecen para descargar.',
        'Descarga solo videos que tengas derecho a guardar. La herramienta usa únicamente la información pública de la publicación y no elude ninguna protección.',
      ],
    },
  ],
  faq: [
    {
      question: '¿Funciona con enlaces de twitter.com y x.com?',
      answer: 'Sí. Se aceptan ambos dominios, incluso enlaces copiados desde el móvil con parámetros extra o terminados en /video/1.',
    },
    {
      question: '¿Puedo descargar solo el audio?',
      answer:
        'Sí. Tras analizar el enlace, usa la opción de extraer audio en MP3. La conversión se hace en tu navegador y el primer uso carga el conversor, lo que puede tardar un momento.',
    },
    {
      question: '¿Por qué el GIF no tiene sonido?',
      answer: 'X guarda los GIF como videos MP4 cortos sin pista de audio, así que el archivo descargado tampoco tiene sonido.',
    },
    {
      question: '¿Por qué dice que la publicación no está disponible?',
      answer: 'Puede haberse borrado, ser de una cuenta protegida o exigir inicio de sesión para mostrarse. En esos casos no se puede acceder al video.',
    },
  ],
};

const pinterestPt: VideoDownloaderPlatformContent = {
  title: 'Baixar Vídeos e Imagens do Pinterest pelo Link do Pin',
  intro:
    'Cole o link de um pin público de vídeo ou imagem do Pinterest, inclusive pin.it, e abra o arquivo para salvar no aparelho. Sem cadastro.',
  seoTitle: 'Baixar Vídeos e Imagens do Pinterest pelo Link do Pin',
  seoDescription:
    'Encontre o arquivo de vídeo ou imagem de um pin público do Pinterest pelo link, inclusive pin.it. Grátis e sem cadastro.',
  keywords: ['baixar video do pinterest', 'baixar imagem do pinterest', 'download pinterest video', 'salvar imagem do pin', 'baixar pin pin.it'],
  placeholder: 'https://www.pinterest.com/pin/1234567890123/',
  hint: 'Aceita links de pin do Pinterest e links curtos pin.it.',
  contentBlocks: [
    {
      title: 'Como salvar um vídeo ou imagem de um pin',
      paragraphs: [
        'No Pinterest, abra o pin de vídeo ou imagem, toque em compartilhar e copie o link. Cole aqui e toque em analisar. Quando a página pública expõe várias mídias, elas aparecem na ordem do pin, com prévias individuais.',
        'Cada mídia abre em uma nova aba. Para imagens, use o menu do navegador ou o botão direito para salvar. Para vídeos, use o menu do player. No celular, toque e segure a imagem ou o vídeo.',
      ],
      list: [
        'Links curtos pin.it são resolvidos automaticamente para o pin original.',
        'Links de países diferentes, como br.pinterest.com, funcionam normalmente.',
        'A ferramenta abre a imagem pública disponível ou o arquivo MP4 publicado para o pin de vídeo.',
      ],
    },
    {
      title: 'Por que a mídia abre em outra aba',
      paragraphs: [
        'Os servidores de mídia do Pinterest não permitem que outras páginas leiam o arquivo dentro do navegador. Por isso a mídia abre em uma nova aba; não retransmitimos o arquivo pelo nosso servidor.',
        'O link aberto aponta para o arquivo publicado pelo Pinterest. Se o autor apagar o pin ou o endereço da mídia expirar, o arquivo deixa de estar disponível.',
      ],
    },
    {
      title: 'Limitações dos pins',
      paragraphs: [
        'Funciona com pins públicos de vídeo ou imagem quando o Pinterest expõe o arquivo da mídia. Pins de contas ou quadros secretos, conteúdo removido e formatos sem arquivo público acessível não podem ser abertos.',
        'Imagens e vídeos podem pertencer a outras pessoas. Salve apenas material que você tem direito de usar, como seus próprios pins ou conteúdo com autorização do autor.',
      ],
    },
  ],
  faq: [
    {
      question: 'Funciona com links curtos pin.it?',
      answer: 'Sim. O link curto é resolvido para o pin original e só então o vídeo é procurado.',
    },
    {
      question: 'Por que o vídeo ou imagem abre em outra aba?',
      answer:
        'O Pinterest não permite que outras páginas leiam a mídia diretamente. O arquivo abre em uma nova aba para você salvar pelo menu do navegador ou do player.',
    },
    {
      question: 'Por que o link não mostra uma imagem ou vídeo?',
      answer: 'O pin pode ser privado, ter sido removido ou não expor um arquivo público compatível.',
    },
    {
      question: 'Posso escolher a qualidade?',
      answer: 'Só quando o pin oferece mais de uma versão. A maioria publica um único MP4, e a ferramenta mostra exatamente o que foi encontrado.',
    },
  ],
};

const pinterestEn: VideoDownloaderPlatformContent = {
  title: 'Download Pinterest Videos and Images from a Pin Link',
  intro:
    'Paste the link of a public Pinterest video or image pin, including pin.it short links, and open its file to save it. No sign-up.',
  seoTitle: 'Download Pinterest Videos and Images from a Pin Link',
  seoDescription:
    'Find the video or image file of a public Pinterest pin from its link, including pin.it. Free and no sign-up.',
  keywords: ['download pinterest video', 'download pinterest image', 'pinterest video downloader', 'save pinterest pin image', 'pin.it download'],
  placeholder: 'https://www.pinterest.com/pin/1234567890123/',
  hint: 'Accepts Pinterest pin links and pin.it short links.',
  contentBlocks: [
    {
      title: 'How to save a video or image pin',
      paragraphs: [
        'On Pinterest, open a video or image pin, tap share and copy the link. Paste it here and tap analyze. When the public page exposes several items, previews appear in the pin’s original order.',
        'Each item opens in a new tab. Save images from the browser menu or with a right click; save videos from the player menu. On a phone, press and hold the image or video.',
      ],
      list: [
        'pin.it short links are resolved automatically to the original pin.',
        'Links from other countries, such as br.pinterest.com, work normally.',
        'The tool opens the public image file or the MP4 file published for a video pin.',
      ],
    },
    {
      title: 'Why media opens in another tab',
      paragraphs: [
        'Pinterest media servers do not let other pages read the file inside the browser. The media therefore opens in a new tab; we do not relay the file through our server.',
        'The link points to the file published by Pinterest. If the author deletes the pin or the media address expires, the file is no longer available.',
      ],
    },
    {
      title: 'Limits of pins',
      paragraphs: [
        'It works with public video or image pins when Pinterest exposes a media file. Pins from secret accounts or boards, removed content and formats without a public file cannot be opened.',
        'Images and videos may belong to someone else. Save only material you have the right to use, such as your own pins or content with the author’s permission.',
      ],
    },
  ],
  faq: [
    {
      question: 'Does it work with pin.it short links?',
      answer: 'Yes. The short link is resolved to the original pin and only then is the video looked up.',
    },
    {
      question: 'Why does the video or image open in another tab?',
      answer:
        'Pinterest does not let other pages read the media directly. The file opens in a new tab so you can save it from the browser or player menu.',
    },
    {
      question: 'Why does the link show no image or video?',
      answer: 'The pin may be private, removed or may not expose a supported public media file.',
    },
    {
      question: 'Can I choose the quality?',
      answer: 'Only when the pin offers more than one version. Most publish a single MP4, and the tool shows exactly what was found.',
    },
  ],
};

const pinterestEs: VideoDownloaderPlatformContent = {
  title: 'Descargar Videos e Imágenes de Pinterest con el Enlace del Pin',
  intro:
    'Pega el enlace de un pin público de video o imagen de Pinterest, incluidos los enlaces cortos pin.it, y abre el archivo para guardarlo. Sin registro.',
  seoTitle: 'Descargar Videos e Imágenes de Pinterest con el Enlace del Pin',
  seoDescription:
    'Encuentra el archivo de video o imagen de un pin público de Pinterest con su enlace, incluido pin.it. Gratis y sin registro.',
  keywords: ['descargar video de pinterest', 'descargar imagen de pinterest', 'bajar video de pinterest', 'guardar imagen de un pin', 'descargar pin.it'],
  placeholder: 'https://www.pinterest.com/pin/1234567890123/',
  hint: 'Acepta enlaces de pin de Pinterest y enlaces cortos pin.it.',
  contentBlocks: [
    {
      title: 'Cómo guardar un vídeo o imagen de un pin',
      paragraphs: [
        'En Pinterest, abre un pin de video o imagen, pulsa compartir y copia el enlace. Pégalo aquí y pulsa analizar. Cuando la página pública expone varios elementos, aparecen en el orden original del pin y con vistas previas individuales.',
        'Cada elemento se abre en una pestaña nueva. Guarda las imágenes desde el menú del navegador o con clic derecho; guarda los videos desde el menú del reproductor. En el móvil, mantén pulsada la imagen o el video.',
      ],
      list: [
        'Los enlaces cortos pin.it se resuelven automáticamente al pin original.',
        'Los enlaces de otros países, como es.pinterest.com, funcionan con normalidad.',
        'La herramienta abre el archivo de imagen público o el MP4 publicado para un pin de video.',
      ],
    },
    {
      title: 'Por qué el contenido se abre en otra pestaña',
      paragraphs: [
        'Los servidores de medios de Pinterest no permiten que otras páginas lean el archivo dentro del navegador. Por eso el contenido se abre en una pestaña nueva; no retransmitimos el archivo por nuestro servidor.',
        'El enlace apunta al archivo publicado por Pinterest. Si el autor borra el pin o la dirección de la imagen o el video caduca, el archivo deja de estar disponible.',
      ],
    },
    {
      title: 'Límites de los pines',
      paragraphs: [
        'Funciona con pines públicos de video o imagen cuando Pinterest expone un archivo. Los pines de cuentas o tableros secretos, el contenido eliminado y los formatos sin un archivo público no se pueden abrir.',
        'Las imágenes y videos pueden pertenecer a otras personas. Guarda solo contenido que tengas derecho a usar, como tus propios pines o material con permiso del autor.',
      ],
    },
  ],
  faq: [
    {
      question: '¿Funciona con enlaces cortos pin.it?',
      answer: 'Sí. El enlace corto se resuelve al pin original y solo entonces se busca el video.',
    },
    {
      question: '¿Por qué el video o la imagen se abre en otra pestaña?',
      answer:
        'Pinterest no permite que otras páginas lean el contenido directamente. El archivo se abre en una pestaña nueva para que lo guardes desde el menú del navegador o del reproductor.',
    },
    {
      question: '¿Por qué el enlace no muestra imagen o video?',
      answer: 'El pin puede ser privado, haberse eliminado o no exponer un archivo público compatible.',
    },
    {
      question: '¿Puedo elegir la calidad?',
      answer: 'Solo cuando el pin ofrece más de una versión. La mayoría publica un único MP4 y la herramienta muestra exactamente lo que encontró.',
    },
  ],
};

const directPt: VideoDownloaderPlatformContent = {
  title: 'Baixar Vídeo por Link Direto',
  intro: 'Cole o endereço público de um arquivo de vídeo para baixar MP4, WebM, MOV e outros formatos compatíveis direto no seu aparelho.',
  seoTitle: 'Baixar Vídeo por Link Direto Grátis | MP4, WebM e MOV',
  seoDescription: 'Baixe um vídeo a partir do link público do arquivo. Aceita MP4, WebM, MOV, MKV e outros formatos, sem cadastro e sem enviar o vídeo ao nosso servidor.',
  keywords: ['baixar vídeo por link direto', 'baixar arquivo mp4 pelo link', 'baixar vídeo mp4 online', 'salvar vídeo de url', 'baixar vídeo webm online'],
  placeholder: 'https://exemplo.com/video.mp4',
  hint: 'Use o endereço do arquivo de vídeo, que normalmente termina em .mp4, .webm ou outro formato de vídeo.',
  contentBlocks: [
    {
      title: 'Como baixar um vídeo usando o link do arquivo',
      paragraphs: [
        'O link direto aponta para o próprio arquivo de vídeo, em vez de abrir uma página de publicação ou um player. Copie o endereço que termina com a extensão do arquivo, cole no campo acima e selecione analisar. A ferramenta identifica o formato e prepara o download no navegador.',
        'Esse tipo de link costuma vir de uma área de arquivos, hospedagem de mídia ou página que oferece um botão de download. Se o endereço abre uma página comum, use a ferramenta específica da plataforma quando disponível; aqui é necessário o endereço do arquivo de vídeo.',
      ],
      list: [
        'Cole um endereço HTTPS público que termine em uma extensão de vídeo compatível.',
        'Confira o formato detectado e escolha baixar ou extrair o áudio em MP3.',
        'Se o servidor do arquivo impedir o acesso pelo navegador, abra o arquivo original e salve pelo próprio player.',
      ],
    },
    {
      title: 'Formatos de vídeo aceitos',
      paragraphs: [
        'O link pode apontar para arquivos MP4, WebM, MOV, M4V, MKV, AVI, OGV ou 3GP. A ferramenta conserva o formato original durante o download, sem recomprimir o vídeo nem alterar a resolução. A opção de áudio cria um MP3 no seu aparelho quando o arquivo contém uma faixa de som.',
        'O download dentro da página funciona quando o servidor de origem permite que o navegador leia o arquivo. Alguns servidores bloqueiam esse acesso por configuração própria; nesses casos, você ainda pode abrir o arquivo em uma nova aba e usar as opções do navegador.',
      ],
    },
    {
      title: 'Privacidade e limites do link direto',
      paragraphs: [
        'O endereço é enviado ao servidor do site para identificar o tipo de arquivo. O vídeo não é enviado nem armazenado pelo nosso servidor: o navegador busca os dados diretamente na origem. O download processado na página tem limite de 1 GB para evitar que arquivos grandes ocupem memória demais no aparelho.',
        'Links com login, conteúdo privado, páginas de player, playlists de streaming ou endereços sem uma extensão de arquivo reconhecida não são analisados. Use somente arquivos que você tem direito de baixar e respeite as regras do site onde o vídeo está hospedado.',
      ],
    },
  ],
  faq: [
    { question: 'O que é um link direto de vídeo?', answer: 'É um endereço que aponta para o arquivo de vídeo, geralmente terminando em .mp4, .webm ou outra extensão, e não para uma página com player.' },
    { question: 'Quais formatos posso baixar?', answer: 'MP4, WebM, MOV, M4V, MKV, AVI, OGV e 3GP. O arquivo é salvo no formato original.' },
    { question: 'Por que o navegador não consegue baixar o arquivo?', answer: 'Alguns servidores bloqueiam o acesso direto de outros sites. Quando isso acontece, abra o arquivo original em uma nova aba e salve pelo navegador ou pelo player.' },
    { question: 'O vídeo é enviado ao servidor do site?', answer: 'Não. O servidor recebe o link para identificar o formato; o navegador busca o vídeo diretamente no endereço de origem.' },
  ],
};

const directEn: VideoDownloaderPlatformContent = {
  title: 'Download a Video from a Direct Link',
  intro: 'Paste the public address of a video file to save MP4, WebM, MOV and other supported formats directly to your device.',
  seoTitle: 'Free Direct Video Link Downloader | MP4, WebM and MOV',
  seoDescription: 'Download a video from its public file URL. Supports MP4, WebM, MOV, MKV and more, with no sign-up and no video upload to our server.',
  keywords: ['download video from direct link', 'download mp4 file from link', 'online mp4 video downloader', 'save video from url', 'download webm video online'],
  placeholder: 'https://example.com/video.mp4',
  hint: 'Use the video file address, which usually ends in .mp4, .webm or another video format.',
  contentBlocks: [
    {
      title: 'How to download a video from its file link',
      paragraphs: [
        'A direct link points to the video file itself, rather than a post page or video player. Copy the address that ends with the file extension, paste it above and select analyze. The tool identifies the format and prepares the download in your browser.',
        'This kind of link often comes from a file area, media host or page that offers a download button. If the address opens a regular web page, use that platform’s specific tool when available; this page needs the video file address.',
      ],
      list: [
        'Paste a public HTTPS address ending in a supported video extension.',
        'Check the detected format, then download the video or extract its audio as MP3.',
        'If the source server blocks browser access, open the original file and save it from the player.',
      ],
    },
    {
      title: 'Supported video formats',
      paragraphs: [
        'The link can point to MP4, WebM, MOV, M4V, MKV, AVI, OGV or 3GP files. The original format is preserved during download, with no video recompression or resolution changes. The audio option creates an MP3 on your device when the file contains an audio track.',
        'In-page downloads work when the source server lets your browser read the file. Some servers block that access in their own settings; in that case, you can still open the file in a new tab and use your browser controls.',
      ],
    },
    {
      title: 'Privacy and limits of direct links',
      paragraphs: [
        'The address is sent to our server to identify the file type. The video itself is not uploaded to or stored by our server: your browser retrieves it directly from the source. In-page downloads are limited to 1 GB so large files do not use excessive device memory.',
        'Links that require login, private content, player pages, streaming playlists or addresses without a recognized file extension are not analyzed. Only download files you have the right to save and follow the rules of the hosting site.',
      ],
    },
  ],
  faq: [
    { question: 'What is a direct video link?', answer: 'It is an address that points to the video file, usually ending in .mp4, .webm or another video extension, instead of a page with a player.' },
    { question: 'Which formats can I download?', answer: 'MP4, WebM, MOV, M4V, MKV, AVI, OGV and 3GP. The file is saved in its original format.' },
    { question: 'Why can’t my browser download the file?', answer: 'Some servers block direct access from other websites. If that happens, open the original file in a new tab and save it using your browser or player.' },
    { question: 'Is the video sent to the website server?', answer: 'No. The server receives the link to identify the format; your browser retrieves the video directly from its source address.' },
  ],
};

const directEs: VideoDownloaderPlatformContent = {
  title: 'Descargar un Video desde un Enlace Directo',
  intro: 'Pega la dirección pública de un archivo de video para guardar MP4, WebM, MOV y otros formatos compatibles en tu dispositivo.',
  seoTitle: 'Descargar Video por Enlace Directo Gratis | MP4, WebM y MOV',
  seoDescription: 'Descarga un video desde el enlace público del archivo. Compatible con MP4, WebM, MOV, MKV y más, sin registro y sin enviar el video a nuestro servidor.',
  keywords: ['descargar video desde enlace directo', 'descargar archivo mp4 por enlace', 'descargar video mp4 online', 'guardar video desde url', 'descargar video webm online'],
  placeholder: 'https://ejemplo.com/video.mp4',
  hint: 'Usa la dirección del archivo de video, que normalmente termina en .mp4, .webm u otro formato de video.',
  contentBlocks: [
    {
      title: 'Cómo descargar un video con el enlace del archivo',
      paragraphs: [
        'Un enlace directo apunta al archivo de video, no a una publicación ni a una página con reproductor. Copia la dirección que termina en la extensión del archivo, pégala arriba y pulsa analizar. La herramienta identifica el formato y prepara la descarga en el navegador.',
        'Este tipo de enlace suele aparecer en una zona de archivos, un alojamiento multimedia o una página con botón de descarga. Si la dirección abre una página normal, usa la herramienta específica de esa plataforma cuando esté disponible; aquí se necesita la dirección del archivo de video.',
      ],
      list: [
        'Pega una dirección HTTPS pública que termine en una extensión de video compatible.',
        'Comprueba el formato detectado y descarga el video o extrae el audio en MP3.',
        'Si el servidor de origen bloquea el acceso desde el navegador, abre el archivo original y guárdalo desde el reproductor.',
      ],
    },
    {
      title: 'Formatos de video compatibles',
      paragraphs: [
        'El enlace puede apuntar a archivos MP4, WebM, MOV, M4V, MKV, AVI, OGV o 3GP. La descarga conserva el formato original, sin volver a comprimir el video ni cambiar la resolución. La opción de audio crea un MP3 en tu dispositivo si el archivo contiene una pista de sonido.',
        'La descarga dentro de la página funciona cuando el servidor de origen permite que el navegador lea el archivo. Algunos servidores bloquean ese acceso; en ese caso, puedes abrir el archivo en otra pestaña y usar los controles del navegador.',
      ],
    },
    {
      title: 'Privacidad y límites de los enlaces directos',
      paragraphs: [
        'La dirección se envía a nuestro servidor para identificar el tipo de archivo. El video no se carga ni se almacena en nuestro servidor: el navegador lo obtiene directamente del origen. Las descargas dentro de la página tienen un límite de 1 GB para no consumir demasiada memoria del dispositivo.',
        'No se analizan enlaces que exigen iniciar sesión, contenido privado, páginas de reproductor, listas de streaming ni direcciones sin una extensión reconocida. Descarga solo archivos que tengas derecho a guardar y respeta las reglas del sitio donde está alojado el video.',
      ],
    },
  ],
  faq: [
    { question: '¿Qué es un enlace directo de video?', answer: 'Es una dirección que apunta al archivo de video, normalmente termina en .mp4, .webm u otra extensión, y no en una página con reproductor.' },
    { question: '¿Qué formatos puedo descargar?', answer: 'MP4, WebM, MOV, M4V, MKV, AVI, OGV y 3GP. El archivo se guarda en su formato original.' },
    { question: '¿Por qué mi navegador no puede descargar el archivo?', answer: 'Algunos servidores bloquean el acceso directo desde otros sitios. Si ocurre, abre el archivo original en otra pestaña y guárdalo desde el navegador o el reproductor.' },
    { question: '¿El video se envía al servidor del sitio?', answer: 'No. El servidor recibe el enlace para identificar el formato; tu navegador obtiene el video directamente de la dirección de origen.' },
  ],
};

export const videoDownloaderPlatformContent: PlatformContentMap = {
  twitter: { 'pt-br': twitterPt, en: twitterEn, es: twitterEs, zh: zhVideoDownloaderPlatforms.twitter, fr: frVideoDownloaderPlatforms.twitter },
  pinterest: { 'pt-br': pinterestPt, en: pinterestEn, es: pinterestEs, zh: zhVideoDownloaderPlatforms.pinterest, fr: frVideoDownloaderPlatforms.pinterest },
  direct: { 'pt-br': directPt, en: directEn, es: directEs, zh: zhVideoDownloaderPlatforms.direct, fr: frVideoDownloaderPlatforms.direct },
};
