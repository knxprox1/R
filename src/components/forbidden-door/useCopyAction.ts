/**
 * Shared safe clipboard copy hook with unmount timer cleanup and iframe fallback.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

export function useCopyAction(resetMs: number = 1600) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const copyText = useCallback(
    (id: string, rawText: string) => {
      const clean = rawText.replace(/^«|»$/g, '');

      const markCopied = () => {
        setCopiedId(id);
        if (typeof window !== 'undefined') {
          if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
          }
          timerRef.current = window.setTimeout(() => {
            setCopiedId((prev) => (prev === id ? null : prev));
          }, resetMs);
        }
      };

      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        markCopied();
        void navigator.clipboard.writeText(clean).catch(() => {
          fallbackExecCopy(clean);
        });
        return;
      }

      fallbackExecCopy(clean);
      markCopied();
    },
    [resetMs]
  );

  return { copiedId, copyText };
}

function fallbackExecCopy(text: string): void {
  if (typeof document === 'undefined' || !document.body) return;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand?.('copy');
    document.body.removeChild(textarea);
  } catch {
    // Silent fallback when clipboard APIs are fully disabled in test/headless frames
  }
}
