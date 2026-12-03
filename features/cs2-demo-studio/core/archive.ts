import { BlobReader, ZipReader, type FileEntry } from '@zip.js/zip.js';
import { isRawCs2Demo, MAX_CS2_ARCHIVE_BYTES, MAX_CS2_DEMO_BYTES } from './validation';
import type { Cs2DemoSourceKind } from './validation';

const MAX_ARCHIVE_DEMOS = 10;
const MAX_ZIP_ENTRIES = 10_000;
const MAX_ZIP_DIRECTORY_BYTES = 16 * 1024 * 1024;

export type ArchiveProgress = (progress: number) => void;

const archiveError = (code: 'invalid_archive' | 'empty_archive' | 'archive_too_large' | 'decompression_unavailable') =>
  new Error(code);

const makeDemoFile = async (name: string, chunks: BlobPart[]): Promise<File> => {
  const blob = new Blob(chunks, { type: 'application/octet-stream' });
  const signature = new Uint8Array(await blob.slice(0, 8).arrayBuffer());
  if (!isRawCs2Demo(signature)) throw archiveError('invalid_archive');
  return new File([blob], name, { type: 'application/octet-stream', lastModified: Date.now() });
};

const safeDemoName = (name: string, fallback: string): string => {
  const basename = name.split(/[\\/]/).pop()?.replace(/[\u0000-\u001f\u007f]/g, '').trim();
  const safe = (basename || fallback).slice(0, 120);
  return safe.toLowerCase().endsWith('.dem') ? safe : `${safe}.dem`;
};

const getZipDirectoryLimits = async (file: File): Promise<{ entries: number; bytes: number }> => {
  const tailLength = Math.min(file.size, 65_557);
  const tail = new Uint8Array(await file.slice(file.size - tailLength).arrayBuffer());
  let eocdOffset = -1;
  for (let index = tail.length - 22; index >= 0; index -= 1) {
    const view = new DataView(tail.buffer, tail.byteOffset + index, tail.length - index);
    if (view.getUint32(0, true) === 0x06054b50 && index + 22 + view.getUint16(20, true) === tail.length) {
      eocdOffset = index;
      break;
    }
  }
  if (eocdOffset < 0) throw archiveError('invalid_archive');

  const eocd = new DataView(tail.buffer, tail.byteOffset + eocdOffset, tail.length - eocdOffset);
  let entries = eocd.getUint16(10, true);
  let bytes = eocd.getUint32(12, true);
  if (entries !== 0xffff && bytes !== 0xffffffff) return { entries, bytes };

  const eocdAbsoluteOffset = file.size - tailLength + eocdOffset;
  if (eocdAbsoluteOffset < 20) throw archiveError('invalid_archive');
  const locator = new DataView(await file.slice(eocdAbsoluteOffset - 20, eocdAbsoluteOffset).arrayBuffer());
  if (locator.getUint32(0, true) !== 0x07064b50) throw archiveError('invalid_archive');
  const zip64Offset = locator.getBigUint64(8, true);
  if (zip64Offset > BigInt(Number.MAX_SAFE_INTEGER)) throw archiveError('archive_too_large');
  const zip64Start = Number(zip64Offset);
  const zip64 = new DataView(await file.slice(zip64Start, zip64Start + 56).arrayBuffer());
  if (zip64.byteLength < 56 || zip64.getUint32(0, true) !== 0x06064b50) throw archiveError('invalid_archive');
  const zip64Entries = zip64.getBigUint64(32, true);
  const zip64Bytes = zip64.getBigUint64(40, true);
  if (zip64Entries > BigInt(Number.MAX_SAFE_INTEGER) || zip64Bytes > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw archiveError('archive_too_large');
  }
  entries = Number(zip64Entries);
  bytes = Number(zip64Bytes);
  return { entries, bytes };
};

const extractGzip = async (file: File, onProgress: ArchiveProgress, signal: AbortSignal): Promise<File[]> => {
  if (typeof DecompressionStream === 'undefined') throw archiveError('decompression_unavailable');
  let compressedBytes = 0;
  const progressStream = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      compressedBytes += chunk.byteLength;
      onProgress(Math.min(0.95, compressedBytes / Math.max(file.size, 1) * 0.95));
      controller.enqueue(chunk);
    },
  });
  const reader = file.stream()
    .pipeThrough(progressStream)
    .pipeThrough(new DecompressionStream('gzip'))
    .getReader();
  const chunks: Uint8Array[] = [];
  let outputBytes = 0;

  try {
    while (true) {
      if (signal.aborted) throw new Error('cancelled');
      const { done, value } = await reader.read();
      if (done) break;
      outputBytes += value.byteLength;
      if (outputBytes > MAX_CS2_DEMO_BYTES) {
        await reader.cancel().catch(() => undefined);
        throw archiveError('archive_too_large');
      }
      chunks.push(value);
    }
  } catch (error) {
    if (error instanceof Error && (error.message === 'archive_too_large' || error.message === 'cancelled')) throw error;
    throw archiveError('invalid_archive');
  } finally {
    reader.releaseLock();
  }

  const nameWithoutGzip = file.name.replace(/\.gz$/i, '');
  const demoName = nameWithoutGzip.toLowerCase().endsWith('.dem') ? nameWithoutGzip : `${nameWithoutGzip}.dem`;
  onProgress(1);
  return [await makeDemoFile(demoName, chunks)];
};

const extractZip = async (file: File, onProgress: ArchiveProgress, signal: AbortSignal): Promise<File[]> => {
  if (file.size > MAX_CS2_ARCHIVE_BYTES) throw archiveError('archive_too_large');
  const directoryLimits = await getZipDirectoryLimits(file);
  if (directoryLimits.entries > MAX_ZIP_ENTRIES || directoryLimits.bytes > MAX_ZIP_DIRECTORY_BYTES) {
    throw archiveError('archive_too_large');
  }
  const useWebWorkers = typeof Worker !== 'undefined';
  const reader = new ZipReader(new BlobReader(file), {
    useWebWorkers,
    checkSignature: true,
    checkOverlappingEntry: true,
  });

  try {
    const entries = await reader.getEntries();
    if (entries.length > MAX_ZIP_ENTRIES) throw archiveError('archive_too_large');
    const demoEntries = entries.filter((entry): entry is FileEntry => !entry.directory && entry.filename.toLowerCase().endsWith('.dem'));
    if (demoEntries.length === 0) throw archiveError('empty_archive');
    if (demoEntries.length > MAX_ARCHIVE_DEMOS) throw archiveError('archive_too_large');

    let declaredTotalBytes = 0;
    for (const entry of demoEntries) {
      if (entry.encrypted || !Number.isFinite(entry.uncompressedSize) || entry.uncompressedSize < 16) {
        throw archiveError('invalid_archive');
      }
      if (entry.uncompressedSize > MAX_CS2_DEMO_BYTES) throw archiveError('archive_too_large');
      declaredTotalBytes += entry.uncompressedSize;
      if (declaredTotalBytes > MAX_CS2_DEMO_BYTES) throw archiveError('archive_too_large');
    }

    let actualTotalBytes = 0;
    const files: File[] = [];
    for (const [index, entry] of demoEntries.entries()) {
      if (signal.aborted) throw new Error('cancelled');
      const chunks: Uint8Array[] = [];
      let entryBytes = 0;
      const writable = new WritableStream<Uint8Array>({
        write(chunk) {
          if (signal.aborted) throw new Error('cancelled');
          entryBytes += chunk.byteLength;
          actualTotalBytes += chunk.byteLength;
          if (entryBytes > MAX_CS2_DEMO_BYTES || actualTotalBytes > MAX_CS2_DEMO_BYTES) {
            throw archiveError('archive_too_large');
          }
          chunks.push(chunk.slice());
        },
      });
      await entry.getData(writable, {
        signal,
        useWebWorkers,
        checkSignature: true,
        checkOverlappingEntry: true,
        onprogress: (progress, total) => {
          const withinEntry = total > 0 ? Math.min(1, progress / total) : 0;
          onProgress(Math.min(0.99, (index + withinEntry) / demoEntries.length));
        },
      });
      if (entryBytes !== entry.uncompressedSize) throw archiveError('invalid_archive');
      files.push(await makeDemoFile(safeDemoName(entry.filename, `demo-${index + 1}.dem`), chunks));
    }

    onProgress(1);
    return files;
  } catch (error) {
    if (error instanceof Error && ['archive_too_large', 'empty_archive', 'invalid_archive', 'cancelled'].includes(error.message)) {
      throw error;
    }
    throw archiveError('invalid_archive');
  } finally {
    await reader.close();
  }
};

export const extractCs2DemoArchive = async (
  file: File,
  kind: Exclude<Cs2DemoSourceKind, 'demo'>,
  onProgress: ArchiveProgress,
  signal: AbortSignal,
): Promise<File[]> => {
  if (kind === 'gzip') return extractGzip(file, onProgress, signal);
  return extractZip(file, onProgress, signal);
};
