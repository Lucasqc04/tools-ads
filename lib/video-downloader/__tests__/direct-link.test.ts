import { describe, expect, it } from 'vitest';
import { extractVideo } from '../extract';
import { guessPlatformFromText } from '../platforms';
import { getVideoDownloaderStaticParams } from '@/data/video-downloader-pages';

describe('direct video links', () => {
  it('recognizes and preserves supported public file URLs', async () => {
    const result = await extractVideo('https://media.example.com/caf%C3%A9%20clip.webm?download=1');

    expect(result).toMatchObject({
      success: true,
      platform: 'direct',
      mediaType: 'video',
      title: 'café clip',
      browserDownload: 'fetch',
      formats: [{
        id: 'original-webm',
        kind: 'progressive',
        container: 'webm',
        mimeType: 'video/webm',
        url: 'https://media.example.com/caf%C3%A9%20clip.webm?download=1',
      }],
    });
  });

  it('recognizes all supported video extensions but not ordinary pages', async () => {
    for (const extension of ['mp4', 'webm', 'mov', 'm4v', 'mkv', 'avi', 'ogv', '3gp']) {
      const result = await extractVideo(`https://files.example.com/clip.${extension}`);
      expect(result.platform).toBe('direct');
      expect(result.formats[0].container).toBe(extension);
    }

    await expect(extractVideo('https://files.example.com/watch/clip')).rejects.toMatchObject({
      code: 'unsupported_platform',
    });
  });

  it('shows direct links as supported while typing and has a static child page', () => {
    expect(guessPlatformFromText('https://files.example.com/clip.mp4')).toBe('direct');
    expect(guessPlatformFromText('https://files.example.com/watch/clip')).toBeNull();
    expect(getVideoDownloaderStaticParams()).toContainEqual({ platformSlug: 'direct' });
  });
});
