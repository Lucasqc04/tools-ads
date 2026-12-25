import { mediaTools } from './media';
import { playTools } from './play';
import { textTools } from './text';
import type { GrowthToolSeed } from './types';

export type { GrowthToolId } from './types';

export const growthToolSeeds: GrowthToolSeed[] = [...textTools, ...playTools, ...mediaTools];
