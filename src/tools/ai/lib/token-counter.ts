import { Tiktoken } from 'js-tiktoken/lite';
import o200kBase from 'js-tiktoken/ranks/o200k_base';
import cl100kBase from 'js-tiktoken/ranks/cl100k_base';

import type { TokenEncoding } from './token-models.ts';

export const TOKEN_PREVIEW_LIMIT = 200;

export interface TokenPreviewGroup {
  ids: number[];
  text: string;
  start: number;
  end: number;
}

export interface TokenCountResult {
  tokenCount: number;
  charCount: number;
  tokensPerChar: number;
  preview: TokenPreviewGroup[];
  previewTokenCount: number;
}

const tokenizers = new Map<TokenEncoding, Tiktoken>();

function getTokenizer(encoding: TokenEncoding): Tiktoken {
  let tokenizer = tokenizers.get(encoding);
  if (!tokenizer) {
    tokenizer = new Tiktoken(
      encoding === 'o200k_base' ? o200kBase : cl100kBase,
    );
    tokenizers.set(encoding, tokenizer);
  }
  return tokenizer;
}

function createTokenPreview(
  tokenizer: Tiktoken,
  tokens: number[],
): TokenPreviewGroup[] {
  const preview: TokenPreviewGroup[] = [];
  let pending: number[] = [];
  let start = 0;
  for (
    let index = 0;
    index < Math.min(tokens.length, TOKEN_PREVIEW_LIMIT);
    index++
  ) {
    pending.push(tokens[index]);
    const text = tokenizer.decode(pending);
    // A token can end midway through a UTF-8 character. Round-trip only when
    // decoding produced U+FFFD, distinguishing real replacement characters from
    // incomplete byte sequences without depending on tokenizer internals.
    if (text.includes('\uFFFD')) {
      const encoded = tokenizer.encode(text, [], []);
      if (
        encoded.length !== pending.length ||
        encoded.some((id, i) => id !== pending[i])
      )
        continue;
    }
    preview.push({ ids: pending, text, start, end: index + 1 });
    start = index + 1;
    pending = [];
  }
  // Drop an unfinished character at the preview boundary; counting still uses
  // the complete token array, including the hidden tail.
  return preview;
}

export function countTextTokens(
  text: string,
  encoding: TokenEncoding,
  includePreview: boolean,
): TokenCountResult {
  if (text.length === 0) {
    return {
      tokenCount: 0,
      charCount: 0,
      tokensPerChar: 0,
      preview: [],
      previewTokenCount: 0,
    };
  }
  const tokenizer = getTokenizer(encoding);
  // Treat markers such as <|endoftext|> as user text, not control tokens.
  const tokens = tokenizer.encode(text, [], []);
  const charCount = Array.from(text).length;
  const preview = includePreview ? createTokenPreview(tokenizer, tokens) : [];
  return {
    tokenCount: tokens.length,
    charCount,
    tokensPerChar: tokens.length / charCount,
    preview,
    previewTokenCount: preview.at(-1)?.end ?? 0,
  };
}
