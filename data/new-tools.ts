/** Tools launched in the latest release, in display order. Drives the "New" row on the home page. */
export const newToolIds = [
  'video-to-gif',
  'fancy-text-generator',
  'sensitivity-converter',
  'cps-test',
  'video-trimmer',
  'slowed-reverb-generator',
  'reaction-time-test',
  'glitch-text-generator',
  'kaomoji-copy-paste',
  'discord-timestamp-generator',
] as const;

const newToolIdSet = new Set<string>(newToolIds);

export const isNewTool = (toolId: string): boolean => newToolIdSet.has(toolId);
