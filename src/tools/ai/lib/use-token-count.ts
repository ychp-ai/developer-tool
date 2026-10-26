import { useEffect, useRef, useState } from 'react';

import type { TokenCountResult } from './token-counter.ts';
import type { TokenEncoding } from './token-models.ts';
import type {
  TokenCountRequest,
  TokenCountResponse,
} from './token-worker-types.ts';

interface CompletedCalculation {
  text: string;
  encoding: TokenEncoding;
  includePreview: boolean;
  attempt: number;
  result: TokenCountResult | null;
  error: string | null;
}

interface UseTokenCountResult {
  result: TokenCountResult | null;
  error: string | null;
  isCalculating: boolean;
  retry: () => void;
}

const EMPTY_RESULT: TokenCountResult = {
  tokenCount: 0,
  charCount: 0,
  tokensPerChar: 0,
  preview: [],
  previewTokenCount: 0,
};

export function useTokenCount(
  text: string,
  encoding: TokenEncoding,
  includePreview: boolean,
): UseTokenCountResult {
  const workerRef = useRef<Worker | null>(null);
  const requestIdRef = useRef(0);
  const [attempt, setAttempt] = useState(0);
  const [completed, setCompleted] = useState<CompletedCalculation | null>(null);

  useEffect(
    () => () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    },
    [],
  );

  useEffect(() => {
    if (text.length === 0) return;
    let isActive = true;
    const id = ++requestIdRef.current;
    const handleComplete = (
      result: TokenCountResult | null,
      error: string | null,
    ) => {
      if (isActive)
        setCompleted({
          text,
          encoding,
          includePreview,
          attempt,
          result,
          error,
        });
    };
    const timeout = window.setTimeout(() => {
      try {
        const worker =
          workerRef.current ??
          new Worker(new URL('./token-counter.worker.ts', import.meta.url), {
            type: 'module',
          });
        workerRef.current = worker;
        worker.onmessage = (event: MessageEvent<TokenCountResponse>) => {
          if (event.data.id !== id) return;
          if ('result' in event.data) handleComplete(event.data.result, null);
          else handleComplete(null, event.data.error);
        };
        worker.onerror = () => {
          worker.terminate();
          workerRef.current = null;
          handleComplete(null, '分词器加载失败，请重试。');
        };
        const request: TokenCountRequest = {
          id,
          text,
          encoding,
          includePreview,
        };
        worker.postMessage(request);
      } catch {
        handleComplete(null, '无法启动后台计算，请检查浏览器设置后重试。');
      }
    }, 200);
    return () => {
      isActive = false;
      window.clearTimeout(timeout);
    };
  }, [text, encoding, includePreview, attempt]);

  const isCurrent =
    completed?.text === text &&
    completed.encoding === encoding &&
    completed.includePreview === includePreview &&
    completed.attempt === attempt;
  const isEmpty = text.length === 0;
  return {
    result: isEmpty ? EMPTY_RESULT : isCurrent ? completed.result : null,
    error: !isEmpty && isCurrent ? completed.error : null,
    isCalculating: !isEmpty && !isCurrent,
    retry: () => setAttempt((value) => value + 1),
  };
}
