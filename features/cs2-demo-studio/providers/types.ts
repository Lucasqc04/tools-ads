export type DemoExplorerSearchKind = 'player' | 'team' | 'tournament';

export type DemoExplorerSearchItem = {
  id: string;
  kind: DemoExplorerSearchKind;
  name: string;
  detail?: string;
  sourceUrl?: string;
};

export type DemoExplorerMatch = {
  id: string;
  provider: 'faceit';
  teams: string[];
  event?: string;
  score?: string;
  region?: string;
  mode?: string;
  playedAt?: number;
  bestOf?: number;
  sourceUrl: string;
  demoCount?: number;
};

export type DemoExplorerFavorite = DemoExplorerMatch & { savedAt: string };

export type DemoExplorerCollection = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  matches: DemoExplorerMatch[];
};

export type DemoExplorerProviderStatus = {
  id: 'faceit-data' | 'hltv' | 'public-datasets' | 'authorized-catalog';
  available: boolean;
  canSearch: boolean;
  canDownload: boolean;
};
