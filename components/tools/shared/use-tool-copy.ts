'use client';

import { useCallback, useRef, useState } from 'react';
import { trackEvent, type ToolId } from '@/lib/analytics';
import type { AppLocale } from '@/lib/i18n/config';

/** Copy + feedback + analytics for tools whose result is a piece of text. */
export const useToolCopy = (tool: ToolId, locale: AppLocale) => {
  const [copiedId, setCopiedId] = useState('');
  const [copyFailed, setCopyFailed] = useState(false);
  const started = useRef(false);
  const completed = useRef(false);

  const markStarted = useCallback(() => {
    if (started.current) return;
    started.current = true;
    trackEvent('tool_started', { tool, locale });
  }, [locale, tool]);

  const copy = useCallback(
    async (value: string, id: string, field = 'result') => {
      if (!value) return;
      markStarted();
      try {
        await navigator.clipboard.writeText(value);
        setCopyFailed(false);
        setCopiedId(id);
        window.setTimeout(() => setCopiedId((current) => (current === id ? '' : current)), 1800);
        trackEvent('result_copied', { tool, locale, field });
        if (!completed.current) {
          completed.current = true;
          trackEvent('tool_completed', { tool, locale, field });
        }
      } catch {
        setCopyFailed(true);
        trackEvent('tool_error', { tool, locale, error_type: 'processing_failed', action: 'copy' });
      }
    },
    [locale, markStarted, tool],
  );

  return { copiedId, copyFailed, copy, markStarted };
};
