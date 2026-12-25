import type { SiteDictionary } from '@/lib/i18n/dictionary';

export const frDictionary: SiteDictionary = {
  languageName: 'Français',
  languageSwitcherLabel: 'Langue',
  common: {
    home: 'Accueil',
    tools: 'Outils',
    about: 'À propos',
    contact: 'Contact',
    privacyPolicy: 'Politique de confidentialité',
    terms: 'Conditions d’utilisation',
  },
  seo: {
    siteDefaultTitle: 'Outils en ligne gratuits',
    siteDefaultDescription:
      'Des outils en ligne gratuits et sans inscription pour les vidéos, les pseudos de jeu, les fichiers, le code et les tâches du quotidien.',
    home: {
      title: 'Outils en ligne gratuits et sans inscription',
      description:
        'Téléchargez une vidéo X ou Pinterest, créez un pseudo avec des symboles, convertissez des fichiers et testez vos réflexes. Gratuit et sans compte.',
      keywords: ['outils en ligne gratuits', 'outils sans inscription', 'utilitaires web', 'outils vidéo en ligne', 'générateur de pseudo'],
    },
    tools: {
      title: 'Tous les outils en ligne',
      description:
        'Parcourez tous les outils gratuits : vidéo, audio, images, jeux, code et vie quotidienne. Sans inscription, sur téléphone et ordinateur.',
      keywords: ['liste d’outils en ligne', 'outils web gratuits', 'outils sans compte', 'outils dans le navigateur'],
    },
    about: {
      title: 'À propos du projet',
      description:
        'Découvrez les outils de Tools Lucasqc pour les fichiers, le code, les jeux et le quotidien, et comment proposer une amélioration.',
      keywords: ['à propos de tools lucasqc', 'projet d’outils web'],
    },
    contact: {
      title: 'Contact',
      description: 'Contactez Tools Lucasqc pour une question, une suggestion, une correction ou un partenariat.',
      keywords: ['contact outils en ligne', 'assistance tools lucasqc'],
    },
    privacy: {
      title: 'Politique de confidentialité',
      description: 'Comment Tools Lucasqc traite les données de navigation, les cookies et les informations saisies dans les outils.',
      keywords: ['politique de confidentialité', 'cookies', 'traitement des données'],
    },
    terms: {
      title: 'Conditions d’utilisation',
      description: 'Les règles d’utilisation de Tools Lucasqc, vos responsabilités et les limites de la plateforme.',
      keywords: ['conditions d’utilisation', 'responsabilité'],
    },
    qrCodeFallback: {
      title: 'Générateur de QR code gratuit et sans inscription',
      description: 'Créez un QR code, ajoutez un logo et téléchargez-le en PNG, JPEG, WEBP, SVG ou PDF.',
      keywords: ['générateur de qr code gratuit', 'qr code sans inscription'],
    },
    htmlPdfJsonFallback: {
      title: 'Visionneuse HTML, lecteur PDF et formateur JSON',
      description: 'Prévisualisez du HTML, ouvrez un PDF local et mettez en forme du JSON dans votre navigateur.',
      keywords: ['formateur json en ligne', 'visionneuse html', 'lecteur pdf'],
    },
    cryptoFallback: {
      title: 'Convertisseur d’unités crypto',
      description: 'Convertissez les unités de BTC, ETH, SOL, USDT et plus avec un calcul local précis.',
      keywords: ['convertisseur d’unités crypto', 'satoshi en btc', 'gwei en eth'],
    },
    cryptoConversionNotFound: {
      title: 'Conversion crypto introuvable',
      description: 'Cette conversion n’est pas disponible. Consultez les autres combinaisons du convertisseur d’unités crypto.',
      keywords: ['convertisseur d’unités crypto'],
    },
  },
  header: {
    goHomeAriaLabel: 'Aller à l’accueil de Tools Lucasqc',
    navLabel: 'Navigation principale',
  },
  footer: {
    goHomeAriaLabel: 'Aller à l’accueil de Tools Lucasqc',
    navLabel: 'Liens du site',
    tagline: 'Des outils en ligne rapides, utiles et sans complication',
    rightsReserved: 'Tous droits réservés.',
  },
  home: {
    h1: 'Des outils en ligne pour la vidéo, les jeux, les fichiers et le quotidien',
    intro: 'Choisissez un outil et utilisez-le tout de suite, sur téléphone ou ordinateur. C’est gratuit et sans inscription.',
    catalogTitle: 'Les plus utilisés',
    viewAllTools: 'Voir tous les outils',
    guideTitle: 'Comment trouver le bon outil',
    guideParagraphs: [
      'Enregistrez une vidéo publique de X ou Pinterest, transformez-la en GIF, créez un pseudo avec des symboles pour vos jeux ou convertissez une image. Chaque page explique comment faire et ce que l’outil ne peut pas faire.',
      'Le catalogue s’adresse aux joueurs, aux créateurs de contenu, aux développeurs et à toute personne qui a besoin d’un utilitaire rapide. Cherchez par nom ou filtrez par catégorie.',
    ],
  },
  toolsIndex: {
    h1: 'Tous les outils',
    intro: 'Cherchez par nom, tâche ou catégorie et ouvrez l’outil qu’il vous faut.',
    searchLabel: 'Rechercher un outil',
    searchPlaceholder: 'Rechercher : vidéo, pseudo, PDF, JSON',
    searchButton: 'Rechercher',
    resultsLabel: {
      singular: 'outil trouvé',
      plural: 'outils trouvés',
      catalog: 'outils au catalogue',
      showing: 'affichés sur',
    },
    emptyMessage: 'Aucun outil ne correspond. Essayez plutôt',
    emptyHints: ['vidéo', 'json', 'pdf'],
  },
  about: {
    h1: 'À propos de Tools Lucasqc',
    intro:
      'Tools Lucasqc réunit des outils web pour les vidéos, les images, les pseudos et réglages de jeux, le code et les tâches du quotidien. Tout est gratuit et s’utilise sans créer de compte.',
    principlesTitle: 'Ce que vous trouverez ici',
    principles: [
      'Des outils pour les fichiers, le code, la crypto, les jeux et la vie de tous les jours.',
      'Des explications claires sur le fonctionnement et les limites de chaque outil.',
      'La précision, à chaque fois, de ce qui se passe dans votre navigateur ou sur un serveur.',
    ],
    qualityTitle: 'Contact et corrections',
    qualityParagraph:
      'Une information fausse ou un outil qui ne marche pas ? Passez par la page Contact et indiquez l’adresse de l’outil, ce qui s’est passé et comment le reproduire.',
  },
  contact: {
    h1: 'Contact',
    intro: 'Pour une question, une suggestion, une correction ou un partenariat, écrivez à l’adresse ci-dessous.',
    emailTitle: 'E-mail',
    responseTimeTitle: 'Délai de réponse',
    responseTimeParagraph:
      'Nous essayons de répondre sous 2 jours ouvrés. Les signalements de bug avec des étapes claires passent en priorité.',
    bugReportTitle: 'Pour bien signaler un bug',
    bugReportItems: [
      'Donnez l’adresse exacte de la page.',
      'Décrivez ce que vous attendiez et ce qui s’est passé.',
      'Précisez le navigateur, l’appareil et l’heure approximative.',
    ],
  },
  privacy: {
    h1: 'Politique de confidentialité',
    intro: 'Cette page explique ce que deviennent les données de navigation et les informations saisies dans les outils de Tools Lucasqc.',
    sections: [
      {
        title: '1. Données traitées par les outils',
        body: 'Le traitement dépend de l’outil. La conversion d’images, la compression vidéo, les GIF et les pseudos se font dans votre navigateur : les fichiers ne sont pas envoyés au serveur du site. Le téléchargement de vidéos et l’aperçu Open Graph envoient le lien à notre serveur pour retrouver le média ou les métadonnées. Les recherches IP, DNS et crypto peuvent passer par des services externes. L’e-mail temporaire conserve l’adresse et les messages sur le serveur jusqu’à leur expiration ou leur suppression. Lisez la note de chaque outil et évitez de saisir des données sensibles inutiles.',
      },
      {
        title: '2. Mesure d’audience et préférences',
        body: 'Le site utilise Vercel Analytics et Google Analytics, chargé par Google Tag Manager, pour mesurer les visites. Les événements des outils enregistrent des identifiants et des informations d’usage, jamais le contenu saisi ni les fichiers. Le choix de la langue est gardé dans le cookie NEXT_LOCALE et dans le stockage local du navigateur. Consultez les politiques de ces services pour en savoir plus.',
      },
      {
        title: '3. Publicité',
        body: 'Le site n’affiche pas de publicité pour le moment. Si cela change, cette page sera mise à jour avant.',
      },
      {
        title: '4. Vos droits',
        body: 'Vous pouvez poser vos questions sur les données et la confidentialité depuis la page Contact. Cette politique est relue régulièrement.',
      },
      {
        title: '5. Mises à jour',
        body: 'Cette page peut évoluer avec les outils, la loi ou de nouveaux services. Nous vous conseillons de la consulter de temps en temps.',
      },
    ],
  },
  terms: {
    h1: 'Conditions d’utilisation',
    intro: 'En utilisant ce site, vous acceptez les conditions ci-dessous. Si vous n’êtes pas d’accord, n’utilisez pas les outils.',
    sections: [
      { title: '1. Nature des outils', body: 'Les outils sont une aide pratique. Ils ne remplacent pas un conseil professionnel technique, juridique, comptable ou financier.' },
      { title: '2. Votre responsabilité', body: 'Vérifiez les résultats avant toute décision importante. Malgré les contrôles, des limites peuvent exister selon l’appareil et le contexte. Vous êtes aussi responsable des droits sur les contenus que vous téléchargez ou transformez.' },
      { title: '3. Propriété intellectuelle', body: 'Les textes, la structure et les éléments visuels du site sont protégés. Leur reproduction intégrale sans autorisation est interdite.' },
      { title: '4. Disponibilité et changements', body: 'Des fonctions peuvent être modifiées, suspendues ou retirées sans préavis, pour maintenance, amélioration ou respect des règles de services tiers.' },
      { title: '5. Contact', body: 'Pour toute question sur ces conditions, passez par la page Contact du site.' },
    ],
  },
  notFound: {
    title: 'Page introuvable',
    description: 'Cette adresse n’existe pas ou a changé. Utilisez le lien ci-dessous pour revenir à l’accueil.',
    cta: 'Retour à l’accueil',
  },
  toolCard: { openTool: 'Ouvrir l’outil', openToolAriaPrefix: 'Ouvrir' },
  toolShell: {
    useToolTitle: 'Utiliser l’outil',
    expandTool: 'Agrandir l’outil',
    backToPage: 'Retour à la page',
    contentTitle: 'Comment ça marche',
    faqTitle: 'Questions fréquentes',
    relatedToolsTitle: 'Autres outils utiles',
    relatedToolsDescription: 'Pour continuer sans repartir de zéro.',
    trustTitle: 'Confidentialité et données',
    trustText:
      'Le traitement varie selon l’outil : certains fonctionnent dans votre navigateur, d’autres envoient un fichier, un lien ou une demande au serveur du site ou à un service externe. Lisez les explications de cette page avant d’envoyer des données sensibles.',
    cryptoRelatedTitle: 'Conversions proches',
    cryptoRelatedDescription: 'D’autres conversions entre unités voisines.',
    cryptoPopularTitle: 'Conversions fréquentes',
    cryptoPopularDescription: 'Les plus demandées, comme gwei en ETH, sat en BTC et lamport en SOL.',
    conversionBreadcrumbLabel: 'Convertisseur d’unités crypto',
    conversionSearchIntent: 'Convertir directement deux unités techniques d’une même cryptomonnaie.',
  },
  qrToolUi: { fromToConnector: 'en' },
};
