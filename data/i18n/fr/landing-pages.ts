import type { ContentBlock, FaqItem } from '@/types/content';
import type { InvisiblePlatform } from '@/lib/invisible-character';
import type { NicknameSymbolPlatform } from '@/lib/nickname-symbol-generator';

type FrLandingContent = {
  title: string;
  intro: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  contentBlocks: ContentBlock[];
  faq: FaqItem[];
};

const deviceAdvice: Record<NicknameSymbolPlatform['deviceCategory'], string> = {
  mobile: 'Comme le jeu est mobile, testez le pseudo sur le téléphone avec lequel vous jouez : la police change d’un appareil à l’autre.',
  pc: 'Sur PC, vérifiez le pseudo dans le jeu et au tableau des scores, car la police n’est pas toujours celle du navigateur.',
  'cross-platform': 'Le jeu existe sur plusieurs supports : vérifiez le pseudo sur mobile et sur PC, car chacun peut utiliser une police différente.',
};

export const buildFrNicknamePlatformContent = (platform: NicknameSymbolPlatform, frames: string): FrLandingContent => {
  const { name } = platform;
  return {
    title: `Symboles pour pseudo ${name}`,
    intro: `Créez un pseudo ${name} avec des symboles, des cadres et 12 styles de lettres, puis copiez-le en un geste.`,
    seoTitle: `Symboles pour pseudo ${name} à copier-coller`,
    seoDescription: `Tapez votre nom, choisissez un style et copiez un pseudo ${name} avec symboles. Plus de 650 symboles, longueur affichée, gratuit et sans inscription.`,
    keywords: [`symbole pseudo ${name.toLowerCase()}`, `pseudo ${name.toLowerCase()} stylé`, `générateur de pseudo ${name.toLowerCase()}`, `symboles ${name.toLowerCase()} copier coller`],
    contentBlocks: [
      {
        title: `Créer un pseudo ${name} avec des symboles`,
        paragraphs: [
          `Tapez un nom court : les propositions se mettent à jour aussitôt. Pour ${name}, commencez par les cadres ${frames}, puis comparez avec un autre style de lettres. Un appui sur une proposition la copie.`,
          'Pour composer vous-même, placez le curseur dans le nom et touchez un symbole du catalogue. Il s’ajoute à cet endroit. Le mode « Copier » sert à prendre un symbole seul, par exemple pour l’ajouter à un tag de clan.',
        ],
      },
      {
        title: 'Garder un pseudo lisible',
        paragraphs: [
          'Un ou deux symboles suffisent. Les cadres longs prennent de la place, gênent la lecture au tableau des scores et peuvent dépasser la limite de caractères.',
          deviceAdvice[platform.deviceCategory],
        ],
        list: [
          'Partez d’un nom court, puis ajoutez une seule décoration.',
          'Vérifiez le nombre de caractères affiché sous le pseudo.',
          `Collez le résultat dans ${name} avant de payer ou de confirmer un changement de nom.`,
          'Gardez une version simple au cas où le jeu refuserait un symbole.',
        ],
      },
      {
        title: 'Pourquoi un symbole peut être refusé',
        paragraphs: [
          `Les symboles sont du texte Unicode, pas des images. ${name}, votre compte et votre appareil peuvent en refuser certains ou les afficher sous forme de carré. Les règles changent aussi avec les mises à jour, d’où l’intérêt de tester dans le jeu.`,
          `Cet outil est indépendant : il n’est pas affilié à ${name} et ne peut pas vérifier si un pseudo est libre.`,
        ],
      },
    ],
    faq: [
      { question: `Quels symboles marchent dans un pseudo ${name} ?`, answer: `Les symboles de texte courts, comme ceux des premiers cadres proposés, passent le plus souvent. Testez toujours le résultat dans ${name}.` },
      { question: `L’outil vérifie-t-il si le pseudo ${name} est disponible ?`, answer: 'Non. Il crée le pseudo dans votre navigateur. La disponibilité dépend du jeu et de votre compte.' },
      { question: 'Pourquoi vois-je un carré à la place du symbole ?', answer: 'La police du jeu ou du téléphone ne contient pas ce caractère. Revenez aux lettres d’origine ou choisissez un symbole plus simple.' },
      { question: 'Mon pseudo est-il envoyé à un serveur ?', answer: 'Non. Tout est généré dans votre navigateur.' },
    ],
  };
};

export const buildFrInvisiblePlatformContent = (platform: InvisiblePlatform, combination: string, compatibility: string): FrLandingContent => {
  const { name } = platform;
  const isGame = platform.category === 'game';
  return {
    title: `Caractère invisible pour ${name}`,
    intro: `Copiez un caractère invisible pour ${name} en un geste. S’il est refusé, essayez les autres proposés juste en dessous.`,
    seoTitle: `Caractère invisible ${name} à copier-coller`,
    seoDescription: `Copiez un caractère invisible pour ${name} et collez-le ${isGame ? 'dans votre pseudo' : 'dans votre nom, votre bio ou un message'}. Plusieurs caractères à essayer, gratuit et sans inscription.`,
    keywords: [`caractère invisible ${name.toLowerCase()}`, `pseudo invisible ${name.toLowerCase()}`, `espace invisible ${name.toLowerCase()}`, 'caractère invisible copier coller'],
    contentBlocks: [
      {
        title: `Utiliser un caractère invisible sur ${name}`,
        paragraphs: [
          `Touchez « Copier le caractère invisible », ouvrez ${name} et collez-le ${isGame ? 'dans le champ du pseudo' : 'dans le champ voulu'}. Pour ${name}, nous conseillons d’abord ${combination}. Compatibilité actuelle : ${compatibility.toLowerCase()}.`,
          'Le champ semble vide après le collage, c’est normal. Pour vérifier que le caractère est bien là, collez le texte dans le détecteur en bas de l’outil.',
        ],
      },
      {
        title: 'Si le caractère est refusé',
        paragraphs: [
          `Chaque service filtre des caractères différents et change ses règles sans prévenir. Essayez les autres caractères de la liste, puis placez-en un avant ou après un vrai nom : beaucoup de champs refusent un ${isGame ? 'pseudo' : 'texte'} entièrement vide mais acceptent ce mélange.`,
        ],
        list: [
          'Essayez d’abord la proposition conseillée.',
          'Passez ensuite à un autre caractère de la liste.',
          'Ajoutez le caractère à un nom, avant, après ou au milieu.',
          'Augmentez les répétitions si le champ demande plusieurs caractères.',
        ],
      },
      {
        title: 'À savoir',
        paragraphs: [
          `Un caractère invisible reste du texte : il compte dans la longueur et peut être retiré par ${name}. Respectez les règles du service et n’imitez pas une autre personne.`,
          `Cet outil n’est pas affilié à ${name}. La copie et la détection se font dans votre navigateur.`,
        ],
      },
    ],
    faq: [
      { question: `Quel caractère invisible marche sur ${name} ?`, answer: `Commencez par ${combination}. S’il est refusé, essayez les suivants : le filtre de ${name} peut changer à tout moment.` },
      { question: 'Pourquoi le caractère disparaît-il quand je l’enregistre ?', answer: 'Le service l’a sans doute supprimé. Choisissez un autre caractère ou placez-le entre deux lettres.' },
      { question: 'Est-ce une simple espace ?', answer: 'Non. Une espace ordinaire est souvent retirée. Ces caractères Unicode sont différents, même s’ils ne se voient pas.' },
      { question: 'Faut-il installer quelque chose ?', answer: 'Non. L’outil fonctionne dans le navigateur, sur téléphone comme sur ordinateur, et sans compte.' },
    ],
  };
};
