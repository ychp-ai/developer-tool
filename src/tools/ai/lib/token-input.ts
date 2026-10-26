import { DEFAULT_MODEL_ID, TOKEN_MODELS } from './token-models.ts';

export const TOKEN_STORAGE_KEY = 'token-calculator-cache';

export interface TokenInputCache {
  input: string;
  variableValues: Record<string, string>;
  selectedModelId: string;
  enableCache: boolean;
}

// Support both Chinese and Latin names without interpreting arbitrary regexes.
const VARIABLE_PATTERN = /\{([\p{L}_][\p{L}\p{N}_]*)\}/gu;

export function extractVariables(text: string): string[] {
  return [
    ...new Set(
      Array.from(text.matchAll(VARIABLE_PATTERN), (match) => match[1]),
    ),
  ];
}

export function replaceVariables(
  text: string,
  variables: Record<string, string>,
): string {
  // A single callback pass keeps $&, $1 and nested placeholders literal.
  return text.replace(VARIABLE_PATTERN, (placeholder, name: string) =>
    Object.hasOwn(variables, name) ? variables[name] : placeholder,
  );
}

export function parseTokenInputCache(raw: string | null): TokenInputCache {
  const fallback: TokenInputCache = {
    input: '',
    variableValues: {},
    selectedModelId: DEFAULT_MODEL_ID,
    enableCache: false,
  };
  try {
    const data: unknown = raw ? JSON.parse(raw) : null;
    if (
      !data ||
      typeof data !== 'object' ||
      !('enableCache' in data) ||
      data.enableCache !== true
    ) {
      return fallback;
    }
    const values = 'variableValues' in data ? data.variableValues : null;
    return {
      input:
        'input' in data && typeof data.input === 'string' ? data.input : '',
      variableValues:
        values && typeof values === 'object' && !Array.isArray(values)
          ? Object.fromEntries(
              Object.entries(values).filter(
                ([, value]) => typeof value === 'string',
              ),
            )
          : {},
      selectedModelId:
        'selectedModelId' in data &&
        TOKEN_MODELS.some((model) => model.id === data.selectedModelId)
          ? (data.selectedModelId as string)
          : DEFAULT_MODEL_ID,
      enableCache: true,
    };
  } catch {
    return fallback;
  }
}

export function loadTokenInputCache(): TokenInputCache {
  try {
    return parseTokenInputCache(localStorage.getItem(TOKEN_STORAGE_KEY));
  } catch {
    return parseTokenInputCache(null);
  }
}
