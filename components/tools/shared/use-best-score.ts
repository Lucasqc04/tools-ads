'use client';

import { useCallback, useEffect, useState } from 'react';

/** Personal best kept only in this browser. Storage can be blocked, so every access is optional. */
export const useBestScore = (key: string, isBetter: (next: number, best: number) => boolean) => {
  const [best, setBest] = useState<number | null>(null);

  useEffect(() => {
    try {
      const stored = Number(window.localStorage.getItem(key));
      setBest(stored > 0 ? stored : null);
    } catch {
      setBest(null);
    }
  }, [key]);

  const submit = useCallback(
    (score: number): boolean => {
      if (best !== null && !isBetter(score, best)) return false;
      setBest(score);
      try {
        window.localStorage.setItem(key, String(score));
      } catch {
        // The score still shows during this visit.
      }
      return true;
    },
    [best, isBetter, key],
  );

  return { best, submit };
};
