'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { RangeField } from '@/components/tools/shared/tool-parts';
import { formatClock, type VideoRange } from '@/lib/quick-video';

export type VideoRangeCopy = { start: string; end: string; setStart: string; setEnd: string; play: string; selected: (seconds: string) => string };

/** Player plus start/end controls. The selection loops while it plays so the cut can be judged. */
export function VideoRangeEditor({
  src,
  range,
  maxSeconds,
  disabled,
  copy,
  onRange,
  onDuration,
  onError,
}: Readonly<{
  src: string;
  range: VideoRange;
  maxSeconds?: number;
  disabled: boolean;
  copy: VideoRangeCopy;
  onRange: (range: VideoRange) => void;
  onDuration: (seconds: number) => void;
  onError: () => void;
}>) {
  const video = useRef<HTMLVideoElement>(null);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const keepInside = () => {
      if (element.currentTime >= range.end && !element.paused) element.currentTime = range.start;
    };
    element.addEventListener('timeupdate', keepInside);
    return () => element.removeEventListener('timeupdate', keepInside);
  }, [range.end, range.start]);

  const update = (next: VideoRange, moved: 'start' | 'end') => {
    const minimum = Math.min(0.2, duration);
    let { start, end } = next;
    if (moved === 'start') {
      start = Math.min(Math.max(0, start), duration - minimum);
      end = Math.max(end, start + minimum);
      if (maxSeconds && end - start > maxSeconds) end = start + maxSeconds;
    } else {
      end = Math.max(minimum, Math.min(duration, end));
      start = Math.min(start, end - minimum);
      if (maxSeconds && end - start > maxSeconds) start = end - maxSeconds;
    }
    onRange({ start, end });
    if (video.current) video.current.currentTime = moved === 'start' ? start : Math.max(start, end - 0.05);
  };

  return (
    <div className="space-y-4">
      <video
        ref={video}
        src={src}
        controls
        playsInline
        preload="metadata"
        className="mx-auto max-h-[420px] w-full rounded-lg bg-slate-950 object-contain"
        onError={onError}
        onLoadedMetadata={(event) => {
          const seconds = event.currentTarget.duration;
          if (!Number.isFinite(seconds) || seconds <= 0) {
            onError();
            return;
          }
          setDuration(seconds);
          onDuration(seconds);
        }}
      />
      {duration > 0 ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <RangeField label={copy.start} display={formatClock(range.start)} min={0} max={duration} step={0.1} value={range.start} disabled={disabled} onValue={(start) => update({ ...range, start }, 'start')} />
              <Button variant="secondary" disabled={disabled} className="h-9 w-full sm:w-auto" onClick={() => update({ ...range, start: video.current?.currentTime ?? 0 }, 'start')}>{copy.setStart}</Button>
            </div>
            <div className="space-y-2">
              <RangeField label={copy.end} display={formatClock(range.end)} min={0} max={duration} step={0.1} value={range.end} disabled={disabled} onValue={(end) => update({ ...range, end }, 'end')} />
              <Button variant="secondary" disabled={disabled} className="h-9 w-full sm:w-auto" onClick={() => update({ ...range, end: video.current?.currentTime ?? duration }, 'end')}>{copy.setEnd}</Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="ghost"
              disabled={disabled}
              onClick={() => {
                if (!video.current) return;
                video.current.currentTime = range.start;
                void video.current.play().catch(() => undefined);
              }}
            >
              {copy.play}
            </Button>
            <p className="text-sm font-medium text-slate-700" aria-live="polite">{copy.selected((range.end - range.start).toFixed(1))}</p>
          </div>
        </>
      ) : null}
    </div>
  );
}
