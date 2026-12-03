'use client';

import { useMemo, useRef, useState, type DragEvent } from 'react';
import { ArrowDown, ArrowUp, FolderOpen, HardDrive, Pause, Play, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatBytes } from '@/lib/file-size';
import { getCs2DemoStudioCopy } from '@/data/content/cs2-demo-studio';
import type { AppLocale } from '@/lib/i18n/config';
import type { Cs2DemoRecord, Cs2QueueItem } from '@/features/cs2-demo-studio/core/types';

type LibraryPanelProps = {
  locale: AppLocale;
  theme: 'light' | 'dark';
  records: Cs2DemoRecord[];
  queue: Cs2QueueItem[];
  activeQueueId: string | null;
  queuePaused: boolean;
  activeMatchId?: string;
  storageUsed?: number;
  onQueueFiles: (files: File[]) => void;
  onPauseQueue: () => void;
  onResumeQueue: () => void;
  onCancelActive: () => void;
  onRemoveQueue: (id: string) => void;
  onRetry: (id: string) => void;
  onMoveQueue: (id: string, direction: -1 | 1) => void;
  onOpenMatch: (record: Cs2DemoRecord) => void;
  onDeleteCache: (record: Cs2DemoRecord) => void;
};

const statusLabel = (status: Cs2QueueItem['status'], copy: ReturnType<typeof getCs2DemoStudioCopy>) => {
  const labels: Record<Cs2QueueItem['status'], string> = {
    queued: copy.statusQueued,
    validating: copy.statusValidating,
    decompressing: copy.statusDecompressing,
    processing: copy.statusProcessing,
    ready: copy.statusReady,
    error: copy.statusError,
    cancelled: copy.statusCancelled,
  };
  return labels[status];
};

const getQueueError = (item: Cs2QueueItem, copy: ReturnType<typeof getCs2DemoStudioCopy>) => {
  const messages: Record<NonNullable<Cs2QueueItem['message']>, string> = {
    invalid_file: copy.errorInvalidFile,
    file_too_large: copy.errorTooLarge,
    unsupported_format: copy.errorUnsupportedFormat,
    processing_failed: copy.errorProcessing,
    already_imported: copy.alreadyImported,
    invalid_archive: copy.errorInvalidArchive,
    empty_archive: copy.errorEmptyArchive,
    archive_too_large: copy.errorArchiveTooLarge,
    decompression_unavailable: copy.errorDecompressionUnavailable,
  };
  return item.message ? messages[item.message] : '';
};

export function Cs2DemoLibraryPanel({
  locale,
  theme,
  records,
  queue,
  activeQueueId,
  queuePaused,
  activeMatchId,
  storageUsed,
  onQueueFiles,
  onPauseQueue,
  onResumeQueue,
  onCancelActive,
  onRemoveQueue,
  onRetry,
  onMoveQueue,
  onOpenMatch,
  onDeleteCache,
}: LibraryPanelProps) {
  const copy = getCs2DemoStudioCopy(locale);
  const inputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const [isDropping, setIsDropping] = useState(false);
  const isDark = theme === 'dark';
  const panelClass = isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-500';
  const strongText = isDark ? 'text-slate-100' : 'text-slate-900';
  const filteredRecords = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return [...records]
      .filter((record) => !query || `${record.fileName} ${record.mapName} ${record.teams.map((team) => team.name).join(' ')}`.toLocaleLowerCase().includes(query))
      .sort((a, b) => b.importedAt.localeCompare(a.importedAt));
  }, [records, search]);

  const acceptFiles = (files: FileList | File[]) => {
    const selectedFiles = Array.from(files);
    if (selectedFiles.length > 0) onQueueFiles(selectedFiles);
    setIsDropping(false);
  };

  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDropping(true);
  };

  const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDropping(false);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    acceptFiles(event.dataTransfer.files);
  };

  return (
    <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(270px,0.82fr)_minmax(0,1.4fr)]">
      <div className="min-w-0 space-y-5">
        <section
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={`min-w-0 rounded-xl border-2 border-dashed p-5 transition ${isDropping ? isDark ? 'border-brand-400 bg-slate-800' : 'border-brand-500 bg-brand-50' : isDark ? 'border-slate-700 bg-slate-900' : 'border-slate-300 bg-slate-50'}`}
        >
          <div className="flex items-start gap-3">
            <div className={`mt-0.5 rounded-lg p-2 ${isDark ? 'bg-slate-800 text-brand-300' : 'bg-brand-50 text-brand-700'}`} aria-hidden="true">
              <Upload size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className={`text-base font-semibold ${strongText}`}>{copy.uploadTitle}</h3>
              <p className={`mt-1 text-sm leading-5 ${mutedText}`}>{copy.uploadHint}</p>
              <p className={`mt-3 text-xs ${mutedText}`}>{copy.supportedFormats}</p>
              <input
                ref={inputRef}
                type="file"
                multiple
                accept=".dem,.dem.gz,.gz,.zip,application/octet-stream"
                className="sr-only"
                onChange={(event) => {
                  if (event.currentTarget.files) acceptFiles(event.currentTarget.files);
                  event.currentTarget.value = '';
                }}
                aria-label={copy.chooseFiles}
              />
              <Button
                variant={isDark ? 'mediaActive' : 'primary'}
                className="mt-4 w-full sm:w-auto"
                onClick={() => inputRef.current?.click()}
              >
                <FolderOpen size={16} className="mr-2" aria-hidden="true" />
                {copy.chooseFiles}
              </Button>
            </div>
          </div>
          <p className={`mt-4 border-t pt-3 text-xs leading-5 ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-600'}`}>
            <strong className={strongText}>{copy.localProcessing}:</strong> {copy.storageNote}
          </p>
        </section>

        {queue.length > 0 ? (
          <section className={`min-w-0 rounded-xl border ${panelClass}`} aria-labelledby="cs2-queue-title">
            <header className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
              <div>
                <h3 id="cs2-queue-title" className={`text-sm font-semibold ${strongText}`}>{copy.queueTitle}</h3>
                {queuePaused ? <p className={`mt-1 text-xs ${mutedText}`}>{copy.queuePaused}</p> : null}
              </div>
              <div className="flex gap-2">
                {queuePaused ? (
                  <Button variant={isDark ? 'media' : 'secondary'} shape="icon" title={copy.resumeQueue} aria-label={copy.resumeQueue} onClick={onResumeQueue}>
                    <Play size={15} aria-hidden="true" />
                  </Button>
                ) : (
                  <Button variant={isDark ? 'media' : 'secondary'} shape="icon" title={copy.pauseQueue} aria-label={copy.pauseQueue} onClick={onPauseQueue}>
                    <Pause size={15} aria-hidden="true" />
                  </Button>
                )}
                {activeQueueId ? (
                  <Button variant={isDark ? 'mediaDanger' : 'secondary'} onClick={onCancelActive} className="h-9 px-3 text-xs">
                    {copy.cancelActive}
                  </Button>
                ) : null}
              </div>
            </header>
            <ul className={`divide-y ${isDark ? 'divide-slate-800' : 'divide-slate-200'}`}>
              {queue.map((item, index) => (
                <li key={item.id} className={`min-w-0 px-4 py-3 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                  <div className="flex min-w-0 items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className={`break-all text-sm font-medium ${strongText}`}>{item.file.name}</p>
                      <div className={`mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs ${mutedText}`}>
                        <span>{formatBytes(item.file.size)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{statusLabel(item.status, copy)}</span>
                        {item.status === 'processing' || item.status === 'decompressing' ? <span>{Math.round(item.progress * 100)}%</span> : null}
                      </div>
                      {item.status === 'processing' || item.status === 'decompressing' ? (
                        <progress className="mt-2 h-1.5 w-full overflow-hidden rounded bg-slate-200 accent-brand-600" value={item.progress} max={1} aria-label={`${statusLabel(item.status, copy)}: ${Math.round(item.progress * 100)}%`} />
                      ) : null}
                      {item.message ? <p className={`mt-2 text-xs leading-5 ${item.message === 'already_imported' ? mutedText : isDark ? 'text-rose-300' : 'text-rose-700'}`}>{getQueueError(item, copy)}</p> : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {item.status === 'queued' ? (
                        <>
                          <Button variant={isDark ? 'media' : 'ghost'} shape="icon" className="h-8 w-8" title={copy.moveUp} aria-label={copy.moveUp} disabled={index === 0} onClick={() => onMoveQueue(item.id, -1)}>
                            <ArrowUp size={14} aria-hidden="true" />
                          </Button>
                          <Button variant={isDark ? 'media' : 'ghost'} shape="icon" className="h-8 w-8" title={copy.moveDown} aria-label={copy.moveDown} disabled={index === queue.length - 1} onClick={() => onMoveQueue(item.id, 1)}>
                            <ArrowDown size={14} aria-hidden="true" />
                          </Button>
                        </>
                      ) : null}
                      {item.status === 'error' || item.status === 'cancelled' ? (
                        <Button variant={isDark ? 'media' : 'secondary'} className="h-8 px-2 text-xs" onClick={() => onRetry(item.id)}>{copy.retry}</Button>
                      ) : null}
                      {item.status !== 'processing' ? (
                        <Button variant={isDark ? 'media' : 'ghost'} shape="icon" className="h-8 w-8" title={copy.removeFromQueue} aria-label={copy.removeFromQueue} onClick={() => onRemoveQueue(item.id)}>
                          <Trash2 size={14} aria-hidden="true" />
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      <section className="min-w-0" aria-labelledby="cs2-library-title">
        <header className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h3 id="cs2-library-title" className={`text-lg font-semibold ${strongText}`}>{copy.libraryTitle}</h3>
            {storageUsed !== undefined ? (
              <p className={`mt-1 flex items-center gap-1.5 text-xs ${mutedText}`}>
                <HardDrive size={13} aria-hidden="true" /> {copy.storageUsed}: {formatBytes(storageUsed)}
              </p>
            ) : null}
          </div>
          {records.length > 0 ? (
            <div className="w-full sm:max-w-xs">
              <Input surface={isDark ? 'media' : 'default'} type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={copy.searchMatches} aria-label={copy.searchMatches} />
            </div>
          ) : null}
        </header>
        {filteredRecords.length > 0 ? (
          <ul className={`min-w-0 divide-y overflow-hidden rounded-xl border ${isDark ? 'divide-slate-800 border-slate-800 bg-slate-900' : 'divide-slate-200 border-slate-200 bg-white'}`}>
            {filteredRecords.map((record) => {
              const isActive = activeMatchId === record.id;
              const teamNames = record.teams.map((team) => team.name).filter(Boolean);
              const score = record.teams.map((team) => team.score).join(' : ');
              return (
                <li key={record.id} className={`flex min-w-0 items-center gap-2 p-3 sm:gap-3 ${isActive ? isDark ? 'bg-slate-800' : 'bg-brand-50' : ''}`}>
                  <button className="min-w-0 flex-1 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" onClick={() => onOpenMatch(record)}>
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                  <span className={`max-w-full truncate text-sm font-semibold ${strongText}`}>{record.mapName}</span>
                      {score ? <span className={`shrink-0 font-mono text-xs ${mutedText}`}>{score}</span> : null}
                    </div>
                    <p className={`mt-1 truncate text-xs ${mutedText}`} title={record.fileName}>{record.fileName}</p>
                    <p className={`mt-1 text-xs ${mutedText}`}>
                      {teamNames.join(' vs ') || copy.unknown} · {record.rounds.length} {copy.rounds} · {record.players.length} {copy.players}
                    </p>
                  </button>
                  <Button variant={isDark ? 'media' : 'secondary'} className="h-9 shrink-0 px-3 text-xs" onClick={() => onOpenMatch(record)}>
                    {copy.openReplay}
                  </Button>
                  <Button variant={isDark ? 'media' : 'ghost'} shape="icon" className="h-9 w-9 shrink-0" title={copy.deleteCache} aria-label={`${copy.deleteCache}: ${record.mapName}`} onClick={() => onDeleteCache(record)}>
                    <Trash2 size={15} aria-hidden="true" />
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className={`flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed px-5 py-8 text-center ${isDark ? 'border-slate-700 bg-slate-900/50' : 'border-slate-300 bg-slate-50'}`}>
            <FolderOpen className={`mb-3 ${mutedText}`} size={24} aria-hidden="true" />
            <p className={`text-sm font-semibold ${strongText}`}>{records.length === 0 ? copy.emptyLibrary : copy.searchMatches}</p>
            <p className={`mt-1 max-w-xs text-sm leading-5 ${mutedText}`}>{records.length === 0 ? copy.emptyLibraryHint : copy.unknown}</p>
          </div>
        )}
      </section>
    </div>
  );
}
