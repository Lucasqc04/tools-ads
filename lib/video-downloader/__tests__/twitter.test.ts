import { afterEach, describe, expect, it, vi } from 'vitest';
import { ExtractionError } from '../errors';
import { BACKUP_DELAY_MS, extractTweetId, fromFxTwitter, fromVxTwitter, parseTweetMedia, twitterExtractor } from '../providers/twitter';
import * as safeFetch from '../safe-fetch';

// Internal shape every lookup source is converted to.
const videoTweet = {
  text: 'Splashdown confirmed! https://t.co/abc123',
  user: { name: 'NASA', screen_name: 'NASA' },
  mediaDetails: [
    {
      type: 'video',
      media_url_https: 'https://pbs.twimg.com/amplify_video_thumb/1/img/a.jpg',
      video_info: {
        duration_millis: 32405,
        variants: [
          { content_type: 'application/x-mpegURL', url: 'https://video.twimg.com/amplify_video/1/pl/a.m3u8' },
          { content_type: 'video/mp4', bitrate: 256000, url: 'https://video.twimg.com/amplify_video/1/vid/avc1/480x270/a.mp4' },
          { content_type: 'video/mp4', bitrate: 2176000, url: 'https://video.twimg.com/amplify_video/1/vid/avc1/1280x720/b.mp4' },
          { content_type: 'video/mp4', bitrate: 832000, url: 'https://video.twimg.com/amplify_video/1/vid/avc1/640x360/c.mp4' },
        ],
      },
    },
  ],
};

describe('twitter provider', () => {
  it('extracts tweet ids from common URL shapes', () => {
    expect(extractTweetId(new URL('https://x.com/NASA/status/1902118174591521056'))).toBe('1902118174591521056');
    expect(extractTweetId(new URL('https://twitter.com/NASA/status/19/video/1'))).toBe('19');
    expect(extractTweetId(new URL('https://x.com/i/status/19'))).toBe('19');
    expect(extractTweetId(new URL('https://x.com/i/web/status/19'))).toBe('19');
    expect(extractTweetId(new URL('https://x.com/NASA'))).toBeNull();
    expect(extractTweetId(new URL('https://x.com/NASA/status/abc'))).toBeNull();
  });

  it('normalizes to a canonical status URL and rejects profiles', () => {
    expect(twitterExtractor.normalize(new URL('https://twitter.com/NASA/status/19?s=20')).toString()).toBe(
      'https://x.com/i/status/19',
    );
    expect(() => twitterExtractor.normalize(new URL('https://x.com/NASA'))).toThrow(ExtractionError);
  });

  it('lists mp4 qualities best-first and keeps HLS as a separate kind', () => {
    const result = parseTweetMedia(videoTweet);

    expect(result.formats.map((format) => [format.kind, format.quality])).toEqual([
      ['progressive', '720p'],
      ['progressive', '360p'],
      ['progressive', '270p'],
      ['hls', undefined],
    ]);
    expect(result.formats[0]).toMatchObject({ width: 1280, height: 720, bitrateKbps: 2176, container: 'mp4' });
    expect(result.title).toBe('Splashdown confirmed!');
    expect(result.author).toBe('NASA');
    expect(result.durationSeconds).toBeCloseTo(32.4, 1);
    expect(result.browserDownload).toBe('fetch');
  });

  it('does not claim audio information the source does not provide', () => {
    const result = parseTweetMedia(videoTweet);
    expect(result.formats.every((format) => format.hasAudio === null)).toBe(true);
  });

  it('flags animated GIFs as silent', () => {
    const gif = {
      ...videoTweet,
      mediaDetails: [{ ...videoTweet.mediaDetails[0], type: 'animated_gif' }],
    };
    const result = parseTweetMedia(gif);
    expect(result.notes).toContain('gif_without_audio');
    expect(result.formats[0].hasAudio).toBe(false);
  });

  it('keeps ordered video items from mixed-media posts and removes duplicate attachments', () => {
    const first = videoTweet.mediaDetails[0];
    const second = {
      ...videoTweet.mediaDetails[0],
      media_url_https: 'https://pbs.twimg.com/ext_tw_video_thumb/2/img/b.jpg',
      video_info: {
        duration_millis: 12_000,
        variants: [
          { content_type: 'video/mp4', bitrate: 700_000, url: 'https://video.twimg.com/ext_tw_video/2/vid/avc1/640x360/b.mp4' },
        ],
      },
    };
    const photo = {
      type: 'photo',
      media_url_https: 'https://pbs.twimg.com/media/photo.jpg',
      original_info: { width: 1200, height: 800 },
    };
    const result = parseTweetMedia({
      ...videoTweet,
      mediaDetails: [first, { ...first }, photo, second],
    });

    expect(result.mediaItems?.map((item) => item.mediaType)).toEqual(['video', 'image', 'video']);
    expect(result.mediaItems?.map((item) => item.id)).toEqual(['media-1', 'media-3', 'media-4']);
    expect(result.mediaItems?.filter((item) => item.mediaType === 'video').map((item) => item.durationSeconds)).toEqual([32.4, 12]);
    expect(result.mediaItems?.[2].formats[0].id).toBe('media-4-mp4-360');
    expect(result.notes).not.toContain('multiple_media_only_first');
  });

  it('maps tombstones to media_unavailable and photo-only posts to no_video_found', () => {
    expect(() => parseTweetMedia({ __typename: 'TweetTombstone' })).toThrowError(
      expect.objectContaining({ code: 'media_unavailable' }),
    );
    expect(() =>
      parseTweetMedia({ text: 'photo', mediaDetails: [{ type: 'photo' }] }),
    ).toThrowError(expect.objectContaining({ code: 'no_video_found' }));
    expect(() => parseTweetMedia({ text: 'text only' })).toThrowError(
      expect.objectContaining({ code: 'no_video_found' }),
    );
  });
});

// Trimmed copies of real answers for https://x.com/CaptainAmerica/status/719944021058060289
const VIDEO = 'https://video.twimg.com/ext_tw_video/717462543795523584/pu';
const THUMBNAIL = 'https://pbs.twimg.com/ext_tw_video_thumb/717462543795523584/pu/img/a.jpg';
const fxAnswer = {
  code: 200,
  tweet: {
    text: 'Are you sure you made the right choice?',
    author: { name: 'Captain America', screen_name: 'CaptainAmerica' },
    media: {
      all: [
        {
          type: 'video',
          url: `${VIDEO}/vid/1280x720/b.mp4`,
          thumbnail_url: THUMBNAIL,
          duration: 3.17,
          variants: [
            { url: `${VIDEO}/pl/a.m3u8`, bitrate: 0, content_type: 'application/x-mpegURL' },
            { url: `${VIDEO}/vid/320x180/a.mp4`, bitrate: 320000, content_type: 'video/mp4' },
            { url: `${VIDEO}/vid/1280x720/b.mp4`, bitrate: 2176000, content_type: 'video/mp4' },
          ],
        },
        { type: 'photo', url: 'https://pbs.twimg.com/media/a.jpg', width: 1200, height: 800 },
      ],
    },
  },
};
const vxAnswer = {
  tweetID: '719944021058060289',
  text: 'Are you sure you made the right choice?',
  user_name: 'Captain America',
  user_screen_name: 'CaptainAmerica',
  media_extended: [
    { type: 'video', url: `${VIDEO}/vid/1280x720/b.mp4`, thumbnail_url: THUMBNAIL, duration_millis: 3170, size: { width: 1280, height: 720 } },
  ],
};

describe('public lookup sources', () => {
  afterEach(() => vi.restoreAllMocks());

  const answerWith = (answers: Record<string, unknown>) =>
    vi.spyOn(safeFetch, 'safeFetchText').mockImplementation(async (url) => {
      const answer = answers[url.hostname];
      if (answer instanceof Error) throw answer;
      return { status: 200, url, headers: {}, body: JSON.stringify(answer) };
    });
  const extract = () =>
    twitterExtractor.extract(new URL('https://x.com/i/status/719944021058060289'), new AbortController().signal);

  it('reads every quality, the duration and the photos from FxTwitter', () => {
    const result = parseTweetMedia(fromFxTwitter(fxAnswer));

    expect(result.author).toBe('Captain America');
    expect(result.durationSeconds).toBe(3.2);
    expect(result.formats.filter((format) => format.kind === 'progressive').map((format) => format.quality)).toEqual(['720p', '180p']);
    expect(result.mediaItems?.map((item) => item.mediaType)).toEqual(['video', 'image']);
  });

  it('reads the best quality from vxTwitter', () => {
    expect(parseTweetMedia(fromVxTwitter(vxAnswer)).formats.map((format) => format.quality)).toEqual(['720p']);
  });

  it('uses the second source only when the first one fails', async () => {
    const spy = answerWith({ 'api.fxtwitter.com': new ExtractionError('upstream_error'), 'api.vxtwitter.com': vxAnswer });
    expect((await extract()).formats[0].quality).toBe('720p');
    expect(spy).toHaveBeenCalledTimes(2);

    spy.mockClear();
    answerWith({ 'api.fxtwitter.com': fxAnswer });
    expect((await extract()).formats[0].quality).toBe('720p');
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('starts the second source when the first is slow, and keeps whichever answers first', async () => {
    vi.useFakeTimers();
    try {
      const spy = vi.spyOn(safeFetch, 'safeFetchText').mockImplementation((url) =>
        url.hostname === 'api.fxtwitter.com'
          ? new Promise(() => undefined)
          : Promise.resolve({ status: 200, url, headers: {}, body: JSON.stringify(vxAnswer) }),
      );
      const pending = extract();
      await vi.advanceTimersByTimeAsync(BACKUP_DELAY_MS - 1);
      expect(spy).toHaveBeenCalledTimes(1);
      await vi.advanceTimersByTimeAsync(1);
      expect((await pending).formats[0].quality).toBe('720p');
      expect(spy).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it('reports a removed post and does not ask twice about a post without video', async () => {
    answerWith({ 'api.fxtwitter.com': new ExtractionError('media_unavailable'), 'api.vxtwitter.com': new ExtractionError('upstream_error') });
    await expect(extract()).rejects.toMatchObject({ code: 'media_unavailable' });

    const spy = answerWith({ 'api.fxtwitter.com': { code: 200, tweet: { text: 'text only' } } });
    spy.mockClear();
    await expect(extract()).rejects.toMatchObject({ code: 'no_video_found' });
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
