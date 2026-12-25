/**
 * Usual display-name length per game, in characters. Only games with a stable, widely documented
 * limit are listed; publishers can change it, so the UI calls it the "usual limit".
 */
const nameLimitByPlatform: Readonly<Record<string, number>> = {
  fortnite: 16,
  'rocket-league': 16,
  valorant: 16,
  'league-of-legends': 16,
  'apex-legends': 16,
  minecraft: 16,
  roblox: 20,
  'counter-strike-2': 32,
  'brawl-stars': 15,
  'pubg-mobile': 14,
  'free-fire': 12,
  'among-us': 10,
};

export const getNicknameNameLimit = (platformId: string): number | null =>
  nameLimitByPlatform[platformId] ?? null;
