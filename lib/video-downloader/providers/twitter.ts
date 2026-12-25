import { ExtractionError } from '../errors';
import { platformHostMatchers } from '../platforms';
import { safeFetchText } from '../safe-fetch';
import type { ExtractedMediaItem, ProviderExtraction, VideoExtractor, VideoFormat } from '../types';

const MAX_JSON_BYTES = 512 * 1024;
const LOOKUP_USER_AGENT = 'ToolsLucasqc/1.0 (+https://tools.lucasqc.com)';

const STATUS_PATH = /^\/(?:(?:[A-Za-z0-9_]{1,15})|i(?:\/web)?)\/status(?:es)?\/(\d{1,20})(?:\/|$)/;

type TweetVariant = {
  content_type?: string;
  bitrate?: number;
  url?: string;
};

type TweetMedia = {
  type?: 'photo' | 'video' | 'animated_gif' | string;
  media_url_https?: string;
  original_info?: { width?: number; height?: number };
  video_info?: {
    duration_millis?: number;
    variants?: TweetVariant[];
  };
};

type TweetPayload = {
  __typename?: string;
  text?: string;
  user?: { name?: string; screen_name?: string };
  mediaDetails?: TweetMedia[];
};

export const extractTweetId = (url: URL): string | null => {
  const match = url.pathname.match(STATUS_PATH);
  return match ? match[1] : null;
};

const cleanTweetText = (text: string | undefined): string => {
  const withoutTrailingLinks = (text ?? '').replace(/(?:\s*https?:\/\/t\.co\/\w+)+\s*$/i, '');
  const collapsed = withoutTrailingLinks.replace(/\s+/g, ' ').trim();
  return collapsed.length > 140 ? `${collapsed.slice(0, 137)}...` : collapsed;
};

const toVideoFormats = (variants: TweetVariant[], isGif: boolean, mediaId: string): VideoFormat[] => {
  const formats: VideoFormat[] = [];
  const seenUrls = new Set<string>();

  variants.forEach((variant) => {
    if (!variant.url) {
      return;
    }

    if (seenUrls.has(variant.url)) return;
    seenUrls.add(variant.url);

    if (variant.content_type === 'video/mp4') {
      const size = variant.url.match(/\/(\d{2,5})x(\d{2,5})\//);
      const width = size ? Number(size[1]) : undefined;
      const height = size ? Number(size[2]) : undefined;
      const quality = height ? `${Math.min(width ?? height, height)}p` : undefined;

      formats.push({
        id: `${mediaId}-mp4-${height ?? variant.bitrate ?? formats.length}`,
        kind: 'progressive',
        quality,
        container: 'mp4',
        mimeType: 'video/mp4',
        width,
        height,
        bitrateKbps: variant.bitrate ? Math.round(variant.bitrate / 1000) : undefined,
        hasVideo: true,
        hasAudio: isGif ? false : null,
        url: variant.url,
      });
      return;
    }

    if (variant.content_type === 'application/x-mpegURL') {
      formats.push({
        id: `${mediaId}-hls`,
        kind: 'hls',
        container: 'm3u8',
        mimeType: 'application/x-mpegURL',
        hasVideo: true,
        hasAudio: null,
        url: variant.url,
      });
    }
  });

  return formats.sort((a, b) => (b.height ?? 0) - (a.height ?? 0));
};

const mediaKey = (media: TweetMedia): string | null => {
  const candidate = media.media_url_https ?? media.video_info?.variants?.find((variant) => variant.content_type === 'video/mp4')?.url;
  if (!candidate) return null;
  try {
    const url = new URL(candidate);
    return `${url.hostname}${url.pathname}`;
  } catch {
    return candidate;
  }
};

const toMediaItem = (media: TweetMedia, index: number): ExtractedMediaItem | null => {
  const id = `media-${index + 1}`;
  if (media.type === 'photo') {
    if (!media.media_url_https) return null;
    const width = media.original_info?.width;
    const height = media.original_info?.height;
    return {
      id,
      mediaType: 'image',
      thumbnail: media.media_url_https,
      formats: [
        {
          id: `${id}-image`,
          kind: 'progressive',
          quality: width && height ? `${width}×${height}` : undefined,
          container: 'jpg',
          mimeType: 'image/jpeg',
          width,
          height,
          hasVideo: false,
          hasAudio: false,
          url: media.media_url_https,
        },
      ],
    };
  }

  if ((media.type !== 'video' && media.type !== 'animated_gif') || !media.video_info?.variants?.length) return null;

  const isGif = media.type === 'animated_gif';
  const durationMillis = media.video_info.duration_millis;
  return {
    id,
    mediaType: 'video',
    thumbnail: media.media_url_https,
    durationSeconds: durationMillis ? Math.round(durationMillis / 100) / 10 : undefined,
    formats: toVideoFormats(media.video_info.variants, isGif, id),
  };
};

export const parseTweetMedia = (tweet: TweetPayload): ProviderExtraction => {
  if (tweet.__typename === 'TweetTombstone') {
    throw new ExtractionError('media_unavailable');
  }

  const seenMedia = new Set<string>();
  const mediaItems = (tweet.mediaDetails ?? []).flatMap((media, index) => {
    const key = mediaKey(media);
    if (key && seenMedia.has(key)) return [];
    if (key) seenMedia.add(key);
    const item = toMediaItem(media, index);
    return item ? [item] : [];
  });
  const videos = mediaItems.filter((item) => item.mediaType === 'video' && item.formats.length > 0);

  if (!videos.length) {
    throw new ExtractionError('no_video_found');
  }

  const primary = videos[0];
  const formats = primary.formats;

  if (!formats.length) {
    throw new ExtractionError('no_video_found');
  }

  const screenName = tweet.user?.screen_name;

  return {
    mediaType: 'video',
    sourceUrl: '',
    title: cleanTweetText(tweet.text) || (screenName ? `@${screenName}` : 'X video'),
    author: tweet.user?.name || (screenName ? `@${screenName}` : undefined),
    thumbnail: primary.thumbnail,
    durationSeconds: primary.durationSeconds,
    formats,
    mediaItems: mediaItems.length > 1 ? mediaItems : undefined,
    browserDownload: 'fetch',
    notes: [
      ...(videos.some((item) => {
        const sourceIndex = Number(item.id.replace('media-', '')) - 1;
        return tweet.mediaDetails?.[sourceIndex]?.type === 'animated_gif';
      }) ? (['gif_without_audio'] as const) : []),
    ],
  };
};

type FxMedia = {
  type?: 'photo' | 'video' | 'gif' | string;
  url?: string;
  thumbnail_url?: string;
  duration?: number;
  width?: number;
  height?: number;
  variants?: TweetVariant[];
};

type FxResponse = {
  code?: number;
  tweet?: {
    text?: string;
    author?: { name?: string; screen_name?: string };
    media?: { all?: FxMedia[] };
  };
};

/** Shape documented by FxTwitter: https://github.com/FxEmbed/FxEmbed */
export const fromFxTwitter = (data: FxResponse): TweetPayload => {
  if (!data.tweet) throw new ExtractionError('media_unavailable');

  const { text, author, media } = data.tweet;
  return {
    text,
    user: { name: author?.name, screen_name: author?.screen_name },
    mediaDetails: (media?.all ?? []).map((item): TweetMedia => {
      if (item.type === 'photo') {
        return {
          type: 'photo',
          media_url_https: item.url,
          original_info: { width: item.width, height: item.height },
        };
      }
      return {
        type: item.type === 'gif' ? 'animated_gif' : item.type,
        media_url_https: item.thumbnail_url,
        video_info: {
          duration_millis: item.duration ? Math.round(item.duration * 1000) : undefined,
          variants: item.variants?.length ? item.variants : [{ content_type: 'video/mp4', url: item.url }],
        },
      };
    }),
  };
};

type VxMedia = {
  type?: 'image' | 'video' | 'gif' | string;
  url?: string;
  thumbnail_url?: string;
  duration_millis?: number;
  size?: { width?: number; height?: number };
};

type VxResponse = {
  tweetID?: string;
  text?: string;
  user_name?: string;
  user_screen_name?: string;
  media_extended?: VxMedia[];
};

/** Shape documented by vxTwitter: https://github.com/dylanpdx/BetterTwitFix. It lists only the best MP4. */
export const fromVxTwitter = (data: VxResponse): TweetPayload => {
  if (!data.tweetID) throw new ExtractionError('media_unavailable');

  return {
    text: data.text,
    user: { name: data.user_name, screen_name: data.user_screen_name },
    mediaDetails: (data.media_extended ?? []).map((item): TweetMedia =>
      item.type === 'image'
        ? { type: 'photo', media_url_https: item.url, original_info: item.size }
        : {
            type: item.type === 'gif' ? 'animated_gif' : item.type,
            media_url_https: item.thumbnail_url,
            video_info: {
              duration_millis: item.duration_millis,
              variants: [{ content_type: 'video/mp4', url: item.url }],
            },
          },
    ),
  };
};

type LookupSource = { host: string; path: (tweetId: string) => string; toTweet: (data: never) => TweetPayload };

/**
 * X stopped answering `cdn.syndication.twimg.com` for anything but its own widget (verified 2026-12-25),
 * so public posts are looked up through open APIs that exist for this. The second covers an outage of the first.
 */
const LOOKUP_SOURCES: readonly LookupSource[] = [
  { host: 'api.fxtwitter.com', path: (tweetId) => `/status/${tweetId}`, toTweet: fromFxTwitter },
  { host: 'api.vxtwitter.com', path: (tweetId) => `/Twitter/status/${tweetId}`, toTweet: fromVxTwitter },
];

/** A post nobody asked for recently takes the first source about 3 s; past this, the second one starts too. */
export const BACKUP_DELAY_MS = 3500;

const lookUpTweet = async (
  source: LookupSource,
  tweetId: string,
  signal: AbortSignal,
): Promise<ProviderExtraction> => {
  const response = await safeFetchText(new URL(source.path(tweetId), `https://${source.host}`), {
    signal,
    isAllowedHost: (hostname) => hostname === source.host,
    maxBytes: MAX_JSON_BYTES,
    maxRedirects: 0,
    accept: 'application/json',
    userAgent: LOOKUP_USER_AGENT,
  });

  let data: unknown;
  try {
    data = JSON.parse(response.body);
  } catch {
    throw new ExtractionError('upstream_error');
  }
  return parseTweetMedia(source.toTweet(data as never));
};

const toExtractionError = (error: unknown): ExtractionError =>
  error instanceof ExtractionError ? error : new ExtractionError('upstream_error');

/** Asks the first source; the second joins when the first fails or is slow. The first useful answer wins. */
const lookUpWithBackup = (tweetId: string, signal: AbortSignal): Promise<ProviderExtraction> => {
  const [primary, backup] = LOOKUP_SOURCES;
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal.addEventListener('abort', abort, { once: true });

  return new Promise<ProviderExtraction>((resolve, reject) => {
    let backupStarted = false;
    let primaryError: ExtractionError | undefined;
    let backupError: ExtractionError | undefined;

    const fail = () => {
      if (primaryError?.code === 'no_video_found' || backupError?.code === 'no_video_found') {
        // The post was read and has no video: the other source would say the same.
        reject(new ExtractionError('no_video_found'));
      } else if (primaryError && backupError) {
        reject(primaryError);
      }
    };
    const startBackup = () => {
      if (backupStarted) return;
      backupStarted = true;
      lookUpTweet(backup, tweetId, controller.signal).then(resolve, (error: unknown) => {
        backupError = toExtractionError(error);
        fail();
      });
    };

    const timer = setTimeout(startBackup, BACKUP_DELAY_MS);
    lookUpTweet(primary, tweetId, controller.signal).then(
      (result) => {
        clearTimeout(timer);
        resolve(result);
      },
      (error: unknown) => {
        clearTimeout(timer);
        primaryError = toExtractionError(error);
        if (primaryError.code !== 'no_video_found') startBackup();
        fail();
      },
    );
  }).finally(() => {
    signal.removeEventListener('abort', abort);
    controller.abort();
  });
};

export const twitterExtractor: VideoExtractor = {
  id: 'twitter',
  name: 'X (Twitter)',
  browserDownload: 'fetch',

  matchesHost: platformHostMatchers.twitter,

  isAllowedMediaHost: (hostname) =>
    hostname === 'video.twimg.com' || hostname === 'pbs.twimg.com',

  normalize: (url) => {
    const tweetId = extractTweetId(url);
    if (!tweetId) {
      throw new ExtractionError('invalid_url');
    }
    return new URL(`https://x.com/i/status/${tweetId}`);
  },

  async extract(normalized, signal) {
    const tweetId = extractTweetId(normalized);
    if (!tweetId) {
      throw new ExtractionError('invalid_url');
    }

    return { ...(await lookUpWithBackup(tweetId, signal)), sourceUrl: normalized.toString() };
  },
};
