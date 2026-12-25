import { describe, expect, it, vi } from 'vitest';
import { requestOnceWithFetch } from '../safe-fetch';

const options = (overrides = {}) => ({
  signal: new AbortController().signal,
  isAllowedHost: () => true,
  maxBytes: 64,
  ...overrides,
});
const url = new URL('https://cdn.syndication.twimg.com/tweet-result?id=1');

describe('requestOnceWithFetch', () => {
  it('returns the body and never lets fetch follow redirects by itself', async () => {
    const fetchImpl = vi.fn(async () => new Response('{"ok":true}', { status: 200 }));
    const result = await requestOnceWithFetch(url, options(), fetchImpl as unknown as typeof fetch);
    expect(result.body).toBe('{"ok":true}');
    expect(fetchImpl.mock.calls[0]).toEqual([url.toString(), expect.objectContaining({ redirect: 'manual' })]);
  });

  it('hands redirects back so the caller can re-check the host', async () => {
    const fetchImpl = async () => new Response(null, { status: 302, headers: { location: 'https://evil.example/' } });
    const result = await requestOnceWithFetch(url, options(), fetchImpl as unknown as typeof fetch);
    expect(result).toMatchObject({ status: 302, body: '' });
    expect(result.headers.location).toBe('https://evil.example/');
  });

  it('rejects oversized bodies and maps upstream statuses', async () => {
    const big = async () => new Response('x'.repeat(500));
    await expect(requestOnceWithFetch(url, options(), big as unknown as typeof fetch)).rejects.toMatchObject({ code: 'upstream_error' });
    const gone = async () => new Response('', { status: 404 });
    await expect(requestOnceWithFetch(url, options(), gone as unknown as typeof fetch)).rejects.toMatchObject({ code: 'media_unavailable' });
  });

  it('reports an aborted request as a timeout', async () => {
    const controller = new AbortController();
    const failing = async () => {
      controller.abort();
      throw new Error('aborted');
    };
    await expect(
      requestOnceWithFetch(url, options({ signal: controller.signal }), failing as unknown as typeof fetch),
    ).rejects.toMatchObject({ code: 'timeout' });
  });
});
