import { describe, expect, it } from 'vitest';
import { BlobReader, BlobWriter, ZipWriter } from '@zip.js/zip.js';
import { extractCs2DemoArchive } from '../archive';

const demoBytes = new Uint8Array([
  0x50, 0x42, 0x44, 0x45, 0x4d, 0x53, 0x32, 0x00,
  1, 2, 3, 4, 5, 6, 7, 8,
]);

const makeZip = async (entries: Array<{ name: string; bytes: Uint8Array }>) => {
  const writer = new ZipWriter(new BlobWriter('application/zip'), { useWebWorkers: false });
  for (const entry of entries) {
    await writer.add(entry.name, new BlobReader(new Blob([entry.bytes])));
  }
  return writer.close();
};

describe('CS2 demo archive extraction', () => {
  it('extracts a gzip demo in the browser runtime and reports progress', async () => {
    const compressed = await new Response(new Blob([demoBytes]).stream().pipeThrough(new CompressionStream('gzip'))).blob();
    const file = new File([compressed], 'match.dem.gz');
    let progress = 0;

    const extracted = await extractCs2DemoArchive(file, 'gzip', (value) => { progress = value; }, new AbortController().signal);

    expect(extracted).toHaveLength(1);
    expect(extracted[0]?.name).toBe('match.dem');
    expect(new Uint8Array(await extracted[0]!.slice(0, 8).arrayBuffer())).toEqual(demoBytes.slice(0, 8));
    expect(progress).toBe(1);
  });

  it('extracts all demo members from a ZIP without exposing their archive paths', async () => {
    const zip = await makeZip([
      { name: 'team-a/match.dem', bytes: demoBytes },
      { name: 'notes.txt', bytes: new TextEncoder().encode('ignored') },
      { name: 'team-b/another.dem', bytes: demoBytes },
    ]);
    const file = new File([zip], 'matches.zip');
    const extracted = await extractCs2DemoArchive(file, 'zip', () => undefined, new AbortController().signal);

    expect(extracted.map((item) => item.name)).toEqual(['match.dem', 'another.dem']);
    expect(extracted.every((item) => item.size === demoBytes.byteLength)).toBe(true);
  });

  it('rejects a ZIP without demos and an archive member with a false demo signature', async () => {
    const emptyZip = new File([await makeZip([{ name: 'readme.txt', bytes: new TextEncoder().encode('no demo') }])], 'empty.zip');
    const invalidDemoZip = new File([await makeZip([{ name: 'match.dem', bytes: new TextEncoder().encode('not a demo') }])], 'invalid.zip');

    await expect(extractCs2DemoArchive(emptyZip, 'zip', () => undefined, new AbortController().signal)).rejects.toThrow('empty_archive');
    await expect(extractCs2DemoArchive(invalidDemoZip, 'zip', () => undefined, new AbortController().signal)).rejects.toThrow('invalid_archive');
  });

  it('rejects ZIP directory metadata above the entry limit before parsing entries', async () => {
    const endOfDirectory = new Uint8Array(22);
    const view = new DataView(endOfDirectory.buffer);
    view.setUint32(0, 0x06054b50, true);
    view.setUint16(10, 10_001, true);
    const file = new File([endOfDirectory], 'many-entries.zip');

    await expect(extractCs2DemoArchive(file, 'zip', () => undefined, new AbortController().signal)).rejects.toThrow('archive_too_large');
  });
});
