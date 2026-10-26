import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getEncodingNameForModel } from 'js-tiktoken/lite';

import {
  countTextTokens,
  TOKEN_PREVIEW_LIMIT,
} from '../src/tools/ai/lib/token-counter.ts';
import {
  extractVariables,
  replaceVariables,
  parseTokenInputCache,
} from '../src/tools/ai/lib/token-input.ts';
import {
  DEFAULT_MODEL_ID,
  TOKEN_MODELS,
  TOKEN_PROVIDERS,
  filterTokenModels,
} from '../src/tools/ai/lib/token-models.ts';

for (const encoding of ['cl100k_base', 'o200k_base']) {
  test(`${encoding}: empty text, whitespace and literal control markers`, () => {
    assert.equal(countTextTokens('', encoding, true).tokenCount, 0);
    assert.equal(countTextTokens('hello world', encoding, true).tokenCount, 2);
    for (const text of [
      ' ',
      '\n\t  ',
      '<|endoftext|>',
      '<|fim_prefix|>hello',
    ]) {
      const result = countTextTokens(text, encoding, true);
      assert(result.tokenCount > 0);
      assert.equal(result.charCount, [...text].length);
      assert.equal(result.preview.map((group) => group.text).join(''), text);
      assert.equal(result.previewTokenCount, result.tokenCount);
    }
  });

  test(`${encoding}: Unicode previews reconstruct the original without broken bytes`, () => {
    for (const text of [
      '你好世界！',
      '𠮷野家 👨‍👩‍👧‍👦 café é',
      '🌈🚀💻',
      '� and � emoji 🫠',
    ]) {
      const result = countTextTokens(text, encoding, true);
      assert.equal(result.charCount, [...text].length);
      assert.equal(result.preview.map((group) => group.text).join(''), text);
      assert.equal(
        result.preview.flatMap((group) => group.ids).length,
        result.tokenCount,
      );
      assert.equal(result.previewTokenCount, result.tokenCount);
    }
  });

  test(`${encoding}: preview limits do not truncate the count`, () => {
    const text = '中文与 Emoji 🚀🌈 hello world!\n'.repeat(300);
    const full = countTextTokens(text, encoding, true);
    const hidden = countTextTokens(text, encoding, false);
    assert(full.tokenCount > TOKEN_PREVIEW_LIMIT);
    assert(full.previewTokenCount <= TOKEN_PREVIEW_LIMIT);
    const previewText = full.preview.map((group) => group.text).join('');
    assert(text.startsWith(previewText));
    assert(!previewText.includes('�'));
    assert.equal(full.tokenCount, hidden.tokenCount);
    assert.equal(full.charCount, hidden.charCount);
    assert.deepEqual(hidden.preview, []);
    assert.equal(hidden.previewTokenCount, 0);
  });
}

test('Chinese and Latin variables are unique, literal and replaced in one pass', () => {
  assert.deepEqual(
    extractVariables('{角色} {name} {角色} {_id2} {bad-name} {123}'),
    ['角色', 'name', '_id2'],
  );
  assert.equal(
    replaceVariables('{first} {second} {missing}', {
      first: '$& $1 {second}',
      second: 'value',
    }),
    '$& $1 {second} value {missing}',
  );
  assert.equal(
    replaceVariables('{角色} {角色}', { 角色: '顾问' }),
    '顾问 顾问',
  );
  assert.equal(
    replaceVariables('{constructor} {toString} {__proto__}', {}),
    '{constructor} {toString} {__proto__}',
  );
  assert.equal(
    replaceVariables('{__proto__}', JSON.parse('{"__proto__":"literal"}')),
    'literal',
  );
});

test('opt-in cache tolerates invalid data and restores old cache format', () => {
  for (const raw of [
    null,
    '{invalid',
    'null',
    '42',
    '[]',
    '{"enableCache":"true"}',
    '{"enableCache":false,"input":"private"}',
  ]) {
    const cached = parseTokenInputCache(raw);
    assert.equal(cached.input, '');
    assert.equal(cached.enableCache, false);
  }
  const restored = parseTokenInputCache(
    JSON.stringify({
      enableCache: true,
      input: 'hello {name}',
      variableValues: { name: 'Alice', bad: 42, nested: {} },
    }),
  );
  assert.equal(restored.input, 'hello {name}');
  assert.deepEqual(restored.variableValues, { name: 'Alice' });
  assert.equal(restored.selectedModelId, DEFAULT_MODEL_ID);
  const invalid = parseTokenInputCache(
    '{"enableCache":true,"input":42,"variableValues":[],"selectedModelId":"removed"}',
  );
  assert.equal(invalid.input, '');
  assert.deepEqual(invalid.variableValues, {});
  assert.equal(invalid.selectedModelId, DEFAULT_MODEL_ID);
  assert.equal(
    parseTokenInputCache('{"enableCache":true,"selectedModelId":"gpt-4o"}')
      .selectedModelId,
    'gpt-4o',
  );
});

test('retired model selections fall back without losing cached input or variables', () => {
  for (const selectedModelId of ['gpt-4', 'gpt-3.5-turbo', 'yi-lightning']) {
    assert(!TOKEN_MODELS.some((model) => model.id === selectedModelId));
    assert.equal(
      filterTokenModels('全部', selectedModelId).some(
        (model) => model.id === selectedModelId,
      ),
      false,
    );
    const restored = parseTokenInputCache(
      JSON.stringify({
        enableCache: true,
        input: '你好 {角色}',
        variableValues: { 角色: '开发者' },
        selectedModelId,
      }),
    );
    assert.deepEqual(restored, {
      enableCache: true,
      input: '你好 {角色}',
      variableValues: { 角色: '开发者' },
      selectedModelId: DEFAULT_MODEL_ID,
    });
  }
  assert(!TOKEN_PROVIDERS.includes('零一万物'));
});

test('catalog has unique IDs, documented sources and verified local tokenizer mappings', () => {
  assert.equal(
    new Set(TOKEN_MODELS.map((model) => model.id)).size,
    TOKEN_MODELS.length,
  );
  assert(TOKEN_MODELS.some((model) => model.id === DEFAULT_MODEL_ID));
  assert.equal(
    new Set(TOKEN_MODELS.map((model) => model.provider)).size,
    TOKEN_PROVIDERS.length,
  );
  for (const model of TOKEN_MODELS) {
    assert(new URL(model.sourceUrl).protocol === 'https:');
    if (model.accuracy === 'exact') {
      assert.equal(model.provider, 'OpenAI');
      assert.equal(getEncodingNameForModel(model.id), model.encoding);
    }
  }
  assert(
    TOKEN_MODELS.filter((model) => model.id.startsWith('gpt-6')).every(
      (model) => model.accuracy === 'estimate',
    ),
  );
});

test('model search combines provider, names, IDs and Chinese descriptions', () => {
  assert(
    filterTokenModels('全部', ' CLAUDE  SONNET ').every((model) =>
      model.id.includes('sonnet'),
    ),
  );
  assert.equal(filterTokenModels('Anthropic', 'gpt').length, 0);
  assert(filterTokenModels('全部', '通义千问').length > 0);
  assert.equal(
    filterTokenModels('全部', 'kimi-k3.1-pro')[0].name,
    'Kimi K3.1 Pro',
  );
  assert.equal(filterTokenModels('全部', 'nonexistent-123').length, 0);
});
