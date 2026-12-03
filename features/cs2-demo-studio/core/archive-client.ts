import type { Cs2DemoArchiveWorkerResponse } from './types';

export interface Cs2DemoArchiveJob {
  promise: Promise<File[]>;
  cancel: () => void;
}

export const createCs2DemoArchiveJob = (
  file: File,
  onProgress: (progress: number) => void,
): Cs2DemoArchiveJob => {
  const worker = new Worker(new URL('./demo-archive.worker.ts', import.meta.url), { type: 'module' });
  let settled = false;
  let rejectPromise: (error: Error) => void = () => undefined;

  const finish = () => {
    if (settled) return;
    settled = true;
    worker.terminate();
  };

  const promise = new Promise<File[]>((resolve, reject) => {
    rejectPromise = reject;
    worker.onmessage = (event: MessageEvent<Cs2DemoArchiveWorkerResponse>) => {
      const response = event.data;
      if (response.type === 'progress') {
        onProgress(response.progress);
      } else if (response.type === 'complete') {
        finish();
        resolve(response.files);
      } else {
        finish();
        reject(new Error(response.code));
      }
    };
    worker.onerror = () => {
      finish();
      reject(new Error('processing_failed'));
    };
    worker.postMessage({ file });
  });

  return {
    promise,
    cancel: () => {
      if (settled) return;
      finish();
      rejectPromise(new Error('cancelled'));
    },
  };
};
