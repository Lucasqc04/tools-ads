import type { ToolTranslation } from '@/data/i18n/tool-translations';

/** French copy for tools whose translations live in data/i18n/tool-translations.ts. Missing ids fall back to English. */
export const frToolTranslations: Partial<Record<string, ToolTranslation>> = {
  'invisible-character': {
    name: 'Caractère invisible à copier',
    shortDescription: 'Copiez un caractère invisible pour vos jeux et réseaux sociaux, ajoutez-le à un pseudo et détectez ceux d’un texte.',
    primaryKeyword: 'caractère invisible',
    secondaryKeywords: ['pseudo invisible', 'espace invisible copier coller', 'texte invisible', 'caractère vide', 'nom invisible discord'],
    searchIntent: 'Personnes qui veulent copier un caractère invisible pour un pseudo, une bio ou un message.',
    seoTitle: 'Caractère invisible à copier-coller',
    seoDescription: 'Copiez un caractère invisible en un geste pour Discord, TikTok, Roblox, Fortnite et plus. 20 options à essayer et un détecteur. Gratuit.',
    h1: 'Caractère invisible à copier-coller',
    intro: 'Choisissez où vous l’utiliserez et touchez « Copier ». S’il est refusé, 19 autres options vous attendent juste en dessous.',
    contentBlocks: [
      {
        title: 'À quoi sert un caractère invisible',
        paragraphs: [
          'C’est un caractère Unicode qui prend une place dans le texte sans rien afficher. Il permet d’utiliser un pseudo déjà pris, d’espacer une bio ou d’envoyer un message qui paraît vide.',
          'Chaque jeu et chaque appli filtre des caractères différents. C’est pourquoi l’outil propose d’abord celui qui convient le mieux à la plateforme choisie.',
        ],
        list: ['Pseudos de jeu et noms de profil', 'Bios et légendes avec des lignes vides', 'Messages vides sur WhatsApp ou Discord', 'Espaces là où le champ les supprime'],
      },
      {
        title: 'Si le champ le refuse',
        paragraphs: [
          'Essayez un autre caractère de la liste, puis placez-le avant, après ou au milieu d’un vrai nom. Beaucoup de services refusent un nom entièrement vide mais acceptent ce mélange. Vous pouvez aussi augmenter les répétitions.',
        ],
      },
      {
        title: 'Détecter les caractères cachés',
        paragraphs: [
          'Collez un texte dans le détecteur pour voir où se cachent ces caractères et copier une version nettoyée. C’est utile quand un mot de passe, un code ou un identifiant copié depuis un site ne fonctionne pas.',
          'Tout se passe dans votre navigateur. N’utilisez pas ces caractères pour imiter une autre personne.',
        ],
      },
    ],
    faq: [
      { question: 'Quel est le caractère invisible le plus accepté ?', answer: 'Le Hangul Filler (U+3164) marche dans de nombreux jeux et applis. S’il est refusé, essayez le Braille Blank (U+2800).' },
      { question: 'Est-ce la même chose qu’une espace ?', answer: 'Non. Une espace ordinaire est souvent retirée au début et à la fin d’un champ. Ces caractères sont différents.' },
      { question: 'Est-ce que ça marche sur téléphone ?', answer: 'Oui, sur iPhone et Android, sans installer d’appli.' },
      { question: 'Mon texte est-il envoyé à un serveur ?', answer: 'Non. La copie et la détection se font dans votre navigateur.' },
    ],
  },
};
