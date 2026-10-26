import { test } from 'node:test';
import assert from 'node:assert/strict';

import { TOKEN_MODELS } from '../src/tools/ai/lib/token-models.ts';
import {
  MANUAL_PRICE_REASONS,
  MODEL_PRICES,
  PRICING_UPDATED_AT,
} from '../src/tools/ai/lib/ai-pricing.ts';
import {
  compareCosts,
  estimateCost,
  formatCost,
  getPriceTier,
  isPricingDateValid,
  parsePrice,
  parseTokenQuantity,
} from '../src/tools/ai/lib/ai-cost.ts';

const DATE = '2026-10-26';
const usage = { input: 1000, output: 500, requests: 1000 };
const estimate = (id, options = {}) =>
  estimateCost(
    id,
    options.usage ?? usage,
    options.currency ?? 'USD',
    options.fx === undefined ? 7.2 : options.fx,
    options.date ?? DATE,
    options.custom,
  );
const closeTo = (actual, expected) =>
  assert(Math.abs(actual - expected) < 1e-10, `${actual} != ${expected}`);

test('every shared model has either verified pricing or an explicit manual-quote reason', () => {
  const ids = TOKEN_MODELS.map((model) => model.id).sort();
  assert.deepEqual(
    [...Object.keys(MODEL_PRICES), ...Object.keys(MANUAL_PRICE_REASONS)].sort(),
    ids,
  );
  for (const price of Object.values(MODEL_PRICES)) {
    assert(['USD', 'CNY'].includes(price.currency));
    assert.equal(new URL(price.sourceUrl).protocol, 'https:');
    assert(price.scope);
    for (const tiers of [
      price.tiers,
      ...(price.scheduled ? [price.scheduled.tiers] : []),
    ]) {
      assert(tiers.length);
      let previous = -1;
      for (const tier of tiers) {
        assert(tier.input >= 0 && Number.isFinite(tier.input));
        assert(tier.output >= 0 && Number.isFinite(tier.output));
        const cap = tier.maxInputTokens ?? Infinity;
        assert(cap > previous);
        previous = cap;
      }
    }
  }
});

test('quantities reject blank, partial, decimal, exponent, negative and unsafe inputs', () => {
  for (const raw of [
    '',
    ' ',
    '-1',
    '1.5',
    '1e3',
    '100x',
    '1,000',
    'Infinity',
    '9007199254740992',
  ])
    assert.equal(parseTokenQuantity(raw), null);
  assert.equal(parseTokenQuantity('0'), 0);
  assert.equal(parseTokenQuantity(' 1000 '), 1000);
  assert.equal(parseTokenQuantity('0', 1), null);
  for (const raw of ['', '-1', '1e3', '1USD', 'Infinity'])
    assert.equal(parsePrice(raw), null);
  assert.equal(parsePrice('.15'), 0.15);
  assert.equal(parsePrice('0'), 0);
  assert.equal(parsePrice('0', false), null);
  assert.equal(parsePrice('7.2', false), 7.2);
});

test('per-million rates multiply by request count once, without turning total usage into a long-context request', () => {
  const result = estimate('gpt-6-sol');
  assert.equal(result.status, 'ready');
  closeTo(result.inputCost, 2);
  closeTo(result.outputCost, 5);
  closeTo(result.totalCost, 7);
  closeTo(result.perRequest, 0.007);
  assert.equal(result.rate.input, 2);
  const zero = estimate('gpt-6-sol', {
    usage: { input: 0, output: 0, requests: 10 },
  });
  assert.equal(zero.totalCost, 0);
  assert.equal(formatCost(zero.totalCost), '0.00');
  assert.notEqual(formatCost(0.00000001), '0.00');
});

test('CNY and USD retain their original rates and convert exactly once in either direction', () => {
  const yuan = estimate('qwen3.8-max', { currency: 'CNY' });
  closeTo(yuan.totalCost, 30);
  assert.equal(yuan.originalCurrency, 'CNY');
  closeTo(estimate('qwen3.8-max').totalCost, 30 / 7.2);
  closeTo(estimate('gpt-6-sol', { currency: 'CNY' }).totalCost, 7 * 7.2);
  assert.equal(
    estimate('qwen3.8-max', { currency: 'CNY', fx: null }).status,
    'ready',
  );
  assert.equal(estimate('qwen3.8-max', { fx: null }).status, 'unavailable');
  assert.equal(
    estimate('gpt-6-sol', { currency: 'CNY', fx: 0 }).status,
    'unavailable',
  );
});

test('long-context boundaries apply the chosen rate to the whole request', () => {
  for (const [id, boundary, low, high] of [
    ['gpt-6-sol', 272000, 2, 4],
    ['claude-haiku-5-5', 100000, 0.1, 0.5],
    ['qwen3.7-plus', 256000, 2, 6],
    ['qwen3-coder-flash', 32000, 1, 1.5],
    ['ernie-5.1', 32000, 4, 6],
    ['MiniMax-M3', 512000, 0.3, 0.6],
    ['grok-4.7', 199999, 2, 4],
  ]) {
    assert.equal(getPriceTier(MODEL_PRICES[id], boundary, DATE).input, low);
    assert.equal(
      getPriceTier(MODEL_PRICES[id], boundary + 1, DATE).input,
      high,
    );
  }
  const result = estimate('gpt-6-sol', {
    usage: { input: 272001, output: 1000, requests: 1 },
  });
  closeTo(result.inputCost, (272001 / 1e6) * 4);
  closeTo(result.outputCost, (1000 / 1e6) * 15);
  assert.equal(
    estimate('ernie-5.1', { usage: { ...usage, input: 128001 } }).status,
    'unavailable',
  );
});

test('published scheduled rates change on the effective date and invalid historical dates are rejected', () => {
  for (const [id, before, after, low, high] of [
    ['gemini-4-argon', '2026-11-30', '2026-12-01', 2, 4],
    ['gemini-3.8-flash', '2026-12-31', '2027-01-01', 0.75, 1.5],
  ]) {
    assert.equal(estimate(id, { date: before }).rate.input, low);
    assert.equal(estimate(id, { date: after }).rate.input, high);
  }
  assert(isPricingDateValid(PRICING_UPDATED_AT));
  for (const date of [
    '',
    '2026-02-30',
    '2027-02-30',
    '2026-13-01',
    '2026-10-25',
  ]) {
    assert.equal(isPricingDateValid(date), false);
    assert.equal(estimate('gpt-6-sol', { date }).status, 'unavailable');
  }
});

test('missing quotes never become free, while explicit zero and manual prices are supported', () => {
  for (const id of Object.keys(MANUAL_PRICE_REASONS))
    assert.equal(estimate(id).status, 'unavailable');
  const result = estimate('llama-4-scout', {
    custom: { input: 1, output: 2, currency: 'CNY' },
    currency: 'CNY',
  });
  assert.equal(result.status, 'ready');
  assert.equal(result.isCustom, true);
  closeTo(result.totalCost, 2);
  assert.equal(
    estimate('llama-4-scout', {
      custom: { input: 0, output: 0, currency: 'USD' },
    }).totalCost,
    0,
  );
  assert.equal(
    estimate('gpt-6-sol', { custom: { input: -1, output: 1, currency: 'USD' } })
      .status,
    'unavailable',
  );
  assert.equal(
    estimate('gpt-6-sol', {
      custom: { input: Infinity, output: 1, currency: 'USD' },
    }).status,
    'unavailable',
  );
});

test('invalid calculations do not leak NaN or Infinity, and missing costs stay last in both sort orders', () => {
  assert.equal(
    estimate('gpt-6-sol', { usage: { ...usage, input: NaN } }).status,
    'unavailable',
  );
  assert.equal(
    estimate('gpt-6-sol', { usage: { ...usage, requests: 0 } }).status,
    'unavailable',
  );
  assert.equal(
    estimate('gpt-6-sol', {
      custom: { input: 1e308, output: 1e308, currency: 'USD' },
      usage: { input: 1e12, output: 1e12, requests: 1e12 },
    }).status,
    'unavailable',
  );
  const values = [3, null, 0, 2, null];
  assert.deepEqual(
    [...values].sort((a, b) => compareCosts(a, b, false)),
    [0, 2, 3, null, null],
  );
  assert.deepEqual(
    [...values].sort((a, b) => compareCosts(a, b, true)),
    [3, 2, 0, null, null],
  );
});
