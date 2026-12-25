import { runFfmpegJob } from '@/lib/ffmpeg-loader';

export type VideoRange = { start: number; end: number };
export type GifOptions = VideoRange & { width: number; fps: number; speed: number };

export const MAX_QUICK_VIDEO_BYTES = 1024 * 1024 * 1024;
export const MAX_GIF_SECONDS = 20;

const seconds = (value: number): string => value.toFixed(3);

export const buildGifArgs = (input: string, { start, end, width, fps, speed }: GifOptions): string[] => [
  '-ss', seconds(start),
  '-t', seconds(end - start),
  '-i', input,
  '-an',
  '-vf',
  [
    ...(speed === 1 ? [] : [`setpts=PTS/${speed}`]),
    `fps=${fps}`,
    // Never enlarge, and keep the size even so every viewer accepts it.
    `scale='min(${width},iw)':-2:flags=lanczos`,
    'split[a][b];[a]palettegen=max_colors=160:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4',
  ].join(','),
  '-loop', '0',
  'output.gif',
];

export const buildTrimArgs = (input: string, { start, end }: VideoRange, exact: boolean): string[] => [
  '-ss', seconds(start),
  '-t', seconds(end - start),
  '-i', input,
  ...(exact
    ? ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k']
    : // The MP4 edit list keeps the chosen start even when the copy begins at an earlier keyframe.
      ['-c', 'copy']),
  '-movflags', '+faststart',
  'output.mp4',
];

export const createGif = (file: File, options: GifOptions, onProgress?: (ratio: number) => void): Promise<Blob> =>
  runFfmpegJob({ file, args: (input) => buildGifArgs(input, options), outputName: 'output.gif', mimeType: 'image/gif', onProgress });

export const trimVideo = (file: File, range: VideoRange, exact: boolean, onProgress?: (ratio: number) => void): Promise<Blob> =>
  runFfmpegJob({ file, args: (input) => buildTrimArgs(input, range, exact), outputName: 'output.mp4', mimeType: 'video/mp4', onProgress });

export const formatClock = (value: number): string => {
  const total = Math.max(0, value);
  const minutes = Math.floor(total / 60);
  const rest = (total - minutes * 60).toFixed(1).padStart(4, '0');
  return `${minutes}:${rest}`;
};
