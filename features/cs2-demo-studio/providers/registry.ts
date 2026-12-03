import type { DemoExplorerProviderStatus } from './types';

/** Public controls stay in code. Providers requiring credentials remain off without them. */
export const getDemoExplorerProviderStatus = (faceitAvailable: boolean): DemoExplorerProviderStatus[] => [
  { id: 'faceit-data', available: faceitAvailable, canSearch: faceitAvailable, canDownload: false },
  { id: 'hltv', available: false, canSearch: false, canDownload: false },
  { id: 'public-datasets', available: false, canSearch: false, canDownload: false },
  { id: 'authorized-catalog', available: false, canSearch: false, canDownload: false },
];

/** Intentionally empty until a catalog entry has documented redistribution rights. */
export const AUTHORIZED_DEMO_CATALOG: readonly never[] = [];
