import { ExtractionError } from '../errors';
import { DIRECT_VIDEO_EXTENSIONS } from '../platforms';
import type { VideoContainer, VideoExtractor } from '../types';

const mimeByContainer: Record<Exclude<VideoContainer, 'm3u8' | 'jpg' | 'jpeg' | 'png' | 'webp'>, string> = {
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  m4v: 'video/mp4',
  mkv: 'video/x-matroska',
  avi: 'video/x-msvideo',
  ogv: 'video/ogg',
  '3gp': 'video/3gpp',
};

export const directVideoContainer = (url: URL): keyof typeof mimeByContainer | null => {
  const extension = url.pathname.match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase();
  return extension && DIRECT_VIDEO_EXTENSIONS.has(extension) ? (extension as keyof typeof mimeByContainer) : null;
};

const getFileName = (url: URL): string => {
  const segments = url.pathname.split('/').filter(Boolean);
  const segment = segments[segments.length - 1] ?? 'video';
  try {
    return decodeURIComponent(segment).replace(/\.[^.]+$/, '').replace(/[\u0000-\u001f]/g, '').slice(0, 180) || 'video';
  } catch {
    return 'video';
  }
};

export const directLinkExtractor: VideoExtractor = {
  id: 'direct',
  name: 'Link direto de vídeo',
  matchesHost: () => false,
  matchesUrl: (url) => directVideoContainer(url) !== null,
  isAllowedMediaHost: () => true,
  browserDownload: 'fetch',

  normalize(url) {
    if (!directVideoContainer(url)) throw new ExtractionError('unsupported_platform');
    return url;
  },

  async extract(normalized) {
    const container = directVideoContainer(normalized);
    if (!container) throw new ExtractionError('unsupported_platform');

    return {
      mediaType: 'video',
      sourceUrl: normalized.toString(),
      title: getFileName(normalized),
      formats: [
        {
          id: `original-${container}`,
          kind: 'progressive',
          container,
          mimeType: mimeByContainer[container],
          hasVideo: true,
          hasAudio: null,
          url: normalized.toString(),
        },
      ],
      browserDownload: 'fetch',
      notes: [],
    };
  },
};
