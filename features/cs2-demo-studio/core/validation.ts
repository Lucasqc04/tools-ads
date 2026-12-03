const SOURCE2_DEMO_MAGIC = new Uint8Array([0x50, 0x42, 0x44, 0x45, 0x4d, 0x53, 0x32, 0x00]);
export const MAX_CS2_DEMO_BYTES = 512 * 1024 * 1024;
export const MAX_CS2_ARCHIVE_BYTES = 512 * 1024 * 1024;

export type DemoValidationError = 'unsupported_format' | 'file_too_large' | 'invalid_file';
export type Cs2DemoSourceKind = 'demo' | 'gzip' | 'zip';

export const getCs2DemoSourceKind = (fileName: string): Cs2DemoSourceKind | null => {
  const name = fileName.toLowerCase();
  if (name.endsWith('.dem')) return 'demo';
  if (name.endsWith('.dem.gz') || name.endsWith('.gz')) return 'gzip';
  if (name.endsWith('.zip')) return 'zip';
  return null;
};

export const isRawCs2Demo = (bytes: Uint8Array): boolean =>
  bytes.length >= SOURCE2_DEMO_MAGIC.length &&
  SOURCE2_DEMO_MAGIC.every((byte, index) => bytes[index] === byte);

export const validateDemoFile = (file: Pick<File, 'name' | 'size'>): DemoValidationError | null => {
  if (!file.name.toLowerCase().endsWith('.dem')) return 'unsupported_format';
  if (file.size > MAX_CS2_DEMO_BYTES) return 'file_too_large';
  if (file.size < 16) return 'invalid_file';
  return null;
};

export const validateDemoSourceFile = (
  file: Pick<File, 'name' | 'size'>,
): DemoValidationError | null => {
  const kind = getCs2DemoSourceKind(file.name);
  if (!kind) return 'unsupported_format';
  if (file.size > (kind === 'demo' ? MAX_CS2_DEMO_BYTES : MAX_CS2_ARCHIVE_BYTES)) return 'file_too_large';
  if (file.size < 16) return 'invalid_file';
  return kind === 'demo' ? validateDemoFile(file) : null;
};

export const fingerprintDemoFile = async (file: File): Promise<string> => {
  if (!globalThis.crypto?.subtle) throw new Error('Local file fingerprinting is unavailable');

  const edgeBytes = 256 * 1024;
  const first = new Uint8Array(await file.slice(0, edgeBytes).arrayBuffer());
  const last = new Uint8Array(await file.slice(Math.max(0, file.size - edgeBytes)).arrayBuffer());
  const payload = new Uint8Array(first.length + last.length + 8);
  payload.set(first, 0);
  payload.set(last, first.length);
  new DataView(payload.buffer).setFloat64(payload.length - 8, file.size, true);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', payload);

  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
};
