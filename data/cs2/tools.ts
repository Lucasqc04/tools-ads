import { localizePath, type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';

export type Cs2ToolId =
  | 'cs2-practice-commands'
  | 'cs2-practice-config'
  | 'cs2-grenade-practice-commands'
  | 'cs2-smoke-practice-commands'
  | 'cs2-bot-commands'
  | 'cs2-radar-settings'
  | 'cs2-hud-commands'
  | 'cs2-hud-color'
  | 'cs2-viewmodel-generator'
  | 'cs2-fps-commands'
  | 'cs2-autoexec-generator'
  | 'cs2-competitive-config'
  | 'cs2-tournament-safe-config'
  | 'cs2-fun-commands'
  | 'cs2-demo-studio';

export type Cs2ToolConfig = {
  id: Cs2ToolId;
  slugByLocale: Localized< string>;
  softwareCategory:
    | 'UtilitiesApplication'
    | 'DeveloperApplication'
    | 'SportsApplication'
    | 'SecurityApplication';
};

  export type Cs2ToolNavItem = {
    id: Cs2ToolId;
    labelByLocale: Localized< string>;
  };

export const cs2ToolConfigs: Cs2ToolConfig[] = [
  {
    id: 'cs2-practice-commands',
    slugByLocale: {
      'pt-br': 'comandos-de-treino-cs2',
      en: 'cs2-practice-commands',
      es: 'comandos-de-practica-cs2',
      zh: 'cs2-practice-commands',
    },
    softwareCategory: 'UtilitiesApplication',
  },
  {
    id: 'cs2-practice-config',
    slugByLocale: {
      'pt-br': 'config-de-treino-cs2',
      en: 'cs2-practice-config',
      es: 'config-de-practica-cs2',
      zh: 'cs2-practice-config',
    },
    softwareCategory: 'UtilitiesApplication',
  },
  {
    id: 'cs2-grenade-practice-commands',
    slugByLocale: {
      'pt-br': 'comandos-granadas-cs2',
      en: 'cs2-grenade-practice-commands',
      es: 'comandos-granadas-cs2',
      zh: 'cs2-grenade-practice-commands',
    },
    softwareCategory: 'UtilitiesApplication',
  },
  {
    id: 'cs2-smoke-practice-commands',
    slugByLocale: {
      'pt-br': 'comandos-smoke-cs2',
      en: 'cs2-smoke-practice-commands',
      es: 'comandos-smoke-cs2',
      zh: 'cs2-smoke-practice-commands',
    },
    softwareCategory: 'UtilitiesApplication',
  },
  {
    id: 'cs2-bot-commands',
    slugByLocale: {
      'pt-br': 'comandos-bot-cs2',
      en: 'cs2-bot-commands',
      es: 'comandos-bots-cs2',
      zh: 'cs2-bot-commands',
    },
    softwareCategory: 'UtilitiesApplication',
  },
  {
    id: 'cs2-radar-settings',
    slugByLocale: {
      'pt-br': 'configuracao-radar-cs2',
      en: 'cs2-radar-settings',
      es: 'configuracion-radar-cs2',
      zh: 'cs2-radar-settings',
    },
    softwareCategory: 'UtilitiesApplication',
  },
  {
    id: 'cs2-hud-commands',
    slugByLocale: {
      'pt-br': 'comandos-hud-cs2',
      en: 'cs2-hud-commands',
      es: 'comandos-hud-cs2',
      zh: 'cs2-hud-commands',
    },
    softwareCategory: 'UtilitiesApplication',
  },
  {
    id: 'cs2-hud-color',
    slugByLocale: {
      'pt-br': 'mudar-cor-hud-cs2',
      en: 'cs2-hud-color',
      es: 'color-hud-cs2',
      zh: 'cs2-hud-color',
    },
    softwareCategory: 'UtilitiesApplication',
  },
  {
    id: 'cs2-viewmodel-generator',
    slugByLocale: {
      'pt-br': 'gerador-viewmodel-cs2',
      en: 'cs2-viewmodel-generator',
      es: 'generador-viewmodel-cs2',
      zh: 'cs2-viewmodel-generator',
    },
    softwareCategory: 'UtilitiesApplication',
  },
  {
    id: 'cs2-fps-commands',
    slugByLocale: {
      'pt-br': 'comandos-fps-cs2',
      en: 'cs2-fps-commands',
      es: 'comandos-fps-cs2',
      zh: 'cs2-fps-commands',
    },
    softwareCategory: 'UtilitiesApplication',
  },
  {
    id: 'cs2-autoexec-generator',
    slugByLocale: {
      'pt-br': 'gerador-autoexec-cs2',
      en: 'cs2-autoexec-generator',
      es: 'generador-autoexec-cs2',
      zh: 'cs2-autoexec-generator',
    },
    softwareCategory: 'UtilitiesApplication',
  },
  {
    id: 'cs2-competitive-config',
    slugByLocale: {
      'pt-br': 'config-competitiva-cs2',
      en: 'cs2-competitive-config',
      es: 'config-competitiva-cs2',
      zh: 'cs2-competitive-config',
    },
    softwareCategory: 'UtilitiesApplication',
  },
  {
    id: 'cs2-tournament-safe-config',
    slugByLocale: {
      'pt-br': 'config-campeonato-cs2',
      en: 'cs2-tournament-safe-config',
      es: 'config-torneo-cs2',
      zh: 'cs2-tournament-safe-config',
    },
    softwareCategory: 'UtilitiesApplication',
  },
  {
    id: 'cs2-fun-commands',
    slugByLocale: {
      'pt-br': 'comandos-divertidos-cs2',
      en: 'cs2-fun-commands',
      es: 'comandos-divertidos-cs2',
      zh: 'cs2-fun-commands',
    },
    softwareCategory: 'UtilitiesApplication',
  },
  {
    id: 'cs2-demo-studio',
    slugByLocale: {
      'pt-br': 'analisador-de-demo-cs2',
      en: 'cs2-demo-viewer',
      es: 'visor-de-demos-cs2',
      zh: 'cs2-demo-viewer',
    },
    softwareCategory: 'SportsApplication',
  },
];

export const cs2ToolNavigationItems: Cs2ToolNavItem[] = [
  {
    id: 'cs2-practice-commands',
    labelByLocale: {
      'pt-br': 'Treino',
      en: 'Practice',
      es: 'Practica',
      zh: '训练',
    },
  },
  {
    id: 'cs2-practice-config',
    labelByLocale: {
      'pt-br': 'Practice.cfg',
      en: 'Practice.cfg',
      es: 'Practice.cfg',
      zh: 'Practice.cfg',
    },
  },
  {
    id: 'cs2-grenade-practice-commands',
    labelByLocale: {
      'pt-br': 'Granadas',
      en: 'Grenades',
      es: 'Granadas',
      zh: '投掷物',
    },
  },
  {
    id: 'cs2-smoke-practice-commands',
    labelByLocale: {
      'pt-br': 'Smokes',
      en: 'Smokes',
      es: 'Smokes',
      zh: 'Smokes',
    },
  },
  {
    id: 'cs2-bot-commands',
    labelByLocale: {
      'pt-br': 'Bots',
      en: 'Bots',
      es: 'Bots',
      zh: 'Bots',
    },
  },
  {
    id: 'cs2-radar-settings',
    labelByLocale: {
      'pt-br': 'Radar',
      en: 'Radar',
      es: 'Radar',
      zh: 'Radar',
    },
  },
  {
    id: 'cs2-hud-commands',
    labelByLocale: {
      'pt-br': 'HUD',
      en: 'HUD',
      es: 'HUD',
      zh: 'HUD',
    },
  },
  {
    id: 'cs2-hud-color',
    labelByLocale: {
      'pt-br': 'Cor HUD',
      en: 'HUD color',
      es: 'Color HUD',
      zh: 'HUD 颜色',
    },
  },
  {
    id: 'cs2-viewmodel-generator',
    labelByLocale: {
      'pt-br': 'Viewmodel',
      en: 'Viewmodel',
      es: 'Viewmodel',
      zh: 'Viewmodel',
    },
  },
  {
    id: 'cs2-fps-commands',
    labelByLocale: {
      'pt-br': 'FPS',
      en: 'FPS',
      es: 'FPS',
      zh: 'FPS',
    },
  },
  {
    id: 'cs2-autoexec-generator',
    labelByLocale: {
      'pt-br': 'Autoexec',
      en: 'Autoexec',
      es: 'Autoexec',
      zh: 'Autoexec',
    },
  },
  {
    id: 'cs2-competitive-config',
    labelByLocale: {
      'pt-br': 'Competitivo',
      en: 'Competitive',
      es: 'Competitivo',
      zh: '竞技',
    },
  },
  {
    id: 'cs2-tournament-safe-config',
    labelByLocale: {
      'pt-br': 'Campeonato',
      en: 'Tournament',
      es: 'Torneo',
      zh: '赛事',
    },
  },
  {
    id: 'cs2-fun-commands',
    labelByLocale: {
      'pt-br': 'Fun',
      en: 'Fun',
      es: 'Fun',
      zh: 'Fun',
    },
  },
  {
    id: 'cs2-demo-studio',
    labelByLocale: {
      'pt-br': 'Demo Studio',
      en: 'Demo Studio',
      es: 'Demo Studio',
      zh: 'Demo Studio',
    },
  },
];

const cs2ToolById = new Map(cs2ToolConfigs.map((item) => [item.id, item]));

const cs2ToolByAnySlug = new Map<string, Cs2ToolId>(
  cs2ToolConfigs.flatMap((item) =>
    Object.values(item.slugByLocale).map((slug) => [slug, item.id] as const),
  ),
);

export const cs2ToolIds = cs2ToolConfigs.map((item) => item.id);

export const isCs2ToolId = (value: string): value is Cs2ToolId =>
  cs2ToolById.has(value as Cs2ToolId);

export const getCs2ToolConfigById = (id: Cs2ToolId): Cs2ToolConfig => {
  const value = cs2ToolById.get(id);

  if (!value) {
    throw new Error(`Missing CS2 tool config for id: ${id}`);
  }

  return value;
};

export const getCs2ToolIdBySlug = (slug: string): Cs2ToolId | undefined =>
  cs2ToolByAnySlug.get(slug);

export const getCs2ToolSlugForLocale = (id: Cs2ToolId, locale: AppLocale): string =>
  pickLocale(getCs2ToolConfigById(id).slugByLocale, locale);

export const getCs2ToolBasePathForLocale = (id: Cs2ToolId, locale: AppLocale): string =>
  `/tools/${getCs2ToolSlugForLocale(id, locale)}`;

export const getCs2ToolPathForLocale = (id: Cs2ToolId, locale: AppLocale): string =>
  localizePath(locale, getCs2ToolBasePathForLocale(id, locale));

export const getCs2ToolLocalePathMap = (id: Cs2ToolId): Localized< string> => ({
  'pt-br': getCs2ToolPathForLocale(id, 'pt-br'),
  en: getCs2ToolPathForLocale(id, 'en'),
  es: getCs2ToolPathForLocale(id, 'es'),
  zh: getCs2ToolPathForLocale(id, 'zh'),
  fr: getCs2ToolPathForLocale(id, 'fr'),
});

export const getCs2ToolCanonicalBasePathByLocale = (
  id: Cs2ToolId,
): Localized< string> => ({
  'pt-br': getCs2ToolBasePathForLocale(id, 'pt-br'),
  en: getCs2ToolBasePathForLocale(id, 'en'),
  es: getCs2ToolBasePathForLocale(id, 'es'),
  zh: getCs2ToolBasePathForLocale(id, 'zh'),
  fr: getCs2ToolBasePathForLocale(id, 'fr'),
});
