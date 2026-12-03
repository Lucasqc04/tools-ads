import { describe, expect, it } from 'vitest';
import { AUTHORIZED_DEMO_CATALOG, getDemoExplorerProviderStatus } from '../registry';

describe('Demo Explorer provider registry', () => {
  it('keeps integrations unavailable until their permission or credentials exist', () => {
    const providers = getDemoExplorerProviderStatus(false);
    expect(providers.every((provider) => !provider.available && !provider.canSearch && !provider.canDownload)).toBe(true);
  });

  it('enables FACEIT metadata only when the server says it is configured', () => {
    const providers = getDemoExplorerProviderStatus(true);
    expect(providers.find((provider) => provider.id === 'faceit-data')).toEqual({
      id: 'faceit-data', available: true, canSearch: true, canDownload: false,
    });
    expect(providers.find((provider) => provider.id === 'hltv')?.available).toBe(false);
    expect(providers.find((provider) => provider.id === 'public-datasets')?.available).toBe(false);
  });

  it('does not fill the authorized catalog with sample matches', () => {
    expect(AUTHORIZED_DEMO_CATALOG).toEqual([]);
  });
});
