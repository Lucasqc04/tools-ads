import type { Localized } from '@/lib/i18n/config';

export type NicknameSymbolCategoryId =
  | 'popular'
  | 'stars'
  | 'royal'
  | 'combat'
  | 'arrows'
  | 'brackets'
  | 'minimal'
  | 'hearts'
  | 'nature'
  | 'music'
  | 'cute'
  | 'japanese'
  | 'zodiac'
  | 'tags'
  | 'emoji-smileys'
  | 'emoji-people'
  | 'emoji-animals'
  | 'emoji-food'
  | 'emoji-activities'
  | 'emoji-travel'
  | 'emoji-objects'
  | 'emoji-flags';

export type NicknameTextStyleId =
  | 'original'
  | 'small-caps'
  | 'fullwidth'
  | 'bold'
  | 'monospace'
  | 'serif-bold'
  | 'italic'
  | 'bold-italic'
  | 'circled'
  | 'squared'
  | 'spaced'
  | 'underlined';

export type NicknameSymbolCategory = {
  id: NicknameSymbolCategoryId;
  labelByLocale: Localized< string>;
  symbols: string[];
};

export type NicknameFrame = {
  id: string;
  labelByLocale: Localized< string>;
  left: string;
  right: string;
};

export type NicknameTextStyle = {
  id: NicknameTextStyleId;
  labelByLocale: Localized< string>;
};

export type NicknameSymbolPlatform = {
  id: string;
  slug: string;
  name: string;
  featured: boolean;
  deviceCategory: 'mobile' | 'pc' | 'cross-platform';
  recommendedFrameIds: string[];
  recommendedStyleId: NicknameTextStyleId;
  guidanceByLocale: Localized< string>;
  contextByLocale: Localized< string>;
};

export type GeneratedNicknameVariant = {
  id: string;
  label: string;
  value: string;
  frameId: string;
};

export const nicknameSymbolCategories: NicknameSymbolCategory[] = [
  {
    id: 'popular',
    labelByLocale: { 'pt-br': 'Populares', en: 'Popular', es: 'Populares' , zh: '热门', fr: 'Populaires' },
    symbols: ['ツ', '亗', '乂', 'メ', '彡', '么', '〆', '々', 'ฬ', '乙', '࿐', '᭄', '乛', '气', 'ゞ', 'ミ'],
  },
  {
    id: 'stars',
    labelByLocale: { 'pt-br': 'Estrelas', en: 'Stars', es: 'Estrellas' , zh: '星星', fr: 'Étoiles' },
    symbols: ['★', '☆', '✦', '✧', '✩', '✪', '✯', '✰', '⋆', '✵', '❂', '✶', '✷', '✸', '✹', '✺'],
  },
  {
    id: 'royal',
    labelByLocale: { 'pt-br': 'Coroas', en: 'Royal', es: 'Coronas' , zh: '皇冠', fr: 'Royal' },
    symbols: ['♛', '♚', '♕', '♔', '♜', '♝', '♞', '♟', '⚜', '♠', '♦', '♣', '♤', '♢', '♧', '♙'],
  },
  {
    id: 'combat',
    labelByLocale: { 'pt-br': 'Combate', en: 'Combat', es: 'Combate' , zh: '战斗', fr: 'Combat' },
    symbols: ['⚔', 'ϟ', 'Ψ', '☬', '†', '‡', '⌁', '⌖', '⚡', '☠', '⛨', '⟁', '⚙', '⛓', '⚒', '⛊'],
  },
  {
    id: 'arrows',
    labelByLocale: { 'pt-br': 'Setas', en: 'Arrows', es: 'Flechas' , zh: '箭头', fr: 'Flèches' },
    symbols: ['➤', '➜', '➳', '➶', '➷', '➹', '➺', '➻', '➼', '➽', '➸', '⇝', '⇢', '↠', '↣', '➲'],
  },
  {
    id: 'brackets',
    labelByLocale: { 'pt-br': 'Molduras', en: 'Frames', es: 'Marcos' , zh: '边框', fr: 'Cadres' },
    symbols: ['『', '』', '「', '」', '【', '】', '〖', '〗', '꧁', '꧂', '༺', '༻', '《', '》', '〈', '〉'],
  },
  {
    id: 'minimal',
    labelByLocale: { 'pt-br': 'Minimalistas', en: 'Minimal', es: 'Minimalistas' , zh: '简约', fr: 'Minimaliste' },
    symbols: ['•', '·', '︱', '×', '〳', '〴', '⌇', '⌁', '⸻', 'ー', '・', '＿', '〜', '〰', '○', '◇'],
  },
  {
    id: 'hearts',
    labelByLocale: { 'pt-br': 'Corações', en: 'Hearts', es: 'Corazones' , zh: '爱心', fr: 'Cœurs' },
    symbols: ['♡', '♥', 'ღ', '❥', '❣', 'დ', 'ෆ', '୨୧', 'ᰔ', 'ꨄ', '❦', 'ლ', '♥︎', '❤︎', '❧', '۵'],
  },
  {
    id: 'nature',
    labelByLocale: { 'pt-br': 'Natureza', en: 'Nature', es: 'Naturaleza' , zh: '自然', fr: 'Nature' },
    symbols: ['✿', '❀', '❁', '❃', '❋', '❊', '☘', '♣', '☾', '☽', '☀', '☁', '❄', '☂', '☄', '𖤐'],
  },
  {
    id: 'music',
    labelByLocale: { 'pt-br': 'Música', en: 'Music', es: 'Música' , zh: '音乐', fr: 'Musique' },
    symbols: ['♪', '♫', '♬', '♩', '♭', '♮', '♯', '𝄞', '𝄢', '𝄡', '𝄐', '𝄪', '𝄫', '♭︎', '♯︎', '◖♪◗'],
  },
  {
    id: 'cute',
    labelByLocale: { 'pt-br': 'Fofos', en: 'Cute', es: 'Tiernos' , zh: '可爱', fr: 'Mignon' },
    symbols: ['୨୧', 'ʚ', 'ɞ', '꒰', '꒱', 'ෆ', 'ᰔ', 'ꨄ', 'ღ', 'დ', 'ৎ', '୭', '໒', '১', 'ଘ', 'ଓ'],
  },
  {
    id: 'japanese',
    labelByLocale: { 'pt-br': 'Japoneses', en: 'Japanese', es: 'Japoneses' , zh: '日系', fr: 'Japonais' },
    symbols: ['ツ', 'シ', 'ジ', 'メ', 'ミ', '彡', '々', '〆', 'の', 'へ', 'く', 'し', '乂', '乙', '亗', '么'],
  },
  {
    id: 'zodiac',
    labelByLocale: { 'pt-br': 'Zodíaco', en: 'Zodiac', es: 'Zodiaco' , zh: '星座', fr: 'Zodiaque' },
    symbols: ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓', '☉', '☽', '☾', '⊙'],
  },
  {
    id: 'tags',
    labelByLocale: { 'pt-br': 'Tags e clan', en: 'Tags & clan', es: 'Tags y clan' , zh: '战队标签', fr: 'Tags et clan' },
    symbols: ['[', ']', '<', '>', '|', '/', '\\', '+', '=', '#', '@', '!', '?', ':', ';', '_'],
  },
  {
    id: 'emoji-smileys',
    labelByLocale: { 'pt-br': 'Rostos', en: 'Smileys', es: 'Caras', zh: '表情', fr: 'Smileys' },
    symbols: [
      '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '🥲', '☺️', '😊', '😇', '🙂', '🙃', '😉',
      '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭',
      '🫢', '🫣', '🤫', '🤔', '🫡', '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '😴',
      '😵', '🥳', '🥹', '😎', '🤓', '😈', '👿', '💀', '🤡', '👻', '👽', '🤖',
    ],
  },
  {
    id: 'emoji-people',
    labelByLocale: { 'pt-br': 'Pessoas', en: 'People', es: 'Personas', zh: '人物', fr: 'Personnes' },
    symbols: [
      '👋', '🤚', '🖐️', '✋', '🖖', '🫱', '🫲', '🫳', '🫴', '👌', '🤌', '🤏', '✌️', '🤞', '🫰',
      '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜',
      '👏', '🙌', '🫶', '👐', '🤲', '🙏', '💪', '🦾', '🤝', '💅', '🤳', '🙋', '🙆', '🙅', '💃',
      '🕺', '🧍', '🧎', '🏃', '🚶', '🧘', '🧑‍🎤', '🧑‍🚀',
    ],
  },
  {
    id: 'emoji-animals',
    labelByLocale: { 'pt-br': 'Animais', en: 'Animals', es: 'Animales', zh: '动物', fr: 'Animaux' },
    symbols: [
      '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵',
      '🙈', '🙉', '🙊', '🐔', '🐧', '🐦', '🐤', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄',
      '🐝', '🦋', '🐌', '🐞', '🐜', '🪲', '🪳', '🦖', '🦕', '🐢', '🐍', '🦎', '🐙', '🦑', '🦐',
      '🦀', '🐡', '🐠', '🐟', '🐬', '🦈', '🐳', '🐋', '🦭', '🐊', '🦩', '🦚', '🦜', '🦔', '🦥',
      '🐘', '🦒', '🦓', '🦛', '🦏', '🐪', '🦘', '🦬',
    ],
  },
  {
    id: 'emoji-food',
    labelByLocale: { 'pt-br': 'Comida', en: 'Food', es: 'Comida', zh: '食物', fr: 'Nourriture' },
    symbols: [
      '🍏', '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒', '🍑', '🥭', '🍍',
      '🥥', '🥝', '🍅', '🥑', '🫒', '🥦', '🥬', '🥒', '🌶️', '🫑', '🌽', '🥕', '🧄', '🧅', '🥔',
      '🍠', '🥐', '🥯', '🍞', '🥖', '🥨', '🧀', '🥚', '🍳', '🥞', '🧇', '🥓', '🥩', '🍗', '🍖',
      '🍕', '🌭', '🍔', '🍟', '🌮', '🌯', '🥙', '🥪', '🥗', '🍜', '🍝', '🍣', '🍱', '🍛', '🍦',
      '🍨', '🍩', '🍪', '🎂', '🍰', '🧁', '🍫', '🍬', '🍭', '🍿', '🧋', '☕', '🥤', '🍵', '🥐',
    ],
  },
  {
    id: 'emoji-activities',
    labelByLocale: { 'pt-br': 'Esportes', en: 'Activities', es: 'Deportes', zh: '活动', fr: 'Sports' },
    symbols: [
      '⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🎱', '🏓', '🏸', '🥅', '🏒', '🏑', '🥍',
      '🏏', '🏹', '🥊', '🥋', '🎽', '🛹', '🛼', '⛸️', '🥌', '🎯', '🎮', '🎲', '🧩', '🎳', '🎰',
      '🎨', '🎭', '🎪', '🎤', '🎧', '🎸', '🎹', '🥁', '🏆', '🥇', '🥈', '🥉', '🏅', '🎖️', '🪁',
    ],
  },
  {
    id: 'emoji-travel',
    labelByLocale: { 'pt-br': 'Viagem', en: 'Travel', es: 'Viajes', zh: '旅行', fr: 'Voyage' },
    symbols: [
      '🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🛻', '🚚', '🚛', '🚜', '🛵',
      '🏍️', '🚲', '🛴', '🚔', '🚍', '🚠', '🚡', '🚃', '🚋', '🚄', '🚅', '🚆', '🚇', '🚉', '✈️',
      '🛫', '🛬', '🚀', '🛸', '🚁', '🚢', '🛳️', '⛵', '🚤', '🌋', '🗻', '🏖️', '🏝️', '🏜️', '🏕️',
      '🏟️', '🏛️', '🗽', '🗼', '🏰', '🏯', '🌆', '🌃', '🌉', '🌌', '🗺️', '🧭', '🛣️', '🛤️', '⛺',
    ],
  },
  {
    id: 'emoji-objects',
    labelByLocale: { 'pt-br': 'Objetos', en: 'Objects', es: 'Objetos', zh: '物品', fr: 'Objets' },
    symbols: [
      '🔥', '💧', '✨', '💫', '💥', '💯', '🔰', '⌛', '⏳', '🔒', '🔑', '🗝️', '💎', '💍', '🎁',
      '🎈', '🎉', '🎊', '🎀', '🪄', '🧸', '🎧', '🎤', '🎮', '🖥️', '💻', '⌚', '📱', '📷', '💡',
      '🔦', '🕯️', '🧭', '⚙️', '🛠️', '🧰', '🧲', '🧪', '🧬', '🔬', '🧹', '🧺', '💰', '💸', '🪙',
      '💳', '📚', '📖', '✏️', '🖊️', '📌', '📍', '🧵', '🪡', '🧶', '🪞', '🧿', '🪬', '🎒', '🧢',
    ],
  },
  {
    id: 'emoji-flags',
    labelByLocale: { 'pt-br': 'Bandeiras', en: 'Flags', es: 'Banderas', zh: '旗帜', fr: 'Drapeaux' },
    symbols: [
      '🏳️', '🏴', '🏁', '🚩', '🏳️‍🌈', '🏳️‍⚧️', '🇧🇷', '🇵🇹', '🇺🇸', '🇬🇧', '🇨🇦', '🇲🇽', '🇦🇷',
      '🇨🇱', '🇨🇴', '🇵🇪', '🇪🇸', '🇫🇷', '🇩🇪', '🇮🇹', '🇯🇵', '🇰🇷', '🇨🇳', '🇮🇳', '🇦🇺', '🇳🇿',
      '🇺🇦', '🇿🇦', '🇳🇬', '🇸🇦', '🇪🇬', '🇲🇦', '🇹🇷', '🇸🇪', '🇳🇴', '🇫🇮', '🇳🇱', '🇧🇪', '🇵🇱',
      '🇹🇭', '🇻🇳', '🇮🇩', '🇵🇭', '🇸🇬', '🇵🇰', '🇧🇩',
    ],
  },
];

export const nicknameFrameDefinitions: NicknameFrame[] = [
  {
    id: 'plain',
    labelByLocale: { 'pt-br': 'Sem moldura', en: 'No frame', es: 'Sin marco' , zh: '无边框', fr: 'Sans cadre' },
    left: '',
    right: '',
  },
  {
    id: 'spark',
    labelByLocale: { 'pt-br': 'Faísca', en: 'Spark', es: 'Chispa' , zh: '火花', fr: 'Étincelle' },
    left: '✦',
    right: '✦',
  },
  {
    id: 'katakana',
    labelByLocale: { 'pt-br': 'Katakana', en: 'Katakana', es: 'Katakana' , zh: '片假名', fr: 'Katakana' },
    left: 'ツ',
    right: 'ツ',
  },
  {
    id: 'blade',
    labelByLocale: { 'pt-br': 'Lâminas', en: 'Blades', es: 'Cuchillas' , zh: '刀刃', fr: 'Lames' },
    left: '乂',
    right: '乂',
  },
  {
    id: 'japanese-corners',
    labelByLocale: { 'pt-br': 'Cantos', en: 'Corners', es: 'Esquinas' , zh: '日式边角', fr: 'Coins' },
    left: '『',
    right: '』',
  },
  {
    id: 'royal',
    labelByLocale: { 'pt-br': 'Real', en: 'Royal', es: 'Real' , zh: '皇冠', fr: 'Royal' },
    left: '♛',
    right: '♛',
  },
  {
    id: 'ornate',
    labelByLocale: { 'pt-br': 'Ornamentado', en: 'Ornate', es: 'Ornamentado' , zh: '华丽', fr: 'Orné' },
    left: '꧁',
    right: '꧂',
  },
  {
    id: 'wing',
    labelByLocale: { 'pt-br': 'Asas', en: 'Wings', es: 'Alas' , zh: '翅膀', fr: 'Ailes' },
    left: '彡',
    right: '彡',
  },
  {
    id: 'lightning',
    labelByLocale: { 'pt-br': 'Raio', en: 'Lightning', es: 'Rayo' , zh: '闪电', fr: 'Éclair' },
    left: 'ϟ',
    right: 'ϟ',
  },
  {
    id: 'warrior',
    labelByLocale: { 'pt-br': 'Guerreiro', en: 'Warrior', es: 'Guerrero' , zh: '战士', fr: 'Guerrier' },
    left: '☬',
    right: '☬',
  },
  {
    id: 'pro',
    labelByLocale: { 'pt-br': 'Pro', en: 'Pro', es: 'Pro' , zh: '职业', fr: 'Pro' },
    left: '亗',
    right: '亗',
  },
  {
    id: 'heart',
    labelByLocale: { 'pt-br': 'Coração', en: 'Heart', es: 'Corazón' , zh: '爱心', fr: 'Cœur' },
    left: '♡',
    right: '♡',
  },
  {
    id: 'clan',
    labelByLocale: { 'pt-br': 'Clan', en: 'Clan', es: 'Clan' , zh: '战队', fr: 'Clan' },
    left: '[',
    right: ']',
  },
  {
    id: 'minimal',
    labelByLocale: { 'pt-br': 'Minimalista', en: 'Minimal', es: 'Minimalista' , zh: '简约', fr: 'Minimaliste' },
    left: '•',
    right: '•',
  },
  {
    id: 'star',
    labelByLocale: { 'pt-br': 'Estrela', en: 'Star', es: 'Estrella' , zh: '星星', fr: 'Étoile' },
    left: '★',
    right: '☆',
  },
  {
    id: 'double-spark',
    labelByLocale: { 'pt-br': 'Brilho duplo', en: 'Double spark', es: 'Brillo doble' , zh: '双重火花', fr: 'Double éclat' },
    left: '✧',
    right: '✦',
  },
  {
    id: 'arrow',
    labelByLocale: { 'pt-br': 'Setas', en: 'Arrows', es: 'Flechas' , zh: '箭头', fr: 'Flèches' },
    left: '➤',
    right: '➤',
  },
  {
    id: 'flower',
    labelByLocale: { 'pt-br': 'Flor', en: 'Flower', es: 'Flor' , zh: '花朵', fr: 'Fleur' },
    left: '✿',
    right: '✿',
  },
  {
    id: 'cute',
    labelByLocale: { 'pt-br': 'Fofo', en: 'Cute', es: 'Tierno' , zh: '可爱', fr: 'Mignon' },
    left: '꒰',
    right: '꒱',
  },
  {
    id: 'moon',
    labelByLocale: { 'pt-br': 'Lua', en: 'Moon', es: 'Luna' , zh: '月亮', fr: 'Lune' },
    left: '☾',
    right: '☽',
  },
  {
    id: 'bold-brackets',
    labelByLocale: { 'pt-br': 'Colchetes', en: 'Bold brackets', es: 'Corchetes' , zh: '粗边框', fr: 'Crochets épais' },
    left: '【',
    right: '】',
  },
  {
    id: 'angle',
    labelByLocale: { 'pt-br': 'Ângulos', en: 'Angles', es: 'Angulos' , zh: '尖角', fr: 'Angles' },
    left: '《',
    right: '》',
  },
  {
    id: 'wave',
    labelByLocale: { 'pt-br': 'Ondas', en: 'Waves', es: 'Ondas' , zh: '波浪', fr: 'Vagues' },
    left: '〜',
    right: '〜',
  },
  {
    id: 'crosshair',
    labelByLocale: { 'pt-br': 'Mira', en: 'Crosshair', es: 'Mira' , zh: '准星', fr: 'Viseur' },
    left: '⌖',
    right: '⌖',
  },
  {
    id: 'x-mark',
    labelByLocale: { 'pt-br': 'X', en: 'X mark', es: 'X' , zh: 'X 标记', fr: 'Croix X' },
    left: '×',
    right: '×',
  },
  {
    id: 'finisher',
    labelByLocale: { 'pt-br': 'Finalizador', en: 'Finisher', es: 'Finalizador' , zh: '收尾符', fr: 'Final' },
    left: '〆',
    right: '〆',
  },
  {
    id: 'feather',
    labelByLocale: { 'pt-br': 'Plumas', en: 'Feathers', es: 'Plumas' , zh: '羽毛', fr: 'Plumes' },
    left: '༺',
    right: '༻',
  },
  {
    id: 'music',
    labelByLocale: { 'pt-br': 'Musical', en: 'Music', es: 'Musical' , zh: '音乐', fr: 'Musique' },
    left: '♪',
    right: '♫',
  },
];

export const nicknameTextStyles: NicknameTextStyle[] = [
  {
    id: 'original',
    labelByLocale: { 'pt-br': 'Original', en: 'Original', es: 'Original' , zh: '原始', fr: 'Original' },
  },
  {
    id: 'small-caps',
    labelByLocale: { 'pt-br': 'Small caps', en: 'Small caps', es: 'Small caps' , zh: '小型大写', fr: 'Petites capitales' },
  },
  {
    id: 'fullwidth',
    labelByLocale: { 'pt-br': 'Largo', en: 'Fullwidth', es: 'Ancho' , zh: '全角', fr: 'Pleine largeur' },
  },
  {
    id: 'bold',
    labelByLocale: { 'pt-br': 'Negrito Unicode', en: 'Unicode bold', es: 'Negrita Unicode' , zh: 'Unicode 粗体', fr: 'Gras Unicode' },
  },
  {
    id: 'monospace',
    labelByLocale: { 'pt-br': 'Monoespacado', en: 'Monospace', es: 'Monoespaciado' , zh: '等宽', fr: 'Chasse fixe' },
  },
  {
    id: 'serif-bold',
    labelByLocale: { 'pt-br': 'Negrito serifado', en: 'Serif bold', es: 'Negrita serif' , zh: '衬线粗体', fr: 'Gras à empattements' },
  },
  {
    id: 'italic',
    labelByLocale: { 'pt-br': 'Itálico Unicode', en: 'Unicode italic', es: 'Cursiva Unicode' , zh: 'Unicode 斜体', fr: 'Italique Unicode' },
  },
  {
    id: 'bold-italic',
    labelByLocale: { 'pt-br': 'Negrito itálico', en: 'Bold italic', es: 'Negrita cursiva' , zh: '粗斜体', fr: 'Gras italique' },
  },
  {
    id: 'circled',
    labelByLocale: { 'pt-br': 'Circulado', en: 'Circled', es: 'Circulado' , zh: '圆圈', fr: 'Cerclé' },
  },
  {
    id: 'squared',
    labelByLocale: { 'pt-br': 'Quadrados', en: 'Squared', es: 'Cuadrados' , zh: '方框', fr: 'Encadré' },
  },
  {
    id: 'spaced',
    labelByLocale: { 'pt-br': 'Espaçado', en: 'Spaced', es: 'Espaciado' , zh: '间隔', fr: 'Espacé' },
  },
  {
    id: 'underlined',
    labelByLocale: { 'pt-br': 'Sublinhado', en: 'Underlined', es: 'Subrayado' , zh: '下划线', fr: 'Souligné' },
  },
];

export const nicknameSymbolPlatforms: NicknameSymbolPlatform[] = [
  {
    id: 'fortnite',
    slug: 'fortnite',
    name: 'Fortnite',
    featured: true,
    deviceCategory: 'cross-platform',
    recommendedFrameIds: ['lightning', 'katakana', 'blade', 'spark', 'minimal'],
    recommendedStyleId: 'original',
    guidanceByLocale: {
      'pt-br': 'Comece com símbolos curtos em texto. O filtro da Epic pode rejeitar glifos complexos ou nomes longos.',
      en: 'Start with short text symbols. Epic filters may reject complex glyphs or long display names.',
      es: 'Empieza con símbolos de texto cortos. Los filtros de Epic pueden rechazar glifos complejos o nombres largos.',
      zh: '先尝试简短的文字符号。Epic 的过滤规则可能会拒绝过于复杂的字形或过长的显示名称。',
      fr: 'Commencez par de courts symboles texte. Les filtres d’Epic peuvent refuser les glyphes complexes ou les noms longs.',
    },
    contextByLocale: {
      'pt-br': 'Priorize leitura no lobby, lista de amigos e partidas competitivas.',
      en: 'Prioritize readability in lobbies, friend lists, and competitive matches.',
      es: 'Prioriza la lectura en el lobby, la lista de amigos y partidas competitivas.',
      zh: '优先考虑在大厅、好友列表和竞技对局中的可读性。',
    },
  },
  {
    id: 'free-fire',
    slug: 'free-fire',
    name: 'Free Fire',
    featured: true,
    deviceCategory: 'mobile',
    recommendedFrameIds: ['ornate', 'pro', 'royal', 'warrior', 'wing'],
    recommendedStyleId: 'small-caps',
    guidanceByLocale: {
      'pt-br': 'Símbolos Unicode em texto tendem a renderizar melhor que emoji, mas a fonte pode variar por aparelho.',
      en: 'Text Unicode symbols tend to render better than emoji, but the game font can vary by device.',
      es: 'Los símbolos Unicode de texto suelen renderizar mejor que los emoji, pero la fuente puede variar por dispositivo.',
      zh: '文字类 Unicode 符号通常比表情符号渲染效果更好,但字体可能因设备而异。',
      fr: 'Les symboles Unicode en texte s’affichent souvent mieux que les emoji, mais la police du jeu varie selon l’appareil.',
    },
    contextByLocale: {
      'pt-br': 'Teste o resultado no perfil, guilda e telas pequenas antes de gastar uma troca de nome.',
      en: 'Test the result in profile, guild, and small-screen views before spending a name change.',
      es: 'Prueba el resultado en perfil, gremio y pantallas pequeñas antes de gastar un cambio de nombre.',
      zh: '在花费改名机会之前,先在个人资料、公会和小屏幕视图中测试效果。',
    },
  },
  {
    id: 'roblox',
    slug: 'roblox',
    name: 'Roblox',
    featured: true,
    deviceCategory: 'cross-platform',
    recommendedFrameIds: ['spark', 'heart', 'minimal', 'japanese-corners'],
    recommendedStyleId: 'original',
    guidanceByLocale: {
      'pt-br': 'Nome de usuário e nome de exibição seguem regras diferentes; alguns símbolos podem ser filtrados.',
      en: 'Usernames and display names follow different rules, and some symbols can be filtered.',
      es: 'El nombre de usuario y el nombre visible siguen reglas distintas, y algunos símbolos pueden filtrarse.',
      zh: '用户名和显示名称遵循不同规则,部分符号可能会被过滤。',
      fr: 'Le nom d’utilisateur et le nom d’affichage suivent des règles différentes, et certains symboles peuvent être filtrés.',
    },
    contextByLocale: {
      'pt-br': 'Prefira combinações simples que continuem legíveis no chat e dentro das experiências.',
      en: 'Prefer simple combinations that stay readable in chat and inside experiences.',
      es: 'Prefiere combinaciones simples que sigan legibles en el chat y dentro de las experiencias.',
      zh: '优先选择在聊天和各类体验中依然清晰可读的简单组合。',
    },
  },
  {
    id: 'valorant',
    slug: 'valorant',
    name: 'Valorant',
    featured: true,
    deviceCategory: 'pc',
    recommendedFrameIds: ['minimal', 'lightning', 'spark', 'clan'],
    recommendedStyleId: 'original',
    guidanceByLocale: {
      'pt-br': 'O Riot ID separa nome do jogo e tagline. Use decoração curta e mantenha a identificação clara.',
      en: 'Riot ID separates the game name and tagline. Keep decorations short and the identity clear.',
      es: 'Riot ID separa el nombre del juego y el tagline. Usa decoración corta y una identidad clara.',
      zh: 'Riot ID 会将游戏名称和标签分开显示。使用简短的装饰,保持身份清晰可辨。',
      fr: 'Le Riot ID sépare le nom de jeu et le tagline. Gardez une décoration courte et un nom clair.',
    },
    contextByLocale: {
      'pt-br': 'Confira como o nickname aparece no placar, feed e lista do grupo.',
      en: 'Check how the nickname appears on the scoreboard, feed, and party list.',
      es: 'Revisa como aparece el nickname en el marcador, el feed y la lista del grupo.',
      zh: '确认昵称在记分板、动态消息和队伍列表中的显示效果。',
    },
  },
  {
    id: 'cod-mobile',
    slug: 'cod-mobile',
    name: 'COD Mobile',
    featured: true,
    deviceCategory: 'mobile',
    recommendedFrameIds: ['blade', 'warrior', 'pro', 'lightning', 'clan'],
    recommendedStyleId: 'small-caps',
    guidanceByLocale: {
      'pt-br': 'Decorações compactas funcionam melhor em telas mobile. Evite empilhar muitos glifos.',
      en: 'Compact decorations work better on mobile screens. Avoid stacking too many glyphs.',
      es: 'Las decoraciones compactas funcionan mejor en pantallas móviles. Evita acumular demasiados glifos.',
      zh: '紧凑的装饰在移动端屏幕上效果更好。避免堆叠过多字形。',
      fr: 'Les décorations compactes passent mieux sur mobile. Évitez d’empiler trop de glyphes.',
    },
    contextByLocale: {
      'pt-br': 'Teste o nome na lista do clan, lobby e placar, onde o espaço visual é menor.',
      en: 'Test the name in clan lists, lobbies, and scoreboards where visual space is tighter.',
      es: 'Prueba el nombre en listas de clan, lobbies y marcadores donde hay menos espacio visual.',
      zh: '在战队列表、大厅和记分板等视觉空间较小的地方测试名称效果。',
    },
  },
  {
    id: 'pubg-mobile',
    slug: 'pubg-mobile',
    name: 'PUBG Mobile',
    featured: true,
    deviceCategory: 'mobile',
    recommendedFrameIds: ['wing', 'warrior', 'royal', 'blade', 'minimal'],
    recommendedStyleId: 'small-caps',
    guidanceByLocale: {
      'pt-br': 'Use símbolos de texto compactos e teste a fonte no mesmo aparelho em que você joga.',
      en: 'Use compact text symbols and test the font on the same device you play on.',
      es: 'Usa símbolos de texto compactos y prueba la fuente en el mismo dispositivo donde juegas.',
      zh: '使用紧凑的文字符号,并在你实际游戏的设备上测试字体效果。',
      fr: 'Utilisez des symboles texte compacts et testez la police sur l’appareil avec lequel vous jouez.',
    },
    contextByLocale: {
      'pt-br': 'Observe o resultado em listas de squad, clan e feed de eliminações.',
      en: 'Review the result in squad lists, clans, and the elimination feed.',
      es: 'Revisa el resultado en listas de squad, clan y feed de eliminaciones.',
      zh: '留意名称在小队列表、战队和淘汰动态中的显示效果。',
    },
  },
  {
    id: 'counter-strike-2',
    slug: 'cs2',
    name: 'CS2',
    featured: true,
    deviceCategory: 'pc',
    recommendedFrameIds: ['clan', 'minimal', 'lightning', 'blade'],
    recommendedStyleId: 'original',
    guidanceByLocale: {
      'pt-br': 'O nome exibido normalmente vem do perfil Steam; servidores e placares podem renderizar símbolos de formas diferentes.',
      en: 'The displayed name normally comes from Steam, while servers and scoreboards may render symbols differently.',
      es: 'El nombre visible normalmente viene de Steam, y servidores y marcadores pueden renderizar símbolos de forma distinta.',
      zh: '显示名称通常来自 Steam 个人资料,服务器和记分板对符号的渲染方式可能不同。',
      fr: 'Le nom affiché vient normalement de Steam ; les serveurs et tableaux des scores peuvent afficher les symboles autrement.',
    },
    contextByLocale: {
      'pt-br': 'Mantenha o nome curto para leitura rápida no placar, kill feed e demos.',
      en: 'Keep it short for fast reading in the scoreboard, kill feed, and demos.',
      es: 'Mantenlo corto para leer rápido en el marcador, kill feed y demos.',
      zh: '保持名称简短,便于在记分板、击杀信息和录像中快速阅读。',
    },
  },
  {
    id: 'minecraft',
    slug: 'minecraft',
    name: 'Minecraft',
    featured: false,
    deviceCategory: 'cross-platform',
    recommendedFrameIds: ['minimal', 'clan', 'spark', 'japanese-corners'],
    recommendedStyleId: 'original',
    guidanceByLocale: {
      'pt-br': 'Java, Bedrock e servidores privados podem aplicar regras diferentes para nomes e apelidos.',
      en: 'Java, Bedrock, and private servers can apply different rules to account names and nicknames.',
      es: 'Java, Bedrock y servidores privados pueden aplicar reglas distintas a nombres y apodos.',
      zh: 'Java 版、基岩版和私服可能对账号名称和昵称采用不同的规则。',
      fr: 'Java, Bedrock et les serveurs privés peuvent appliquer des règles différentes aux noms et aux pseudos.',
    },
    contextByLocale: {
      'pt-br': 'Confirme se o símbolo é aceito pelo servidor e se aparece bem no chat e na lista de jogadores.',
      en: 'Confirm the symbol is accepted by the server and renders well in chat and player lists.',
      es: 'Confirma que el servidor acepta el símbolo y que aparece bien en chat y listas de jugadores.',
      zh: '确认服务器是否接受该符号,并检查它在聊天和玩家列表中的显示效果。',
    },
  },
  {
    id: 'brawl-stars',
    slug: 'brawl-stars',
    name: 'Brawl Stars',
    featured: false,
    deviceCategory: 'mobile',
    recommendedFrameIds: ['spark', 'royal', 'heart', 'pro'],
    recommendedStyleId: 'small-caps',
    guidanceByLocale: {
      'pt-br': 'Escolha molduras curtas para preservar leitura nas telas compactas do jogo.',
      en: 'Choose short frames to preserve readability on the game’s compact screens.',
      es: 'Elige marcos cortos para mantener la lectura en las pantallas compactas del juego.',
      zh: '选择较短的边框,以便在游戏紧凑的屏幕上保持可读性。',
      fr: 'Choisissez des cadres courts pour rester lisible sur les écrans compacts du jeu.',
    },
    contextByLocale: {
      'pt-br': 'Teste no perfil, clube e apresentação da batalha antes de manter a alteração.',
      en: 'Test it in profile, club, and battle intro views before keeping the change.',
      es: 'Pruebalo en perfil, club y presentación de batalla antes de mantener el cambio.',
      zh: '在保留修改前,先在个人资料、俱乐部和对局开场画面中测试效果。',
    },
  },
  {
    id: 'rocket-league',
    slug: 'rocket-league',
    name: 'Rocket League',
    featured: false,
    deviceCategory: 'cross-platform',
    recommendedFrameIds: ['lightning', 'spark', 'minimal', 'clan'],
    recommendedStyleId: 'original',
    guidanceByLocale: {
      'pt-br': 'O nome pode depender da conta vinculada e da plataforma; nem todo glifo é compartilhado entre fontes.',
      en: 'The name can depend on the linked account and platform, and not every glyph is shared across fonts.',
      es: 'El nombre puede depender de la cuenta vinculada y la plataforma, y no todas las fuentes comparten los mismos glifos.',
      zh: '名称可能取决于关联的账号和平台,并非所有字体都支持相同的字形。',
      fr: 'Le nom peut dépendre du compte lié et de la plateforme, et toutes les polices n’ont pas les mêmes glyphes.',
    },
    contextByLocale: {
      'pt-br': 'Verifique legibilidade no placar, replay de gol e lista do grupo.',
      en: 'Check readability in scoreboards, goal replays, and party lists.',
      es: 'Comprueba la lectura en marcador, repetición de gol y lista del grupo.',
      zh: '检查名称在记分板、进球回放和队伍列表中的可读性。',
    },
  },
  {
    id: 'mobile-legends',
    slug: 'mobile-legends',
    name: 'Mobile Legends: Bang Bang',
    featured: true,
    deviceCategory: 'mobile',
    recommendedFrameIds: ['pro', 'warrior', 'lightning', 'clan'],
    recommendedStyleId: 'small-caps',
    guidanceByLocale: {
      'pt-br': 'Use uma moldura curta para manter o nome legível durante as partidas e no perfil.',
      en: 'Use a short frame to keep your name readable during matches and on your profile.',
      es: 'Usa un marco corto para mantener el nombre legible durante las partidas y en el perfil.',
      zh: '使用简短的边框,让昵称在对局和个人资料中保持清晰。',
      fr: 'Utilisez un cadre court pour garder votre nom lisible en match et sur votre profil.',
    },
    contextByLocale: {
      'pt-br': 'Confira o resultado no perfil, na lista de amigos e na tela de seleção de heróis.',
      en: 'Check the result on your profile, friends list, and hero selection screen.',
      es: 'Revisa el resultado en tu perfil, la lista de amigos y la selección de heroes.',
      zh: '请在个人资料、好友列表和英雄选择界面检查效果。',
    },
  },
  {
    id: 'honor-of-kings',
    slug: 'honor-of-kings',
    name: 'Honor of Kings',
    featured: true,
    deviceCategory: 'mobile',
    recommendedFrameIds: ['minimal', 'pro', 'spark', 'clan'],
    recommendedStyleId: 'original',
    guidanceByLocale: {
      'pt-br': 'Prefira símbolos Unicode simples e confirme se o cliente aceita o nome completo.',
      en: 'Prefer simple Unicode symbols and confirm that the game accepts the complete name.',
      es: 'Prefiere símbolos Unicode sencillos y confirma que el juego acepta el nombre completo.',
      zh: '优先使用简单的 Unicode 符号,并确认游戏接受完整昵称。',
      fr: 'Préférez les symboles Unicode simples et vérifiez que le jeu accepte le nom complet.',
    },
    contextByLocale: {
      'pt-br': 'Teste no perfil e na sala antes de confirmar uma troca de nome.',
      en: 'Test it in your profile and lobby before confirming a name change.',
      es: 'Pruebalo en el perfil y la sala antes de confirmar un cambio de nombre.',
      zh: '确认更改名称前,先在个人资料和大厅中测试。',
    },
  },
  {
    id: 'league-of-legends',
    slug: 'league-of-legends',
    name: 'League of Legends',
    featured: false,
    deviceCategory: 'pc',
    recommendedFrameIds: ['clan', 'minimal', 'lightning', 'spark'],
    recommendedStyleId: 'original',
    guidanceByLocale: {
      'pt-br': 'O Riot ID tem nome e tagline separados. Mantenha a decoração curta e fácil de ler.',
      en: 'Riot ID separates the game name and tagline. Keep decoration short and easy to read.',
      es: 'Riot ID separa el nombre del juego y la etiqueta. Usa una decoración corta y legible.',
      zh: 'Riot ID 将游戏名称和标签分开。装饰尽量简短,方便阅读。',
      fr: 'Le Riot ID sépare le nom de jeu et le tagline. Gardez une décoration courte et facile à lire.',
    },
    contextByLocale: {
      'pt-br': 'Veja como o nome aparece no placar, no chat e na lista de amigos.',
      en: 'Check how the name appears in the scoreboard, chat, and friends list.',
      es: 'Comprueba como aparece el nombre en el marcador, el chat y la lista de amigos.',
      zh: '检查昵称在记分板、聊天和好友列表中的显示效果。',
    },
  },
  {
    id: 'apex-legends',
    slug: 'apex-legends',
    name: 'Apex Legends',
    featured: false,
    deviceCategory: 'cross-platform',
    recommendedFrameIds: ['minimal', 'lightning', 'blade', 'clan'],
    recommendedStyleId: 'original',
    guidanceByLocale: {
      'pt-br': 'A conta vinculada e a plataforma podem mudar como o nome e exibido. Teste uma moldura curta.',
      en: 'The linked account and platform can change how your name is displayed. Test a short frame.',
      es: 'La cuenta vinculada y la plataforma pueden cambiar como se muestra el nombre. Prueba un marco corto.',
      zh: '关联账号和平台可能会影响昵称显示方式。请先测试简短边框。',
      fr: 'Le compte lié et la plateforme peuvent changer l’affichage de votre nom. Testez un cadre court.',
    },
    contextByLocale: {
      'pt-br': 'Confira no lobby, no placar e na lista do esquadrão antes de salvar.',
      en: 'Check the lobby, scoreboard, and squad list before saving.',
      es: 'Revisa la sala, el marcador y la lista del escuadrón antes de guardar.',
      zh: '保存前请检查大厅、记分板和小队列表。',
    },
  },
  {
    id: 'delta-force',
    slug: 'delta-force',
    name: 'Delta Force',
    featured: true,
    deviceCategory: 'cross-platform',
    recommendedFrameIds: ['warrior', 'blade', 'minimal', 'clan'],
    recommendedStyleId: 'original',
    guidanceByLocale: {
      'pt-br': 'A versão para PC e a versão mobile podem tratar fontes e limites de nome de formas diferentes.',
      en: 'PC and mobile versions may handle fonts and name limits differently.',
      es: 'Las versiones para PC y móvil pueden gestionar las fuentes y los limites de nombre de forma distinta.',
      zh: 'PC 版和手机版对字体及昵称长度的处理可能不同。',
      fr: 'Les versions PC et mobile peuvent gérer différemment les polices et la longueur des noms.',
    },
    contextByLocale: {
      'pt-br': 'Teste o nome no perfil e na lista de equipe do mesmo dispositivo em que joga.',
      en: 'Test the name in your profile and squad list on the device you play on.',
      es: 'Prueba el nombre en tu perfil y en la lista de equipo desde el dispositivo donde juegas.',
      zh: '请在实际使用的设备上检查个人资料和小队列表中的昵称。',
    },
  },
  {
    id: 'marvel-rivals',
    slug: 'marvel-rivals',
    name: 'Marvel Rivals',
    featured: true,
    deviceCategory: 'pc',
    recommendedFrameIds: ['spark', 'minimal', 'lightning', 'clan'],
    recommendedStyleId: 'original',
    guidanceByLocale: {
      'pt-br': 'Use poucos símbolos para o nome continuar legível na partida e no placar.',
      en: 'Use only a few symbols so the name stays readable in matches and on the scoreboard.',
      es: 'Usa pocos símbolos para que el nombre siga legible en partidas y en el marcador.',
      zh: '少用装饰符号,让昵称在对局和记分板上保持清晰。',
      fr: 'N’utilisez que quelques symboles pour que le nom reste lisible en match et au tableau des scores.',
    },
    contextByLocale: {
      'pt-br': 'Confira o nome no perfil, na equipe e no placar antes de confirma-lo.',
      en: 'Check the name in your profile, team, and scoreboard before confirming it.',
      es: 'Revisa el nombre en tu perfil, equipo y marcador antes de confirmarlo.',
      zh: '确认前请在个人资料、队伍和记分板中检查昵称。',
    },
  },
  {
    id: 'blood-strike',
    slug: 'blood-strike',
    name: 'Blood Strike',
    featured: false,
    deviceCategory: 'mobile',
    recommendedFrameIds: ['blade', 'lightning', 'minimal', 'warrior'],
    recommendedStyleId: 'small-caps',
    guidanceByLocale: {
      'pt-br': 'Prefira poucos caracteres decorativos e confirme se o nome continua legível na fonte do jogo.',
      en: 'Use only a few decorative characters and confirm the name stays readable in the game font.',
      es: 'Usa pocos caracteres decorativos y confirma que el nombre siga legible con la fuente del juego.',
      zh: '少用装饰字符,并确认游戏字体仍能清晰显示昵称。',
      fr: 'N’utilisez que quelques caractères décoratifs et vérifiez que le nom reste lisible dans la police du jeu.',
    },
    contextByLocale: {
      'pt-br': 'Confira o resultado no lobby, no esquadrão e no feed de combate antes de trocar o nome.',
      en: 'Check the lobby, squad, and combat feed before changing your name.',
      es: 'Revisa la sala, el escuadrón y el feed de combate antes de cambiar el nombre.',
      zh: '更改名称前,请在大厅、小队和战斗动态中检查显示效果。',
    },
  },
  {
    id: 'arena-breakout',
    slug: 'arena-breakout',
    name: 'Arena Breakout',
    featured: false,
    deviceCategory: 'mobile',
    recommendedFrameIds: ['minimal', 'warrior', 'blade', 'clan'],
    recommendedStyleId: 'original',
    guidanceByLocale: {
      'pt-br': 'Em um shooter tático, um nick curto e claro facilita identificar aliados durante a partida.',
      en: 'In a tactical shooter, a short, clear nickname makes teammates easier to identify in a match.',
      es: 'En un shooter táctico, un nickname corto y claro facilita identificar a tus compañeros durante la partida.',
      zh: '战术射击游戏中,简短清晰的昵称有助于在对局中辨认队友。',
      fr: 'Dans un jeu de tir tactique, un pseudo court et clair aide vos coéquipiers à vous identifier.',
    },
    contextByLocale: {
      'pt-br': 'Teste na equipe e no perfil; fontes e limites podem variar entre modos e atualizações.',
      en: 'Test it in your squad and profile; fonts and limits can vary by mode and update.',
      es: 'Pruebalo en el equipo y el perfil; las fuentes y los limites pueden variar según el modo y la actualización.',
      zh: '请在小队和个人资料中测试;字体和长度限制可能随模式及版本更新而变化。',
    },
  },
  {
    id: 'standoff-2',
    slug: 'standoff-2',
    name: 'Standoff 2',
    featured: false,
    deviceCategory: 'mobile',
    recommendedFrameIds: ['minimal', 'lightning', 'blade', 'clan'],
    recommendedStyleId: 'original',
    guidanceByLocale: {
      'pt-br': 'Use uma moldura simples para manter o nick legível em placares e partidas competitivas.',
      en: 'Use a simple frame to keep your nickname readable on scoreboards and in competitive matches.',
      es: 'Usa un marco sencillo para mantener el nickname legible en marcadores y partidas competitivas.',
      zh: '使用简洁的边框,让昵称在记分板和竞技对局中清晰可读。',
      fr: 'Utilisez un cadre simple pour garder votre pseudo lisible au tableau des scores et en compétition.',
    },
    contextByLocale: {
      'pt-br': 'Confira o nome no lobby, na lista do time e no placar antes de salvar a alteração.',
      en: 'Check the lobby, team list, and scoreboard before saving the change.',
      es: 'Revisa la sala, la lista del equipo y el marcador antes de guardar el cambio.',
      zh: '保存更改前,请在大厅、队伍列表和记分板中检查昵称。',
    },
  },
  {
    id: 'critical-ops',
    slug: 'critical-ops',
    name: 'Critical Ops',
    featured: false,
    deviceCategory: 'mobile',
    recommendedFrameIds: ['minimal', 'pro', 'lightning', 'clan'],
    recommendedStyleId: 'original',
    guidanceByLocale: {
      'pt-br': 'Mantenha o nick curto para leitura rápida em um FPS competitivo de tela pequena.',
      en: 'Keep the nickname short for quick reading in a competitive FPS on a small screen.',
      es: 'Mantén el nickname corto para leerlo rápido en un FPS competitivo y en pantalla pequeña.',
      zh: '昵称尽量简短,方便在小屏幕的竞技 FPS 中快速辨认。',
      fr: 'Gardez un pseudo court pour une lecture rapide dans un FPS compétitif sur petit écran.',
    },
    contextByLocale: {
      'pt-br': 'Veja como os símbolos aparecem no placar, na lista de equipe e no perfil do jogador.',
      en: 'Check how symbols appear on the scoreboard, team list, and player profile.',
      es: 'Comprueba como aparecen los símbolos en el marcador, la lista del equipo y el perfil.',
      zh: '检查符号在记分板、队伍列表和玩家资料中的显示效果。',
    },
  },
  {
    id: 'war-robots',
    slug: 'war-robots',
    name: 'War Robots',
    featured: false,
    deviceCategory: 'mobile',
    recommendedFrameIds: ['warrior', 'minimal', 'lightning', 'clan'],
    recommendedStyleId: 'small-caps',
    guidanceByLocale: {
      'pt-br': 'Combine um nome fácil de reconhecer com poucos símbolos para as batalhas de equipe.',
      en: 'Pair an easy-to-recognize name with a few symbols for team battles.',
      es: 'Combina un nombre fácil de reconocer con pocos símbolos para las batallas por equipos.',
      zh: '使用易于辨认的名称,并少量搭配符号以适应团队战斗。',
      fr: 'Associez un nom facile à reconnaître à quelques symboles pour les combats en équipe.',
    },
    contextByLocale: {
      'pt-br': 'Confira o apelido no hangar, na equipe e durante uma partida antes de confirmar.',
      en: 'Check the nickname in the hangar, team view, and a match before confirming it.',
      es: 'Revisa el apodo en el hangar, el equipo y una partida antes de confirmarlo.',
      zh: '确认前,请在机库、队伍界面和对局中检查昵称。',
    },
  },
  {
    id: 'identity-v',
    slug: 'identity-v',
    name: 'Identity V',
    featured: false,
    deviceCategory: 'mobile',
    recommendedFrameIds: ['minimal', 'spark', 'moon', 'japanese-corners'],
    recommendedStyleId: 'original',
    guidanceByLocale: {
      'pt-br': 'Em partidas assimétricas, prefira símbolos que não atrapalhem a leitura do nome no lobby.',
      en: 'For asymmetric matches, choose symbols that do not make your lobby name harder to read.',
      es: 'En partidas asimetricas, elige símbolos que no dificulten leer tu nombre en la sala.',
      zh: '非对称对局中,选择不会妨碍大厅昵称辨认的符号。',
      fr: 'Pour les parties asymétriques, choisissez des symboles qui ne gênent pas la lecture du nom dans le lobby.',
    },
    contextByLocale: {
      'pt-br': 'Confira o nome no lobby, na equipe de sobreviventes e no perfil; o jogo pode filtrar alguns glifos.',
      en: 'Check the lobby, survivor team, and profile; the game may filter some glyphs.',
      es: 'Revisa la sala, el equipo de supervivientes y el perfil; el juego puede filtrar algunos glifos.',
      zh: '请在大厅、求生者队伍和个人资料中检查昵称;游戏可能会过滤部分字形。',
    },
  },
  {
    id: 'among-us',
    slug: 'among-us',
    name: 'Among Us',
    featured: false,
    deviceCategory: 'cross-platform',
    recommendedFrameIds: ['cute', 'minimal', 'stars', 'japanese-corners'],
    recommendedStyleId: 'original',
    guidanceByLocale: {
      'pt-br': 'O nick aparece sobre o personagem e em salas cheias; use uma combinação curta e fácil de ler.',
      en: 'Your name appears above your character and in busy lobbies, so keep it short and readable.',
      es: 'Tu nombre aparece sobre el personaje y en salas concurridas; usa una combinación corta y legible.',
      zh: '昵称会显示在角色上方和拥挤的大厅中,请保持简短易读。',
      fr: 'Votre nom apparaît au-dessus de votre personnage et dans des lobbies remplis : gardez-le court et lisible.',
    },
    contextByLocale: {
      'pt-br': 'Teste no lobby antes de entrar na partida; regras de nome podem mudar entre versões.',
      en: 'Test it in the lobby before joining a match; name rules may change between versions.',
      es: 'Pruebalo en la sala antes de entrar a una partida; las reglas pueden cambiar entre versiones.',
      zh: '进入对局前请先在大厅测试;不同版本的名称规则可能变化。',
    },
  },
  {
    id: 'stumble-guys',
    slug: 'stumble-guys',
    name: 'Stumble Guys',
    featured: false,
    deviceCategory: 'cross-platform',
    recommendedFrameIds: ['cute', 'spark', 'minimal', 'stars'],
    recommendedStyleId: 'original',
    guidanceByLocale: {
      'pt-br': 'Use decorações compactas para o nome continuar visível em corridas com muitos jogadores.',
      en: 'Use compact decorations so your name stays visible in races with many players.',
      es: 'Usa decoraciones compactas para que tu nombre siga visible en carreras con muchos jugadores.',
      zh: '使用紧凑装饰,让昵称在多人竞速中保持清晰可见。',
      fr: 'Utilisez des décorations compactes pour que votre nom reste visible dans les courses à plusieurs.',
    },
    contextByLocale: {
      'pt-br': 'Confira o resultado no lobby e nas telas de partida, especialmente se joga em celular.',
      en: 'Check the lobby and match screens, especially if you play on a phone.',
      es: 'Revisa la sala y las pantallas de partida, sobre todo si juegas en el celular.',
      zh: '请在大厅和对局界面中检查效果,尤其是在手机上游玩时。',
    },
  },
  {
    id: '8-ball-pool',
    slug: '8-ball-pool',
    name: '8 Ball Pool',
    featured: false,
    deviceCategory: 'mobile',
    recommendedFrameIds: ['minimal', 'royal', 'stars', 'pro'],
    recommendedStyleId: 'small-caps',
    guidanceByLocale: {
      'pt-br': 'Prefira um nome curto para manter a leitura em partidas PvP, torneios e listas de amigos.',
      en: 'Choose a short name for readability in PvP matches, tournaments, and friend lists.',
      es: 'Elige un nombre corto para facilitar la lectura en partidas PvP, torneos y listas de amigos.',
      zh: '选择简短名称,方便在 PvP 对局、锦标赛和好友列表中辨认。',
      fr: 'Choisissez un nom court, lisible en PvP, en tournoi et dans les listes d’amis.',
    },
    contextByLocale: {
      'pt-br': 'Confira qual nome o jogo exibe na sua conta Miniclip e teste os símbolos antes de trocar.',
      en: 'Check which name your Miniclip account displays and test symbols before changing it.',
      es: 'Comprueba qué nombre muestra tu cuenta Miniclip y prueba los símbolos antes de cambiarlo.',
      zh: '更改前请确认 Miniclip 账号显示的名称,并测试符号效果。',
    },
  },
  {
    id: 'whiteout-survival',
    slug: 'whiteout-survival',
    name: 'Whiteout Survival',
    featured: false,
    deviceCategory: 'mobile',
    recommendedFrameIds: ['royal', 'minimal', 'clan', 'stars'],
    recommendedStyleId: 'original',
    guidanceByLocale: {
      'pt-br': 'Em um jogo de estratégia com alianças, priorize um nome que seus companheiros reconheçam.',
      en: 'In an alliance strategy game, prioritize a name your teammates can recognize.',
      es: 'En un juego de estrategia con alianzas, prioriza un nombre que tus compañeros reconozcan.',
      zh: '联盟策略游戏中,优先使用队友容易辨认的名称。',
      fr: 'Dans un jeu de stratégie d’alliance, privilégiez un nom que vos coéquipiers reconnaissent.',
    },
    contextByLocale: {
      'pt-br': 'Teste no perfil, no chat da aliança e nos eventos; fontes e limites podem variar.',
      en: 'Test it in your profile, alliance chat, and events; fonts and limits may vary.',
      es: 'Pruebalo en el perfil, el chat de alianza y los eventos; las fuentes y limites pueden variar.',
      zh: '请在个人资料、联盟聊天和活动界面中测试;字体和长度限制可能不同。',
    },
  },
];

const smallCapsMap: Record<string, string> = {
  a: 'ᴀ',
  b: 'ʙ',
  c: 'ᴄ',
  d: 'ᴅ',
  e: 'ᴇ',
  f: 'ꜰ',
  g: 'ɢ',
  h: 'ʜ',
  i: 'ɪ',
  j: 'ᴊ',
  k: 'ᴋ',
  l: 'ʟ',
  m: 'ᴍ',
  n: 'ɴ',
  o: 'ᴏ',
  p: 'ᴘ',
  q: 'ǫ',
  r: 'ʀ',
  s: 'ꜱ',
  t: 'ᴛ',
  u: 'ᴜ',
  v: 'ᴠ',
  w: 'ᴡ',
  x: 'x',
  y: 'ʏ',
  z: 'ᴢ',
};

const mapAsciiAlphanumeric = (
  value: string,
  uppercaseStart: number,
  lowercaseStart: number,
  digitStart: number,
): string =>
  Array.from(value)
    .map((character) => {
      const codePoint = character.codePointAt(0) ?? 0;

      if (codePoint >= 65 && codePoint <= 90) {
        return String.fromCodePoint(uppercaseStart + codePoint - 65);
      }

      if (codePoint >= 97 && codePoint <= 122) {
        return String.fromCodePoint(lowercaseStart + codePoint - 97);
      }

      if (codePoint >= 48 && codePoint <= 57) {
        return String.fromCodePoint(digitStart + codePoint - 48);
      }

      return character;
    })
    .join('');

const toCircledText = (value: string): string =>
  Array.from(value)
    .map((character) => {
      const codePoint = character.codePointAt(0) ?? 0;

      if (codePoint >= 65 && codePoint <= 90) {
        return String.fromCodePoint(0x24b6 + codePoint - 65);
      }

      if (codePoint >= 97 && codePoint <= 122) {
        return String.fromCodePoint(0x24d0 + codePoint - 97);
      }

      if (codePoint === 48) {
        return '⓪';
      }

      if (codePoint >= 49 && codePoint <= 57) {
        return String.fromCodePoint(0x2460 + codePoint - 49);
      }

      return character;
    })
    .join('');

const toSquaredText = (value: string): string =>
  Array.from(value)
    .map((character) => {
      const uppercase = character.toUpperCase();
      const codePoint = uppercase.codePointAt(0) ?? 0;

      if (codePoint >= 65 && codePoint <= 90) {
        return String.fromCodePoint(0x1f130 + codePoint - 65);
      }

      return character;
    })
    .join('');

export const transformNicknameText = (
  value: string,
  styleId: NicknameTextStyleId,
): string => {
  if (styleId === 'small-caps') {
    return Array.from(value)
      .map((character) => smallCapsMap[character.toLowerCase()] ?? character)
      .join('');
  }

  if (styleId === 'fullwidth') {
    return mapAsciiAlphanumeric(value, 0xff21, 0xff41, 0xff10);
  }

  if (styleId === 'bold') {
    return mapAsciiAlphanumeric(value, 0x1d5d4, 0x1d5ee, 0x1d7ec);
  }

  if (styleId === 'monospace') {
    return mapAsciiAlphanumeric(value, 0x1d670, 0x1d68a, 0x1d7f6);
  }

  if (styleId === 'serif-bold') {
    return mapAsciiAlphanumeric(value, 0x1d400, 0x1d41a, 0x1d7ce);
  }

  if (styleId === 'italic') {
    return mapAsciiAlphanumeric(value, 0x1d608, 0x1d622, 0x30);
  }

  if (styleId === 'bold-italic') {
    return mapAsciiAlphanumeric(value, 0x1d63c, 0x1d656, 0x1d7ec);
  }

  if (styleId === 'circled') {
    return toCircledText(value);
  }

  if (styleId === 'squared') {
    return toSquaredText(value);
  }

  if (styleId === 'spaced') {
    return Array.from(value).join('\u2009');
  }

  if (styleId === 'underlined') {
    return Array.from(value)
      .map((character) => (character.trim() ? `${character}\u0332` : character))
      .join('');
  }

  return value;
};

export type NicknameTextEditResult = {
  value: string;
  cursor: number;
};

const clampTextIndex = (value: string, index: number): number =>
  Math.max(0, Math.min(index, value.length));

export const limitNicknameCharacters = (value: string, limit = 48): string =>
  Array.from(value).slice(0, limit).join('');

export const insertNicknameTextAtSelection = (
  value: string,
  addition: string,
  selectionStart: number,
  selectionEnd: number,
  limit = 48,
): NicknameTextEditResult => {
  const limitedValue = limitNicknameCharacters(value, limit);
  const start = clampTextIndex(limitedValue, Math.min(selectionStart, selectionEnd));
  const end = clampTextIndex(limitedValue, Math.max(selectionStart, selectionEnd));
  const before = limitedValue.slice(0, start);
  const after = limitedValue.slice(end);
  const availableCharacters = Math.max(
    0,
    limit - Array.from(`${before}${after}`).length,
  );
  const insertedText = Array.from(addition).slice(0, availableCharacters).join('');

  return {
    value: `${before}${insertedText}${after}`,
    cursor: before.length + insertedText.length,
  };
};

export const deleteNicknameTextAtSelection = (
  value: string,
  selectionStart: number,
  selectionEnd: number,
): NicknameTextEditResult => {
  const start = clampTextIndex(value, Math.min(selectionStart, selectionEnd));
  const end = clampTextIndex(value, Math.max(selectionStart, selectionEnd));

  if (start !== end) {
    return {
      value: `${value.slice(0, start)}${value.slice(end)}`,
      cursor: start,
    };
  }

  const charactersBeforeCursor = Array.from(value.slice(0, start));
  charactersBeforeCursor.pop();
  const before = charactersBeforeCursor.join('');

  return {
    value: `${before}${value.slice(end)}`,
    cursor: before.length,
  };
};

export const normalizeNicknameInput = (value: string): string =>
  limitNicknameCharacters(value.replaceAll(/\s+/g, ' ').trim());

export const composeSymbolNickname = (
  baseName: string,
  left: string,
  right: string,
  styleId: NicknameTextStyleId = 'original',
): string => {
  const normalizedName = normalizeNicknameInput(baseName);
  return `${left}${transformNicknameText(normalizedName, styleId)}${right}`;
};

export const getNicknameSymbolPlatformById = (
  id: string,
): NicknameSymbolPlatform | undefined =>
  nicknameSymbolPlatforms.find((platform) => platform.id === id);

export const getNicknameSymbolPlatformBySlug = (
  slug: string,
): NicknameSymbolPlatform | undefined =>
  nicknameSymbolPlatforms.find((platform) => platform.slug === slug);

export const getNicknameFrameById = (id: string): NicknameFrame | undefined =>
  nicknameFrameDefinitions.find((frame) => frame.id === id);

export const buildNicknameSymbolVariants = (
  baseName: string,
  platformId: string,
  styleId: NicknameTextStyleId,
  limit = 12,
): GeneratedNicknameVariant[] => {
  const platform = getNicknameSymbolPlatformById(platformId) ?? nicknameSymbolPlatforms[0];
  const orderedFrameIds = [
    ...(platform?.recommendedFrameIds ?? []),
    ...nicknameFrameDefinitions.map((frame) => frame.id),
  ];
  const uniqueFrameIds = Array.from(new Set(orderedFrameIds));

  return uniqueFrameIds
    .map((frameId) => getNicknameFrameById(frameId))
    .filter((frame): frame is NicknameFrame => Boolean(frame))
    .slice(0, limit)
    .map((frame) => ({
      id: `${platform?.id ?? 'generic'}-${styleId}-${frame.id}`,
      label: frame.labelByLocale.en,
      frameId: frame.id,
      value: composeSymbolNickname(baseName, frame.left, frame.right, styleId),
    }));
};

export const countNicknameCharacters = (value: string): number => Array.from(value).length;
