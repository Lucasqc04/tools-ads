import { FFFSType, FFmpeg } from '@ffmpeg/ffmpeg';
import { FFMPEG_CORE_SOURCES } from '@/lib/ffmpeg-core-sources';

let loading: Promise<FFmpeg> | null = null;

export class FfmpegLoadError extends Error {}

/** One shared FFmpeg instance per page. It is only downloaded when a tool really needs it. */
export const loadFfmpeg = (): Promise<FFmpeg> => {
  loading ??= (async () => {
    for (const source of FFMPEG_CORE_SOURCES) {
      const ffmpeg = new FFmpeg();
      try {
        await ffmpeg.load({
          coreURL: source.getAssetUrl('ffmpeg-core.js'),
          wasmURL: source.getAssetUrl('ffmpeg-core.wasm'),
        });
        return ffmpeg;
      } catch {
        ffmpeg.terminate();
      }
    }
    throw new FfmpegLoadError('ffmpeg core unavailable');
  })().catch((error) => {
    loading = null;
    throw error;
  });
  return loading;
};

export const releaseFfmpeg = async (): Promise<void> => {
  const current = loading;
  loading = null;
  (await current?.catch(() => null))?.terminate();
};

type FfmpegJob = {
  file: File;
  /** Receives the mounted input path and returns the arguments. The output must be `outputName`. */
  args: (input: string) => string[];
  outputName: string;
  mimeType: string;
  onProgress?: (ratio: number) => void;
};

/** Runs one job over a file mounted read-only, so large videos are not copied into memory first. */
export const runFfmpegJob = async ({ file, args, outputName, mimeType, onProgress }: FfmpegJob): Promise<Blob> => {
  const ffmpeg = await loadFfmpeg();
  const directory = `/job-${Date.now()}`;
  const extension = file.name.match(/\.[a-z0-9]{2,5}$/i)?.[0] ?? '.mp4';
  const source = new File([file], `input${extension}`, { type: file.type });
  const handleProgress = ({ progress }: { progress: number }) => onProgress?.(Math.min(1, Math.max(0, progress)));

  await ffmpeg.createDir(directory);
  await ffmpeg.mount(FFFSType.WORKERFS, { files: [source] }, directory);
  ffmpeg.on('progress', handleProgress);
  try {
    const code = await ffmpeg.exec(args(`${directory}/input${extension}`));
    if (code !== 0) throw new Error(`ffmpeg exited with ${code}`);
    const data = await ffmpeg.readFile(outputName);
    if (typeof data === 'string' || data.byteLength === 0) throw new Error('empty output');
    return new Blob([data as BlobPart], { type: mimeType });
  } finally {
    ffmpeg.off('progress', handleProgress);
    await ffmpeg.deleteFile(outputName).catch(() => undefined);
    await ffmpeg.unmount(directory).catch(() => undefined);
    await ffmpeg.deleteDir(directory).catch(() => undefined);
  }
};
