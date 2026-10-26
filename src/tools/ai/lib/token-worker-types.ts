import type { TokenCountResult } from './token-counter.ts';
import type { TokenEncoding } from './token-models.ts';

export interface TokenCountRequest {
  id: number;
  text: string;
  encoding: TokenEncoding;
  includePreview: boolean;
}

export type TokenCountResponse =
  | { id: number; result: TokenCountResult }
  | { id: number; error: string };
