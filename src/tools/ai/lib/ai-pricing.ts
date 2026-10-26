export type PricingCurrency = 'USD' | 'CNY';

export interface PriceTier {
  maxInputTokens: number | null;
  input: number;
  output: number;
}

export interface ModelPrice {
  currency: PricingCurrency;
  sourceUrl: string;
  scope: string;
  note?: string;
  tiers: PriceTier[];
  // Announced future rates, selected by the estimate date, never by request volume.
  scheduled?: { from: string; tiers: PriceTier[] };
}

export const PRICING_UPDATED_AT = '2026-10-26';
export const MILLION_TOKENS = 1_000_000;

const SOURCES = {
  openai: 'https://developers.openai.com/api/docs/models/',
  anthropic: 'https://platform.claude.com/docs/en/about-claude/pricing',
  google: 'https://ai.google.dev/gemini-api/docs/pricing',
  aliyun: 'https://help.aliyun.com/zh/model-studio/model-pricing',
  deepseek: 'https://api-docs.deepseek.com/quick_start/pricing/',
  glm: 'https://docs.z.ai/guides/overview/pricing',
  kimi: 'https://platform.kimi.ai/',
  doubao: 'https://docs.volcengine.com/docs/ark/model-pricing?lang=zh',
  baidu: 'https://cloud.baidu.com/doc/qianfan/s/wmh4sv6ya',
  minimax: 'https://platform.minimax.io/docs/pricing/overview',
  xai: 'https://docs.x.ai/developers/pricing',
};

function tier(
  input: number,
  output: number,
  maxInputTokens: number | null = null,
): PriceTier {
  return { input, output, maxInputTokens };
}

function price(
  sourceUrl: string,
  currency: PricingCurrency,
  scope: string,
  tiers: PriceTier[],
  note?: string,
): ModelPrice {
  return { sourceUrl, currency, scope, tiers, note };
}

function openai(
  id: string,
  input: number,
  output: number,
  longContext = false,
): ModelPrice {
  return price(
    SOURCES.openai + id,
    'USD',
    'Standard · 全球',
    longContext
      ? [tier(input, output, 272_000), tier(input * 2, output * 1.5)]
      : [tier(input, output)],
    longContext
      ? '单次输入超过 272K 时，整次请求使用长上下文价格。'
      : undefined,
  );
}

// Text input cache misses and billed text output only. Prices are per 1M tokens.
// Missing official prices are deliberately absent, never represented as zero.
export const MODEL_PRICES: Readonly<Record<string, ModelPrice>> = {
  'gpt-6.1-sol': openai('gpt-6.1-sol', 2, 10, true),
  'gpt-6-sol': openai('gpt-6-sol', 2, 10, true),
  'gpt-6-astra': openai('gpt-6-astra', 10, 50, true),
  'gpt-6-luna': openai('gpt-6-luna', 0.1, 0.5, true),
  'gpt-5': openai('gpt-5', 1.25, 10),
  'gpt-4.1': openai('gpt-4.1', 2, 8),
  'gpt-4o': openai('gpt-4o', 2.5, 10),
  'gpt-4o-mini': openai('gpt-4o-mini', 0.15, 0.6),
  'claude-fable-5-1': price(SOURCES.anthropic, 'USD', 'Claude API · 标准', [
    tier(10, 50),
  ]),
  'claude-opus-5-5': price(SOURCES.anthropic, 'USD', 'Claude API · 标准', [
    tier(4, 20),
  ]),
  'claude-sonnet-5-5': price(SOURCES.anthropic, 'USD', 'Claude API · 标准', [
    tier(2, 10),
  ]),
  'claude-haiku-5-5': price(SOURCES.anthropic, 'USD', 'Claude API · 标准', [
    tier(0.1, 0.5, 100_000),
    tier(0.5, 2.5),
  ]),
  'gemini-4-argon': {
    ...price(
      SOURCES.google,
      'USD',
      'Gemini API · 付费 Standard',
      [tier(2, 10)],
      '2026-12-01 起输入 / 输出恢复为 $4 / $20。',
    ),
    scheduled: { from: '2026-12-01', tiers: [tier(4, 20)] },
  },
  'gemini-3.8-flash': {
    ...price(
      SOURCES.google,
      'USD',
      'Gemini API · 付费 Standard',
      [tier(0.75, 3.75)],
      '2027-01-01 起输入 / 输出恢复为 $1.5 / $7.5。',
    ),
    scheduled: { from: '2027-01-01', tiers: [tier(1.5, 7.5)] },
  },
  'gemini-3.5-flash-lite': price(
    SOURCES.google,
    'USD',
    'Gemini API · 付费 Standard',
    [tier(0.3, 2.5)],
  ),
  'qwen3.8-max': price(SOURCES.aliyun, 'CNY', '中国内地 · 北京 · 刊例价', [
    tier(12, 36, 1_000_000),
  ]),
  'qwen3.7-plus': price(
    SOURCES.aliyun,
    'CNY',
    '中国内地 · 北京 · 刊例价',
    [tier(2, 8, 256_000), tier(6, 24, 1_000_000)],
    '未计限时八折活动；可用自定义报价估算实际合同价格。',
  ),
  'qwen3.8-flash': price(SOURCES.aliyun, 'CNY', '中国内地 · 北京 · 刊例价', [
    tier(0.8, 2.7, 1_000_000),
  ]),
  'qwen3-coder-flash': price(
    SOURCES.aliyun,
    'CNY',
    '中国内地 · 北京 · 刊例价',
    [
      tier(1, 4, 32_000),
      tier(1.5, 6, 128_000),
      tier(2.5, 10, 256_000),
      tier(5, 25, 1_000_000),
    ],
  ),
  'deepseek-flash': price(
    SOURCES.deepseek,
    'USD',
    'DeepSeek API · 高峰时段',
    [tier(0.3, 1.2)],
    '按未命中缓存、高峰价格计算；非高峰价格为此处的 50%。',
  ),
  'deepseek-v4-pro': price(
    SOURCES.deepseek,
    'USD',
    'DeepSeek API · 高峰时段',
    [tier(1.32, 3.96)],
    '按未命中缓存、高峰价格计算；非高峰价格为此处的 50%。',
  ),
  'glm-5.3': price(
    SOURCES.glm,
    'USD',
    'Z.AI 国际站 · 标准',
    [tier(1.4, 4.4)],
    '国际站报价，与 BigModel 国内站分别计费。',
  ),
  'glm-5.3-flash': price(
    SOURCES.glm,
    'USD',
    'Z.AI 国际站 · 标准',
    [tier(0.15, 0.5)],
    '国际站报价，与 BigModel 国内站分别计费。',
  ),
  'glm-5.3-flashx': price(
    SOURCES.glm,
    'USD',
    'Z.AI 国际站 · 标准',
    [tier(0.37, 1.25)],
    '国际站报价，与 BigModel 国内站分别计费。',
  ),
  'kimi-k3.1-pro': price(
    SOURCES.kimi,
    'USD',
    'Kimi 国际站 · 标准',
    [tier(2, 10)],
    '不包含自动缓存写入等附加费用。',
  ),
  'kimi-k3': price(
    SOURCES.kimi,
    'USD',
    'Kimi 国际站 · 标准',
    [tier(3, 15)],
    '不包含自动缓存写入等附加费用。',
  ),
  'doubao-seed-2-1-pro-260628': price(
    SOURCES.doubao,
    'CNY',
    '火山方舟 · 在线推理',
    [tier(6, 30, 1_024_000)],
  ),
  'doubao-seed-2-1-turbo-260628': price(
    SOURCES.doubao,
    'CNY',
    '火山方舟 · 在线推理',
    [tier(3, 15, 256_000)],
  ),
  'doubao-seed-evolving': price(SOURCES.doubao, 'CNY', '火山方舟 · 在线推理', [
    tier(6, 30, 1_024_000),
  ]),
  'ernie-5.1': price(SOURCES.baidu, 'CNY', '百度千帆 · 在线推理', [
    tier(4, 18, 32_000),
    tier(6, 22, 128_000),
  ]),
  'ernie-5.0': price(SOURCES.baidu, 'CNY', '百度千帆 · 在线推理', [
    tier(6, 24, 32_000),
    tier(10, 40, 128_000),
  ]),
  'MiniMax-M3.1-Flash': price(
    SOURCES.minimax,
    'USD',
    'MiniMax 国际站 · Standard',
    [tier(0.15, 0.6)],
  ),
  'MiniMax-M3': price(
    SOURCES.minimax,
    'USD',
    'MiniMax 国际站 · Standard',
    [tier(0.3, 1.2, 512_000), tier(0.6, 2.4)],
    '512K 以内使用官方永久五折价。',
  ),
  'grok-4.7': price(
    SOURCES.xai,
    'USD',
    'xAI · 全球标准 API',
    [tier(2, 6, 199_999), tier(4, 12)],
    '单次输入达到 200K 时，整次请求使用长上下文价格。',
  ),
};

export const MANUAL_PRICE_REASONS: Readonly<Record<string, string>> = {
  'kimi-k2.7-code': '官方价格页未展示可核对的该型号报价，请填写账号实际单价。',
  'llama-4-maverick':
    '开放权重模型没有统一托管 API 单价，请填写所用服务商报价。',
  'llama-4-scout': '开放权重模型没有统一托管 API 单价，请填写所用服务商报价。',
};
