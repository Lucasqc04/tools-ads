import type { NicknameSymbolGeneratorContent } from '@/data/content/nickname-symbol-generator';

export const frNicknameSymbolGenerator: NicknameSymbolGeneratorContent = {
  name: 'Symboles pour pseudo de jeu',
  shortDescription: 'Créez un pseudo stylé avec plus de 650 symboles, 28 cadres et 12 styles de lettres pour Fortnite, Free Fire, Roblox, Valorant et plus.',
  primaryKeyword: 'symbole pseudo',
  secondaryKeywords: ['pseudo stylé', 'symbole pour pseudo fortnite', 'générateur de pseudo', 'pseudo free fire', 'symbole copier coller pseudo'],
  searchIntent: 'Joueurs qui veulent décorer leur pseudo avec des symboles avant de le copier dans un jeu.',
  seoTitle: 'Symboles pour pseudo de jeu à copier-coller',
  seoDescription: 'Tapez votre nom et copiez un pseudo stylé : plus de 650 symboles, 28 cadres et 12 styles de lettres pour vos jeux. Gratuit et sans inscription.',
  h1: 'Symboles pour pseudo de jeu à copier-coller',
  intro: 'Tapez votre nom, choisissez un style et touchez un pseudo pour le copier. Vous pouvez aussi insérer plus de 650 symboles où vous voulez.',
  contentBlocks: [
    {
      title: 'Créer un pseudo stylé en trois gestes',
      paragraphs: [
        'Tapez un nom, choisissez votre jeu et touchez l’une des propositions : elle est copiée. Les lettres peuvent passer en petites capitales, en gras, en italique, en bulles ou dans un autre des 12 styles.',
        'Pour aller plus loin, placez le curseur dans le nom et touchez un symbole du catalogue. Il s’ajoute à cet endroit précis.',
      ],
      list: ['Fortnite et Rocket League : éclairs, katakana et cadres courts.', 'Free Fire et COD Mobile : cadres compacts, lisibles sur petit écran.', 'Valorant et CS2 : décorations discrètes pour le tableau des scores.', 'Roblox : combinaisons simples pour le nom affiché.'],
    },
    {
      title: 'Longueur et compatibilité',
      paragraphs: [
        'Le compteur inclut les décorations. Quand la limite habituelle du jeu est connue, l’outil vous prévient si le pseudo la dépasse. Cette limite peut changer : vérifiez-la dans le jeu.',
        'Les symboles sont du texte Unicode. Un jeu ou un appareil peut les refuser ou les afficher sous forme de carré. Dans ce cas, gardez les lettres d’origine et un cadre plus simple.',
      ],
    },
    {
      title: 'Confidentialité et bon usage',
      paragraphs: ['Le pseudo est créé dans votre navigateur et n’est envoyé nulle part. L’outil n’est pas affilié aux éditeurs des jeux et ne vérifie pas si un pseudo est libre. N’imitez pas un créateur, un joueur professionnel ou une marque.'],
    },
  ],
  faq: [
    { question: 'Quels symboles puis-je utiliser dans un pseudo Fortnite ?', answer: 'Commencez par des symboles courts comme ϟ, ツ, 乂 ou ★. Testez le résultat dans le champ du pseudo Epic avant de confirmer.' },
    { question: 'Est-ce que ça marche pour d’autres jeux ?', answer: 'Oui : Free Fire, Roblox, Valorant, COD Mobile, PUBG Mobile, CS2, Minecraft, Brawl Stars, Rocket League et bien d’autres.' },
    { question: 'Pourquoi un symbole devient-il un carré ?', answer: 'La police du jeu ne contient pas ce caractère. Choisissez un symbole plus simple ou les lettres d’origine.' },
    { question: 'L’outil vérifie-t-il la disponibilité du pseudo ?', answer: 'Non. Cela dépend du jeu et de votre compte.' },
    { question: 'Peut-on mettre un symbole au milieu du pseudo ?', answer: 'Oui. Placez le curseur au bon endroit, puis touchez le symbole.' },
  ],
};
