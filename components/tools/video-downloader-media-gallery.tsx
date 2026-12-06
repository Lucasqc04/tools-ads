'use client';

import { Card } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { formatDuration } from '@/lib/video-downloader/client';
import type { ExtractedMediaItem, VideoFormat } from '@/lib/video-downloader/types';
import { cn } from '@/lib/cn';

type Props = Readonly<{
  items: ExtractedMediaItem[];
  selectedVideoIds: string[];
  selectedFormatIds: Record<string, string>;
  selectable?: boolean;
  openOnly: boolean;
  disabled?: boolean;
  sizeLabel: (format: VideoFormat, durationSeconds?: number) => string | null;
  copy: {
    video: (index: number) => string;
    image: (index: number) => string;
    selectVideo: (index: number) => string;
    preview: string;
    duration: string;
    resolution: string;
    format: string;
    quality: string;
    openVideo: string;
    openImage: string;
  };
  onToggleVideo: (id: string, checked: boolean) => void;
  onFormatChange: (mediaId: string, formatId: string) => void;
}>;

const downloadable = (item: ExtractedMediaItem): VideoFormat[] =>
  item.formats.filter((format) => format.kind === 'progressive');

export function VideoDownloaderMediaGallery({
  items,
  selectedVideoIds,
  selectedFormatIds,
  selectable = true,
  openOnly,
  disabled = false,
  sizeLabel,
  copy,
  onToggleVideo,
  onFormatChange,
}: Props) {
  let videoIndex = 0;
  let imageIndex = 0;

  return (
    <div className="grid min-w-0 gap-3 sm:grid-cols-2" data-testid="video-media-gallery">
      {items.map((item) => {
        const isVideo = item.mediaType === 'video';
        const mediaIndex = isVideo ? ++videoIndex : ++imageIndex;
        const formats = downloadable(item);
        const selectedFormat = formats.find((format) => format.id === selectedFormatIds[item.id]) ?? formats[0];
        const isSelected = selectedVideoIds.includes(item.id);
        const isPortraitImage = !isVideo && Boolean(selectedFormat?.height && selectedFormat.width && selectedFormat.height > selectedFormat.width);
        const label = isVideo ? copy.video(mediaIndex) : copy.image(mediaIndex);
        const size = selectedFormat ? sizeLabel(selectedFormat, item.durationSeconds) : null;

        return (
          <Card
            key={item.id}
            padding="none"
            className="min-w-0 overflow-hidden"
            role="group"
            aria-label={label}
          >
            <div className={cn('overflow-hidden bg-slate-100', isPortraitImage ? 'aspect-[4/5]' : 'aspect-video')}>
              {isVideo && selectedFormat ? (
                <video
                  src={selectedFormat.url}
                  poster={item.thumbnail}
                  controls
                  preload="none"
                  aria-label={copy.preview}
                  className="h-full w-full object-contain"
                />
              ) : item.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-contain" />
              ) : null}
            </div>

            <div className="min-w-0 space-y-3 p-3">
              {isVideo && !openOnly && selectable ? (
                <label className={cn(
                  'flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 text-sm font-semibold',
                  isSelected ? 'border-brand-300 bg-brand-50 text-brand-800' : 'border-slate-200 bg-white text-slate-900',
                )}>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    disabled={disabled}
                    onChange={(event) => onToggleVideo(item.id, event.target.checked)}
                    aria-label={copy.selectVideo(mediaIndex)}
                    className="h-5 w-5 shrink-0 accent-brand-600"
                  />
                  <span>{label}</span>
                </label>
              ) : (
                <p className="text-sm font-semibold text-slate-900">{label}</p>
              )}

              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600">
                {item.durationSeconds ? <span>{copy.duration}: {formatDuration(item.durationSeconds)}</span> : null}
                {selectedFormat?.width && selectedFormat.height ? (
                  <span>{copy.resolution}: {selectedFormat.width} × {selectedFormat.height}</span>
                ) : selectedFormat?.quality ? (
                  <span>{copy.resolution}: {selectedFormat.quality}</span>
                ) : null}
                {selectedFormat ? <span>{copy.format}: {selectedFormat.container.toUpperCase()}</span> : null}
                {size ? <span>{size}</span> : null}
              </div>

              {isVideo && formats.length > 1 ? (
                <label className="block space-y-1 text-xs font-medium text-slate-700">
                  <span>{copy.quality}</span>
                  <Select
                    value={selectedFormat?.id ?? ''}
                    disabled={disabled}
                    onChange={(event) => onFormatChange(item.id, event.target.value)}
                    aria-label={`${copy.quality} · ${label}`}
                  >
                    {formats.map((format) => (
                      <option key={format.id} value={format.id}>
                        {format.quality ?? format.container.toUpperCase()} · {format.container.toUpperCase()}
                      </option>
                    ))}
                  </Select>
                </label>
              ) : null}

              {openOnly && selectedFormat ? (
                <a
                  href={selectedFormat.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                >
                  {isVideo ? copy.openVideo : copy.openImage}
                </a>
              ) : null}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
