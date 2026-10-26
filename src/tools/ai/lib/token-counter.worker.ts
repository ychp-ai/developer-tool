import { countTextTokens } from './token-counter.ts';
import type {
  TokenCountRequest,
  TokenCountResponse,
} from './token-worker-types.ts';

self.onmessage = (event: MessageEvent<TokenCountRequest>) => {
  const { id, text, encoding, includePreview } = event.data;
  let response: TokenCountResponse;
  try {
    response = { id, result: countTextTokens(text, encoding, includePreview) };
  } catch {
    response = { id, error: '计算失败，请重试或缩短输入文本。' };
  }
  self.postMessage(response);
};
