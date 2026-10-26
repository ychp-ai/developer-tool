export type TokenEncoding = 'o200k_base' | 'cl100k_base';

export interface TokenModel {
  id: string;
  name: string;
  provider: string;
  encoding: TokenEncoding;
  accuracy: 'exact' | 'estimate';
  description: string;
  sourceUrl: string;
}

interface ModelDefinition {
  id: string;
  name: string;
  description: string;
  encoding?: TokenEncoding;
}

interface ModelProvider {
  name: string;
  sourceUrl: string;
  models: ModelDefinition[];
}

// Model availability and tokenizer support are separate. Only explicitly mapped
// models in the installed js-tiktoken version get an exact plain-text count.
export const MODEL_CATALOG_UPDATED_AT = '2026-10-26';
export const DEFAULT_MODEL_ID = 'gpt-6.1-sol';

const MODEL_PROVIDERS: ModelProvider[] = [
  {
    name: 'OpenAI',
    sourceUrl: 'https://developers.openai.com/api/docs/models',
    models: [
      { id: 'gpt-6.1-sol', name: 'GPT-6.1 Sol', description: '通用与编程' },
      { id: 'gpt-6-astra', name: 'GPT-6 Astra', description: '复杂任务与推理' },
      { id: 'gpt-6-luna', name: 'GPT-6 Luna', description: '轻量任务' },
      {
        id: 'gpt-5',
        name: 'GPT-5',
        description: '既有模型 · 本地分词',
        encoding: 'o200k_base',
      },
      {
        id: 'gpt-4.1',
        name: 'GPT-4.1',
        description: '既有模型 · 本地分词',
        encoding: 'o200k_base',
      },
      {
        id: 'gpt-4o',
        name: 'GPT-4o',
        description: '既有模型 · 本地分词',
        encoding: 'o200k_base',
      },
      {
        id: 'gpt-4o-mini',
        name: 'GPT-4o Mini',
        description: '既有模型 · 本地分词',
        encoding: 'o200k_base',
      },
      {
        id: 'gpt-4',
        name: 'GPT-4',
        description: '历史模型 · 本地分词',
        encoding: 'cl100k_base',
      },
      {
        id: 'gpt-3.5-turbo',
        name: 'GPT-3.5 Turbo',
        description: '历史模型 · 本地分词',
        encoding: 'cl100k_base',
      },
    ],
  },
  {
    name: 'Anthropic',
    sourceUrl: 'https://platform.claude.com/docs/en/models/overview',
    models: [
      {
        id: 'claude-fable-5-1',
        name: 'Claude Fable 5.1',
        description: '复杂推理',
      },
      {
        id: 'claude-opus-5-5',
        name: 'Claude Opus 5.5',
        description: '复杂任务',
      },
      {
        id: 'claude-sonnet-5-5',
        name: 'Claude Sonnet 5.5',
        description: '通用与编程',
      },
      {
        id: 'claude-haiku-5-5',
        name: 'Claude Haiku 5.5',
        description: '轻量任务',
      },
    ],
  },
  {
    name: 'Google',
    sourceUrl: 'https://ai.google.dev/gemini-api/docs/models',
    models: [
      {
        id: 'gemini-4-argon',
        name: 'Gemini 4 Argon',
        description: '多模态与推理',
      },
      {
        id: 'gemini-3.8-flash',
        name: 'Gemini 3.8 Flash',
        description: '通用任务',
      },
      {
        id: 'gemini-3.5-flash-lite',
        name: 'Gemini 3.5 Flash-Lite',
        description: '轻量任务',
      },
    ],
  },
  {
    name: '阿里云',
    sourceUrl:
      'https://help.aliyun.com/zh/model-studio/model-list-text-generation',
    models: [
      {
        id: 'qwen3.8-max',
        name: 'Qwen3.8 Max',
        description: '通义千问 · 复杂任务',
      },
      {
        id: 'qwen3.7-plus',
        name: 'Qwen3.7 Plus',
        description: '通义千问 · 通用任务',
      },
      {
        id: 'qwen3.8-flash',
        name: 'Qwen3.8 Flash',
        description: '通义千问 · 轻量任务',
      },
      {
        id: 'qwen3-coder-flash',
        name: 'Qwen3 Coder Flash',
        description: '通义千问 · 代码任务',
      },
    ],
  },
  {
    name: 'DeepSeek',
    sourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing/',
    models: [
      {
        id: 'deepseek-flash',
        name: 'DeepSeek V4.1 Flash',
        description: '深度求索 · 通用任务',
      },
      {
        id: 'deepseek-v4-pro',
        name: 'DeepSeek V4 Pro',
        description: '深度求索 · 复杂任务',
      },
    ],
  },
  {
    name: '智谱 AI',
    sourceUrl: 'https://docs.bigmodel.cn/cn/guide/start/model-overview',
    models: [
      { id: 'glm-5.3', name: 'GLM-5.3', description: '推理与编程' },
      {
        id: 'glm-5.3-flash',
        name: 'GLM-5.3 Flash',
        description: '多模态与编程',
      },
      { id: 'glm-5.3-flashx', name: 'GLM-5.3 FlashX', description: '高速版本' },
    ],
  },
  {
    name: '月之暗面',
    sourceUrl: 'https://platform.kimi.ai/docs/models',
    models: [
      { id: 'kimi-k3.1-pro', name: 'Kimi K3.1 Pro', description: '通用与推理' },
      { id: 'kimi-k3', name: 'Kimi K3', description: '通用任务' },
      { id: 'kimi-k2.7-code', name: 'Kimi K2.7 Code', description: '代码任务' },
    ],
  },
  {
    name: '字节跳动',
    sourceUrl:
      'https://console.volcengine.com/ark/region%3Acn-beijing/docs/model-release-announcement',
    models: [
      {
        id: 'doubao-seed-2-1-pro-260628',
        name: '豆包 Seed 2.1 Pro',
        description: '通用与推理',
      },
      {
        id: 'doubao-seed-2-1-turbo-260628',
        name: '豆包 Seed 2.1 Turbo',
        description: '轻量任务',
      },
      {
        id: 'doubao-seed-evolving',
        name: '豆包 Seed Evolving',
        description: '持续演进版本',
      },
    ],
  },
  {
    name: '百度',
    sourceUrl: 'https://cloud.baidu.com/doc/qianfan-api/s/Dmba8k71y',
    models: [
      { id: 'ernie-5.1', name: 'ERNIE 5.1', description: '文心 · 通用任务' },
      { id: 'ernie-5.0', name: 'ERNIE 5.0', description: '文心 · 多模态' },
    ],
  },
  {
    name: 'MiniMax',
    sourceUrl: 'https://platform.minimax.io/docs/guides/models-intro',
    models: [
      {
        id: 'MiniMax-M3.1-Flash',
        name: 'MiniMax M3.1 Flash',
        description: '通用与编程',
      },
      { id: 'MiniMax-M3', name: 'MiniMax M3', description: '复杂任务' },
    ],
  },
  {
    name: 'xAI',
    sourceUrl: 'https://docs.x.ai/developers/grok-4-7',
    models: [{ id: 'grok-4.7', name: 'Grok 4.7', description: '通用与推理' }],
  },
  {
    name: 'Meta',
    sourceUrl: 'https://ai.meta.com/llama/get-started/',
    models: [
      {
        id: 'llama-4-maverick',
        name: 'Llama 4 Maverick',
        description: '开放权重 · 参考模型',
      },
      {
        id: 'llama-4-scout',
        name: 'Llama 4 Scout',
        description: '开放权重 · 参考模型',
      },
    ],
  },
  {
    name: '零一万物',
    sourceUrl: 'https://www.01.ai/cn1',
    models: [
      {
        id: 'yi-lightning',
        name: 'Yi Lightning',
        description: '既有模型 · 参考估算',
      },
    ],
  },
];

export const TOKEN_MODELS: TokenModel[] = MODEL_PROVIDERS.flatMap((provider) =>
  provider.models.map((model) => ({
    ...model,
    provider: provider.name,
    sourceUrl: provider.sourceUrl,
    encoding: model.encoding ?? 'o200k_base',
    accuracy: model.encoding ? 'exact' : 'estimate',
  })),
);

export const TOKEN_PROVIDERS = MODEL_PROVIDERS.map((provider) => provider.name);

export function filterTokenModels(
  provider: string,
  query: string,
): TokenModel[] {
  const keywords = query
    .trim()
    .toLocaleLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  return TOKEN_MODELS.filter((model) => {
    if (provider !== '全部' && model.provider !== provider) return false;
    const searchableText =
      `${model.id} ${model.name} ${model.provider} ${model.description}`.toLocaleLowerCase();
    return keywords.every((keyword) => searchableText.includes(keyword));
  });
}
