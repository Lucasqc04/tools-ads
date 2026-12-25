const CORE_VERSION = '0.12.10';

type FfmpegCoreSource = {
  label: string;
  getAssetUrl: (fileName: 'ffmpeg-core.js' | 'ffmpeg-core.wasm') => string;
};

/**
 * Where to download ffmpeg from, in order of preference.
 * The Cloudflare build (Vite) runs ffmpeg in a module worker, which can only import the `esm` files.
 * The Next.js build (webpack) runs it in a classic worker, which can only import the `umd` files.
 */
export const FFMPEG_CORE_SOURCES: readonly FfmpegCoreSource[] = [
  ...(['esm', 'umd'] as const).flatMap((format) => [
    {
      label: `unpkg-${format}`,
      getAssetUrl: (fileName: string) => `https://unpkg.com/@ffmpeg/core@${CORE_VERSION}/dist/${format}/${fileName}`,
    },
    {
      label: `jsdelivr-${format}`,
      getAssetUrl: (fileName: string) => `https://cdn.jsdelivr.net/npm/@ffmpeg/core@${CORE_VERSION}/dist/${format}/${fileName}`,
    },
  ]),
  {
    label: 'api-local',
    getAssetUrl: (fileName) => `/api/ffmpeg?asset=${encodeURIComponent(fileName)}`,
  },
];
