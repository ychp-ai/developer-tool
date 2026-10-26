import {
  MANUAL_PRICE_REASONS,
  MILLION_TOKENS,
  MODEL_PRICES,
  PRICING_UPDATED_AT,
} from './ai-pricing.ts';
import type { ModelPrice, PriceTier, PricingCurrency } from './ai-pricing.ts';

export interface TokenUsage {
  input: number;
  output: number;
  requests: number;
}

export interface CustomPrice {
  input: number;
  output: number;
  currency: PricingCurrency;
}

export type CostEstimate =
  | { status: 'unavailable'; reason: string }
  | {
      status: 'ready';
      inputCost: number;
      outputCost: number;
      totalCost: number;
      perRequest: number;
      rate: PriceTier;
      originalCurrency: PricingCurrency;
      isCustom: boolean;
    };

export function parseTokenQuantity(raw: string, minimum = 0): number | null {
  if (!/^\d+$/.test(raw.trim())) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) && value >= minimum ? value : null;
}

export function parsePrice(raw: string, allowZero = true): number | null {
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw.trim())) return null;
  const value = Number(raw);
  return Number.isFinite(value) && (allowZero ? value >= 0 : value > 0)
    ? value
    : null;
}

export function isPricingDateValid(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < PRICING_UPDATED_AT)
    return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
}

export function getPriceTier(
  price: ModelPrice,
  input: number,
  date: string,
): PriceTier | undefined {
  const tiers =
    price.scheduled && date >= price.scheduled.from
      ? price.scheduled.tiers
      : price.tiers;
  return tiers.find(
    (tier) => tier.maxInputTokens === null || input <= tier.maxInputTokens,
  );
}

export function estimateCost(
  modelId: string,
  usage: TokenUsage,
  currency: PricingCurrency,
  usdToCny: number | null,
  date: string,
  custom?: CustomPrice,
): CostEstimate {
  const unavailable = (reason: string): CostEstimate => ({
    status: 'unavailable',
    reason,
  });
  if (
    ![usage.input, usage.output, usage.requests].every(Number.isSafeInteger) ||
    usage.input < 0 ||
    usage.output < 0 ||
    usage.requests < 1
  ) {
    return unavailable('请填写有效的 Token 数量和调用次数。');
  }
  if (!isPricingDateValid(date))
    return unavailable(`费用日期不能早于 ${PRICING_UPDATED_AT}。`);
  const price = MODEL_PRICES[modelId];
  if (!custom && !price)
    return unavailable(MANUAL_PRICE_REASONS[modelId] ?? '暂无可核实的报价。');
  const rate = custom
    ? { ...custom, maxInputTokens: null }
    : getPriceTier(price, usage.input, date);
  if (!rate)
    return unavailable(
      '单次输入超出已核实的价格档位，请调整用量或填写实际报价。',
    );
  if (
    ![rate.input, rate.output].every(
      (value) => Number.isFinite(value) && value >= 0,
    )
  ) {
    return unavailable('请填写有效的自定义单价。');
  }
  const originalCurrency = custom?.currency ?? price.currency;
  let multiplier = 1;
  if (originalCurrency !== currency) {
    if (usdToCny === null || !Number.isFinite(usdToCny) || usdToCny <= 0) {
      return unavailable('跨币种换算需要有效汇率。');
    }
    multiplier = originalCurrency === 'USD' ? usdToCny : 1 / usdToCny;
  }
  const inputCost =
    (usage.input / MILLION_TOKENS) * rate.input * usage.requests * multiplier;
  const outputCost =
    (usage.output / MILLION_TOKENS) * rate.output * usage.requests * multiplier;
  const totalCost = inputCost + outputCost;
  if (![inputCost, outputCost, totalCost].every(Number.isFinite))
    return unavailable('计算结果过大，请减小用量或单价。');
  return {
    status: 'ready',
    inputCost,
    outputCost,
    totalCost,
    perRequest: totalCost / usage.requests,
    rate,
    originalCurrency,
    isCustom: !!custom,
  };
}

export function compareCosts(
  left: number | null,
  right: number | null,
  descending: boolean,
): number {
  // Missing quotes always stay below valid estimates, including descending order.
  if (left === null) return right === null ? 0 : 1;
  if (right === null) return -1;
  return descending ? right - left : left - right;
}

export function formatCost(value: number): string {
  if (value === 0) return '0.00';
  if (value < 0.000001) return value.toExponential(2);
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: value < 0.01 ? 8 : value < 1 ? 6 : 4,
  });
}
