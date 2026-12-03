/// <reference lib="webworker" />

import { extractCs2DemoArchive } from './archive';
import { getCs2DemoSourceKind } from './validation';
import type { Cs2DemoArchiveWorkerResponse } from './types';

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<{ file: File }>) => void) | null;
  postMessage: (message: Cs2DemoArchiveWorkerResponse) => void;
};

scope.onmessage = async (event) => {
  const { file } = event.data;
  const kind = getCs2DemoSourceKind(file.name);
  if (!kind || kind === 'demo') {
    scope.postMessage({ type: 'error', code: 'invalid_archive' });
    return;
  }

  const controller = new AbortController();
  try {
    const files = await extractCs2DemoArchive(
      file,
      kind,
      (progress) => scope.postMessage({ type: 'progress', progress }),
      controller.signal,
    );
    scope.postMessage({ type: 'complete', files });
  } catch (error) {
    const code = error instanceof Error ? error.message : 'invalid_archive';
    if (code === 'cancelled') return;
    if (code === 'archive_too_large' || code === 'empty_archive' || code === 'decompression_unavailable') {
      scope.postMessage({ type: 'error', code });
      return;
    }
    scope.postMessage({ type: 'error', code: 'invalid_archive' });
  }
};
