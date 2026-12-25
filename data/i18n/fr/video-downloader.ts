import type { VideoDownloaderLocaleContent } from '@/data/content/video-downloader';
import type { VideoDownloaderPlatformContent } from '@/data/content/video-downloader-platforms';
import type { VideoPlatformId } from '@/lib/video-downloader/types';

export const frVideoDownloader: VideoDownloaderLocaleContent = {
  name: 'Télécharger une vidéo X (Twitter) ou Pinterest',
  shortDescription: 'Collez le lien d’une publication publique X ou Pinterest, ou d’un fichier vidéo, et enregistrez-la sur votre appareil.',
  primaryKeyword: 'télécharger une vidéo en ligne',
  secondaryKeywords: ['télécharger vidéo twitter', 'télécharger vidéo x', 'télécharger vidéo pinterest', 'enregistrer une vidéo avec un lien', 'extraire mp3 d’une vidéo'],
  searchIntent: 'Personnes qui veulent enregistrer une vidéo publique de X, une épingle Pinterest ou un fichier vidéo à partir de son lien.',
  seoTitle: 'Télécharger une vidéo X (Twitter) et Pinterest',
  seoDescription: 'Collez un lien X, Pinterest ou MP4, choisissez la qualité et enregistrez la vidéo. Extraction MP3 incluse. Gratuit et sans inscription.',
  h1: 'Télécharger une vidéo X (Twitter) ou Pinterest',
  intro: 'Collez le lien : l’analyse démarre toute seule. Choisissez la qualité et enregistrez la vidéo sur votre téléphone ou ordinateur.',
  contentBlocks: [
    {
      title: 'Comment enregistrer une vidéo avec son lien',
      paragraphs: [
        'Dans X ou Pinterest, touchez « Partager » puis « Copier le lien ». Revenez ici et touchez « Coller ». L’outil affiche l’aperçu et les qualités disponibles.',
        'Pour X, choisissez une qualité et téléchargez le MP4, ou extrayez seulement le son en MP3. Si la publication contient plusieurs vidéos, sélectionnez celles que vous voulez. Pour Pinterest, l’image ou la vidéo s’ouvre dans un nouvel onglet, où vous pouvez l’enregistrer.',
      ],
      list: ['Copiez le lien de la publication.', 'Collez-le ici : l’analyse est automatique.', 'Choisissez la qualité.', 'Enregistrez le fichier sur votre appareil.'],
    },
    {
      title: 'Liens et formats acceptés',
      paragraphs: [
        'L’outil accepte les publications publiques de X (x.com et twitter.com), les épingles publiques de Pinterest, y compris les liens pin.it, et les liens directs vers un fichier MP4, WebM, MOV, M4V, MKV, AVI, OGV ou 3GP.',
        'YouTube, Instagram, TikTok, Facebook et Reddit ne sont pas pris en charge. Les contenus privés, supprimés ou réservés aux comptes connectés ne sont pas accessibles non plus.',
      ],
    },
    {
      title: 'Confidentialité et bon usage',
      paragraphs: [
        'Le lien est envoyé à notre serveur pour retrouver le média. Le fichier vient directement de la plateforme jusqu’à votre navigateur : nous ne le stockons pas. La conversion en MP3 se fait sur votre appareil, et chaque téléchargement est limité à 1 Go.',
        'Enregistrez uniquement des contenus que vous avez le droit d’utiliser et citez l’auteur si vous les partagez.',
      ],
    },
  ],
  faq: [
    { question: 'Quelles plateformes fonctionnent ?', answer: 'Les publications publiques de X (Twitter), les épingles publiques de Pinterest et les liens directs vers un fichier vidéo.' },
    { question: 'Est-ce gratuit ? Faut-il un compte ?', answer: 'C’est gratuit, sans compte et sans rien installer, sur téléphone comme sur ordinateur.' },
    { question: 'Où va la vidéo sur mon téléphone ?', answer: 'Dans le dossier des téléchargements du navigateur. Sur iPhone, ouvrez l’appli Fichiers, puis « Téléchargements ».' },
    { question: 'Pourquoi Pinterest ouvre-t-il un nouvel onglet ?', answer: 'Les serveurs de Pinterest n’autorisent pas une autre page à lire le fichier. Il s’ouvre donc à part, prêt à être enregistré.' },
    { question: 'Peut-on télécharger une vidéo d’un compte privé ?', answer: 'Non. L’outil ne contourne ni les connexions, ni les comptes privés, ni les protections.' },
  ],
};

export const frVideoDownloaderPlatforms: Record<VideoPlatformId, VideoDownloaderPlatformContent> = {
  twitter: {
    title: 'Télécharger une vidéo Twitter (X) en MP4',
    intro: 'Collez le lien d’une publication publique de X et téléchargez la vidéo ou le GIF en MP4, dans la qualité de votre choix.',
    seoTitle: 'Télécharger une vidéo Twitter (X) | MP4 et MP3',
    seoDescription: 'Téléchargez les vidéos et GIF de Twitter (X) avec leur lien, choisissez la qualité MP4 ou extrayez le son en MP3. Gratuit et sans inscription.',
    keywords: ['télécharger vidéo twitter', 'télécharger vidéo x', 'enregistrer gif twitter', 'extraire audio twitter'],
    placeholder: 'https://x.com/utilisateur/status/1234567890',
    hint: 'Accepte les liens x.com et twitter.com, même terminés par /video/1.',
    contentBlocks: [
      {
        title: 'Comment télécharger une vidéo de X',
        paragraphs: [
          'Ouvrez la publication dans X, touchez « Partager », puis « Copier le lien ». Collez-le ici. Chaque vidéo de la publication apparaît dans son ordre d’origine, avec sa durée et ses versions MP4.',
          'Choisissez une qualité et téléchargez. Avec plusieurs vidéos, vous pouvez en sélectionner plusieurs et les enregistrer à la suite.',
        ],
        list: ['Les qualités vont souvent de 270p à 720p, parfois 1080p.', 'Un GIF est livré en MP4 sans son.', 'Le bouton MP3 convertit le son sur votre appareil.'],
      },
      {
        title: 'Quelle qualité choisir ?',
        paragraphs: ['Prenez la plus haute pour un grand écran ou un montage. Pour un message ou pour économiser vos données, 360p ou 480p suffit et donne un fichier bien plus léger. La taille exacte ou estimée s’affiche à côté.'],
      },
      {
        title: 'Ce qui ne marche pas',
        paragraphs: ['Les comptes protégés, les publications supprimées et les contenus qui exigent une connexion sont inaccessibles. Les directs en cours ne sont pas proposés. Téléchargez seulement les vidéos que vous avez le droit d’enregistrer.'],
      },
    ],
    faq: [
      { question: 'Les liens twitter.com et x.com marchent-ils ?', answer: 'Oui, les deux, y compris les liens copiés depuis un téléphone.' },
      { question: 'Puis-je récupérer seulement le son ?', answer: 'Oui. Après l’analyse, choisissez « Extraire l’audio (MP3) ». Le premier usage charge le convertisseur et prend un moment.' },
      { question: 'Pourquoi le GIF n’a-t-il pas de son ?', answer: 'X enregistre les GIF comme de courtes vidéos MP4 sans piste audio.' },
      { question: 'Pourquoi la publication est-elle indisponible ?', answer: 'Elle a pu être supprimée, venir d’un compte protégé ou exiger une connexion.' },
    ],
  },
  pinterest: {
    title: 'Télécharger une vidéo ou une image Pinterest',
    intro: 'Collez le lien d’une épingle publique, ou un lien court pin.it, et ouvrez la vidéo ou l’image d’origine pour l’enregistrer.',
    seoTitle: 'Télécharger une vidéo Pinterest ou une image',
    seoDescription: 'Collez le lien d’une épingle Pinterest publique pour ouvrir et enregistrer la vidéo ou l’image d’origine. Gratuit et sans inscription.',
    keywords: ['télécharger vidéo pinterest', 'télécharger image pinterest', 'enregistrer épingle pinterest', 'lien pin.it'],
    placeholder: 'https://www.pinterest.fr/pin/1234567890/',
    hint: 'Accepte les épingles publiques et les liens courts pin.it.',
    contentBlocks: [
      {
        title: 'Comment enregistrer une épingle',
        paragraphs: ['Dans Pinterest, ouvrez l’épingle, touchez « Partager », puis « Copier le lien ». Collez-le ici. L’outil affiche un aperçu, puis un bouton qui ouvre le fichier dans un nouvel onglet.', 'Sur ordinateur, enregistrez-le avec un clic droit. Sur téléphone, appuyez longuement sur l’image ou utilisez le menu du lecteur vidéo.'],
      },
      {
        title: 'Pourquoi un nouvel onglet ?',
        paragraphs: ['Pinterest n’autorise pas les autres sites à lire ses fichiers directement. L’ouverture dans un onglet permet de garder le fichier d’origine, sans passer par notre serveur.'],
      },
      {
        title: 'Limites',
        paragraphs: ['Certaines épingles publiques ne donnent pas leur fichier aux visiteurs non connectés : l’outil indique alors qu’aucun média n’a été trouvé. Les tableaux secrets restent inaccessibles. Respectez les droits des créateurs.'],
      },
    ],
    faq: [
      { question: 'Les liens pin.it fonctionnent-ils ?', answer: 'Oui. L’outil retrouve l’épingle d’origine.' },
      { question: 'Puis-je télécharger tout un tableau ?', answer: 'Non. Collez le lien d’une épingle à la fois.' },
      { question: 'La qualité est-elle celle d’origine ?', answer: 'C’est la meilleure version que Pinterest rend publique pour cette épingle.' },
      { question: 'Pourquoi aucun média n’est trouvé ?', answer: 'L’épingle est peut-être privée, supprimée, ou visible seulement avec un compte.' },
    ],
  },
  direct: {
    title: 'Télécharger une vidéo avec un lien direct',
    intro: 'Collez l’adresse d’un fichier MP4, WebM, MOV ou MKV et enregistrez-le dans son format d’origine.',
    seoTitle: 'Télécharger une vidéo avec un lien direct MP4',
    seoDescription: 'Collez l’adresse d’un fichier MP4, WebM, MOV ou MKV et enregistrez-le sans recompression. Extraction MP3 possible. Gratuit et sans inscription.',
    keywords: ['télécharger mp4 avec un lien', 'enregistrer vidéo url', 'lien direct vidéo', 'télécharger webm'],
    placeholder: 'https://exemple.com/video.mp4',
    hint: 'L’adresse doit se terminer par .mp4, .webm, .mov, .mkv ou une extension proche.',
    contentBlocks: [
      {
        title: 'Reconnaître un lien direct',
        paragraphs: ['Un lien direct pointe vers le fichier lui-même et se termine par une extension vidéo, comme .mp4 ou .webm. L’adresse d’une page avec un lecteur n’est pas un lien direct.', 'Collez l’adresse, vérifiez l’aperçu et téléchargez. Le fichier garde sa qualité et son format.'],
      },
      {
        title: 'Si le téléchargement est bloqué',
        paragraphs: ['Certains sites interdisent aux autres pages de lire leurs fichiers. Dans ce cas, l’outil propose d’ouvrir la vidéo dans un nouvel onglet, où vous pouvez l’enregistrer avec le menu du navigateur.'],
      },
      {
        title: 'Formats et limites',
        paragraphs: ['MP4, WebM, MOV, M4V, MKV, AVI, OGV et 3GP sont acceptés, jusqu’à 1 Go. Les flux en direct, les listes HLS et les contenus protégés ne le sont pas. L’adresse est envoyée à notre serveur pour reconnaître le format ; le fichier, lui, n’y passe pas.'],
      },
    ],
    faq: [
      { question: 'La vidéo est-elle recompressée ?', answer: 'Non. Elle est enregistrée telle quelle.' },
      { question: 'Puis-je en tirer un MP3 ?', answer: 'Oui, si le fichier contient du son et que le site autorise sa lecture.' },
      { question: 'Pourquoi mon lien n’est-il pas reconnu ?', answer: 'Il mène sans doute à une page et non à un fichier. Cherchez une adresse qui se termine par .mp4 ou .webm.' },
      { question: 'Le fichier passe-t-il par votre serveur ?', answer: 'Non. Votre navigateur le récupère directement à la source.' },
    ],
  },
};
