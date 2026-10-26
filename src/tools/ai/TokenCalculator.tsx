import { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Info,
  Search,
  Sparkles,
  Trash2,
  Variable,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ToolPageHeader } from '@/components/tool/ToolPageHeader';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { CopyButton } from '@/components/tool/CopyButton';
import { cn } from '@/lib/utils';
import {
  filterTokenModels,
  MODEL_CATALOG_UPDATED_AT,
  TOKEN_MODELS,
  TOKEN_PROVIDERS,
} from './lib/token-models';
import {
  extractVariables,
  loadTokenInputCache,
  replaceVariables,
  TOKEN_STORAGE_KEY,
} from './lib/token-input';
import { useTokenCount } from './lib/use-token-count';

const COLORS = [
  'bg-sky-100 dark:bg-sky-900/50',
  'bg-emerald-100 dark:bg-emerald-900/50',
  'bg-amber-100 dark:bg-amber-900/50',
  'bg-violet-100 dark:bg-violet-900/50',
  'bg-rose-100 dark:bg-rose-900/50',
];
const COLLAPSED_MODEL_COUNT = 6;
const TEXT_PREVIEW_LIMIT = 3000;

export function TokenCalculator() {
  const [cachedData] = useState(loadTokenInputCache);
  const [input, setInput] = useState(cachedData.input);
  const [selectedModelId, setSelectedModelId] = useState(
    cachedData.selectedModelId,
  );
  const [selectedProvider, setSelectedProvider] = useState('全部');
  const [modelQuery, setModelQuery] = useState('');
  const [showAllModels, setShowAllModels] = useState(false);
  const [variableValues, setVariableValues] = useState<Record<string, string>>(
    cachedData.variableValues,
  );
  const [showVisualization, setShowVisualization] = useState(true);
  const [enableCache, setEnableCache] = useState(cachedData.enableCache);
  const [cacheError, setCacheError] = useState<string | null>(null);

  const selectedModel =
    TOKEN_MODELS.find((model) => model.id === selectedModelId) ??
    TOKEN_MODELS[0];
  const variables = useMemo(() => extractVariables(input), [input]);
  const finalText = useMemo(
    () => replaceVariables(input, variableValues),
    [input, variableValues],
  );
  const filteredModels = useMemo(
    () => filterTokenModels(selectedProvider, modelQuery),
    [selectedProvider, modelQuery],
  );
  const hasModelFilter =
    selectedProvider !== '全部' || modelQuery.trim().length > 0;
  const displayedModels =
    showAllModels || hasModelFilter
      ? filteredModels
      : filteredModels.slice(0, COLLAPSED_MODEL_COUNT);
  const { result, error, isCalculating, retry } = useTokenCount(
    finalText,
    selectedModel.encoding,
    showVisualization,
  );
  const isEstimate = selectedModel.accuracy === 'estimate';

  useEffect(() => {
    if (!enableCache) return;
    const timeout = window.setTimeout(() => {
      try {
        localStorage.setItem(
          TOKEN_STORAGE_KEY,
          JSON.stringify({
            input,
            variableValues,
            selectedModelId,
            enableCache: true,
          }),
        );
        setCacheError(null);
      } catch {
        setCacheError('浏览器无法保存输入，当前内容仍可继续计算。');
      }
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [input, variableValues, selectedModelId, enableCache]);

  const handleToggleCache = (enabled: boolean) => {
    setEnableCache(enabled);
    setCacheError(null);
    if (!enabled) {
      try {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      } catch {
        setCacheError(
          '无法清除已保存的输入，请在浏览器设置中清除此站点的数据。',
        );
      }
    }
  };

  const handleClearInput = () => {
    setInput('');
    setVariableValues({});
  };

  const handleFillDemo = () => {
    setInput(
      '你是一位 {角色}，请为 {name} 制定一份关于 {topic} 的学习计划。\n\n要求：\n1. 适合 {level} 水平\n2. 给出可操作的步骤和示例\n3. 用中文回答，保留必要的 English 术语 🚀',
    );
    setVariableValues({
      角色: 'AI 技术顾问',
      name: '张三',
      topic: '大语言模型应用开发',
      level: '中级',
    });
  };

  return (
    <div className="space-y-6">
      <ToolPageHeader
        icon={<Calculator className="h-8 w-8" />}
        title="Token 计算器"
        description={`本地计算文本 Token，支持变量填充与 ${TOKEN_PROVIDERS.length} 家厂商的 ${TOKEN_MODELS.length} 个模型`}
      />
      <Card>
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center justify-between gap-3">
            <span>选择模型</span>
            <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
              模型目录核对于 {MODEL_CATALOG_UPDATED_AT}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <Input
              aria-label="搜索模型"
              placeholder="搜索模型名称、厂商或模型 ID，例如 Claude、通义千问…"
              value={modelQuery}
              onChange={(event) => setModelQuery(event.target.value)}
              className="pl-9"
            />
          </div>
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="按厂商筛选"
          >
            {['全部', ...TOKEN_PROVIDERS].map((provider) => (
              <button
                key={provider}
                type="button"
                aria-pressed={selectedProvider === provider}
                onClick={() => setSelectedProvider(provider)}
                className={cn(
                  'rounded-full px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500',
                  selectedProvider === provider
                    ? 'bg-sky-600 text-white dark:bg-sky-500'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700',
                )}
              >
                {provider}
              </button>
            ))}
          </div>
          <div
            id="token-model-list"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
            role="group"
            aria-label="模型列表"
          >
            {displayedModels.map((model) => (
              <button
                key={model.id}
                type="button"
                aria-pressed={selectedModelId === model.id}
                onClick={() => setSelectedModelId(model.id)}
                className={cn(
                  'min-w-0 rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500',
                  selectedModelId === model.id
                    ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/30'
                    : 'border-slate-200 bg-white hover:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-sky-700',
                )}
              >
                <span className="flex items-start justify-between gap-2 font-semibold text-slate-800 dark:text-slate-100">
                  <span className="break-words">{model.name}</span>
                  {selectedModelId === model.id && (
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400"
                      aria-hidden="true"
                    />
                  )}
                </span>
                <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                  {model.description}
                </span>
                <span className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{model.provider}</span>
                  <span
                    className={
                      model.accuracy === 'exact'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }
                  >
                    {model.accuracy === 'exact' ? '本地分词' : '参考估算'}
                  </span>
                </span>
              </button>
            ))}
          </div>
          {filteredModels.length === 0 && (
            <p
              className="py-4 text-center text-sm text-slate-500 dark:text-slate-400"
              role="status"
            >
              没有匹配的模型，请调整关键词或厂商筛选。
            </p>
          )}
          {!hasModelFilter && filteredModels.length > COLLAPSED_MODEL_COUNT && (
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => setShowAllModels((value) => !value)}
              aria-expanded={showAllModels}
              aria-controls="token-model-list"
            >
              {showAllModels ? (
                <ChevronUp className="mr-2 h-4 w-4" />
              ) : (
                <ChevronDown className="mr-2 h-4 w-4" />
              )}
              {showAllModels
                ? '收起模型'
                : `查看全部 ${filteredModels.length} 个模型`}
            </Button>
          )}
          <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                当前模型：<strong>{selectedModel.name}</strong> ·{' '}
                {isEstimate ? '参考估算' : '本地分词'}
              </span>
              <a
                href={selectedModel.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sky-700 underline-offset-4 hover:underline dark:text-sky-400"
              >
                厂商模型文档{' '}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
            <p className="mt-2 text-xs leading-5">
              {isEstimate
                ? `尚未接入此模型的官方分词器，使用 ${selectedModel.encoding} 作为统一参考；估算可能与实际用量有较大差异。使用相同参考分词器的模型结果相同。`
                : `使用 ${selectedModel.encoding} 分词器统计纯文本。`}{' '}
              仅计算下方文本，不含消息格式、工具定义、图片或推理
              Token；实际用量以厂商返回为准。
            </p>
          </div>
        </CardContent>
      </Card>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center justify-between gap-3">
              <label htmlFor="token-input" className="flex items-center gap-2">
                <Variable className="h-5 w-5 text-sky-500" />
                输入文本
              </label>
              <span className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleFillDemo}>
                  <Sparkles className="mr-1 h-4 w-4" />
                  示例
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearInput}
                  disabled={!input}
                >
                  <Trash2 className="mr-1 h-4 w-4" />
                  清空
                </Button>
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              id="token-input"
              aria-describedby="token-input-help"
              placeholder={
                '粘贴或输入文本，自动计算 Token。\n\n也可以使用变量，例如：\n你是 {角色}，请向 {name} 介绍大语言模型。'
              }
              value={input}
              onChange={(event) => setInput(event.target.value)}
              className="min-h-[260px] resize-y font-mono text-sm"
            />
            <p
              id="token-input-help"
              className="text-xs leading-5 text-slate-500 dark:text-slate-400"
            >
              文本仅在浏览器内处理。支持 {'{变量名}'}
              ；未填写的变量保留原样，空格与换行参与计数。
            </p>
            <div className="flex items-center gap-2">
              <Switch
                id="token-remember"
                checked={enableCache}
                onCheckedChange={handleToggleCache}
              />
              <label
                htmlFor="token-remember"
                className="text-sm text-slate-600 dark:text-slate-300"
              >
                记住输入和模型（保存在此浏览器）
              </label>
            </div>
            {cacheError && (
              <p
                role="alert"
                className="text-sm text-amber-700 dark:text-amber-400"
              >
                {cacheError}
              </p>
            )}
            {variables.length > 0 && (
              <div className="space-y-3 rounded-lg bg-slate-50 p-4 dark:bg-slate-800/50">
                <h2 className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  变量填充 · {variables.length} 个
                </h2>
                {variables.map((name) => (
                  <div key={name} className="space-y-1.5">
                    <label
                      htmlFor={`token-variable-${name}`}
                      className="block break-all font-mono text-xs text-sky-700 dark:text-sky-400"
                    >
                      {'{'}
                      {name}
                      {'}'}
                    </label>
                    <Input
                      id={`token-variable-${name}`}
                      placeholder={`输入 ${name} 的值`}
                      value={
                        Object.hasOwn(variableValues, name)
                          ? variableValues[name]
                          : ''
                      }
                      onChange={(event) => {
                        const value = event.target.value;
                        setVariableValues((previous) => {
                          const next = { ...previous };
                          if (value === '') delete next[name];
                          else
                            Object.defineProperty(next, name, {
                              value,
                              enumerable: true,
                              configurable: true,
                              writable: true,
                            });
                          return next;
                        });
                      }}
                    />
                  </div>
                ))}
              </div>
            )}
            {finalText !== input && (
              <details className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                <summary className="cursor-pointer text-sm font-medium text-slate-700 dark:text-slate-200">
                  查看填充后的文本
                </summary>
                <div className="mt-3 flex justify-end">
                  <CopyButton text={finalText} />
                </div>
                <pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap break-all font-mono text-xs text-slate-600 dark:text-slate-300">
                  {finalText.slice(0, TEXT_PREVIEW_LIMIT)}
                </pre>
                {finalText.length > TEXT_PREVIEW_LIMIT && (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    预览已截取，复制与计数仍使用完整文本。
                  </p>
                )}
              </details>
            )}
          </CardContent>
        </Card>
        <Card className="min-w-0 border-sky-200 bg-sky-50/50 dark:border-sky-900 dark:bg-sky-950/20">
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center justify-between gap-3">
              <span>计算结果</span>
              <span className="text-sm font-normal text-sky-700 dark:text-sky-300">
                {isEstimate ? '参考估算' : '纯文本分词'}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              role="status"
              aria-live="polite"
              className="text-sm text-slate-600 dark:text-slate-400"
            >
              {isCalculating
                ? '正在计算，首次加载分词器可能需要几秒…'
                : error
                  ? '暂时无法计算'
                  : finalText.length === 0
                    ? '输入文本后自动计算'
                    : '计算完成'}
            </div>
            {error && (
              <div
                role="alert"
                className="flex flex-wrap items-center gap-2 text-sm text-red-700 dark:text-red-400"
              >
                {error}
                <Button variant="outline" size="sm" onClick={retry}>
                  重试
                </Button>
              </div>
            )}
            <dl className="grid grid-cols-3 gap-2" aria-busy={isCalculating}>
              <div className="rounded-xl bg-white p-3 text-center dark:bg-slate-900">
                <dt className="text-xs text-slate-500 dark:text-slate-400">
                  {isEstimate ? '估算 Token' : 'Token 数量'}
                </dt>
                <dd
                  className="mt-2 break-all text-2xl font-bold tabular-nums text-sky-700 dark:text-sky-400"
                  data-testid="token-count"
                >
                  {result
                    ? `${isEstimate && result.tokenCount > 0 ? '≈ ' : ''}${result.tokenCount.toLocaleString()}`
                    : '—'}
                </dd>
              </div>
              <div className="rounded-xl bg-white p-3 text-center dark:bg-slate-900">
                <dt className="text-xs text-slate-500 dark:text-slate-400">
                  字符数
                </dt>
                <dd
                  className="mt-2 break-all text-2xl font-bold tabular-nums text-blue-700 dark:text-blue-400"
                  data-testid="character-count"
                >
                  {result?.charCount.toLocaleString() ?? '—'}
                </dd>
              </div>
              <div className="rounded-xl bg-white p-3 text-center dark:bg-slate-900">
                <dt className="text-xs text-slate-500 dark:text-slate-400">
                  Token / 字符
                </dt>
                <dd className="mt-2 text-2xl font-bold tabular-nums text-indigo-700 dark:text-indigo-400">
                  {result?.charCount ? result.tokensPerChar.toFixed(2) : '—'}
                </dd>
              </div>
            </dl>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              字符数按 Unicode 码点统计，包含空白；组合 Emoji 可能包含多个码点。
            </p>
            <div className="flex items-center gap-2">
              <Switch
                id="token-visualization"
                checked={showVisualization}
                onCheckedChange={setShowVisualization}
              />
              <label
                htmlFor="token-visualization"
                className="text-sm text-slate-700 dark:text-slate-200"
              >
                Token 可视化
              </label>
            </div>
            {showVisualization && result && result.preview.length > 0 && (
              <div className="space-y-3">
                <div
                  className="max-h-80 overflow-y-auto rounded-lg bg-white p-3 font-mono text-sm dark:bg-slate-900"
                  data-testid="token-preview"
                >
                  <div className="flex flex-wrap gap-1">
                    {result.preview.map((group, index) => (
                      <span
                        key={group.start}
                        className={cn(
                          'max-w-full whitespace-pre-wrap break-all rounded px-1.5 py-1 text-slate-800 dark:text-slate-200',
                          COLORS[index % COLORS.length],
                        )}
                        title={`Token ${group.start + 1}${group.end > group.start + 1 ? `–${group.end}` : ''} · ID: ${group.ids.join(', ')}`}
                      >
                        {group.text
                          .replace(/ /g, '·')
                          .replace(/\n/g, '↵\n')
                          .replace(/\t/g, '⇥')}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                  显示前 {result.previewTokenCount.toLocaleString()} /{' '}
                  {result.tokenCount.toLocaleString()} 个 Token，最多预览 200
                  个，计数包含全文。为完整显示字符，跨 Token
                  的字节片段会合并着色。· 表示空格，↵ 表示换行，⇥ 表示制表符。
                  {isEstimate && ' 此处展示参考分词器的拆分方式。'}
                </p>
              </div>
            )}
            <details className="border-t border-sky-100 pt-3 text-sm text-slate-600 dark:border-sky-900 dark:text-slate-400">
              <summary className="cursor-pointer">
                <Info className="mr-1 inline h-4 w-4" />
                如何理解结果
              </summary>
              <p className="mt-2 leading-6">
                Token
                是模型处理文本的单位。语言、标点和分词器都会影响结果，不能用固定的字数比例准确换算。模型目录是人工核对的快照；历史和参考模型不代表当前
                API 一定可用。
              </p>
            </details>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
