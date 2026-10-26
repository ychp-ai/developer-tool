import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Calculator,
  Check,
  ChevronDown,
  ExternalLink,
  Search,
  Trash2,
} from 'lucide-react';

import { ToolPageHeader } from '@/components/tool/ToolPageHeader';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import {
  filterTokenModels,
  TOKEN_MODELS,
  TOKEN_PROVIDERS,
} from './lib/token-models';
import {
  MANUAL_PRICE_REASONS,
  MODEL_PRICES,
  PRICING_UPDATED_AT,
} from './lib/ai-pricing';
import type { PricingCurrency } from './lib/ai-pricing';
import {
  compareCosts,
  estimateCost,
  formatCost,
  isPricingDateValid,
  parsePrice,
  parseTokenQuantity,
} from './lib/ai-cost';
import type { CostEstimate, CustomPrice } from './lib/ai-cost';

interface QuoteDraft {
  input: string;
  output: string;
  currency: PricingCurrency;
}

type SortField = 'name' | 'inputCost' | 'outputCost' | 'totalCost';

const DEFAULT_MODELS = ['gpt-6.1-sol', 'claude-sonnet-5-5', 'deepseek-flash'];
const SORT_COLUMNS: { key: SortField; label: string }[] = [
  { key: 'name', label: '模型 / 单价' },
  { key: 'inputCost', label: '输入成本' },
  { key: 'outputCost', label: '输出成本' },
  { key: 'totalCost', label: '总成本' },
];

function getToday(): string {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

export function AIPriceCalculator() {
  const [inputTokens, setInputTokens] = useState('1000');
  const [outputTokens, setOutputTokens] = useState('500');
  const [requests, setRequests] = useState('1000');
  const [selectedModels, setSelectedModels] = useState(DEFAULT_MODELS);
  const [currency, setCurrency] = useState<PricingCurrency>('USD');
  const [exchangeRate, setExchangeRate] = useState('7.2');
  const [estimateDate, setEstimateDate] = useState(getToday);
  const [provider, setProvider] = useState('全部');
  const [query, setQuery] = useState('');
  const [showAllModels, setShowAllModels] = useState(false);
  const [sortField, setSortField] = useState<SortField>('totalCost');
  const [isDescending, setIsDescending] = useState(false);
  const [quotes, setQuotes] = useState<Partial<Record<string, QuoteDraft>>>({});

  const input = parseTokenQuantity(inputTokens);
  const output = parseTokenQuantity(outputTokens);
  const requestCount = parseTokenQuantity(requests, 1);
  const usdToCny = parsePrice(exchangeRate, false);
  const hasValidDate = isPricingDateValid(estimateDate);
  const hasValidUsage =
    input !== null && output !== null && requestCount !== null;
  const filteredModels = useMemo(
    () => filterTokenModels(provider, query),
    [provider, query],
  );
  const hasFilter = provider !== '全部' || query.trim().length > 0;
  const visibleModels =
    hasFilter || showAllModels ? filteredModels : filteredModels.slice(0, 6);
  const selectedCatalog = TOKEN_MODELS.filter((model) =>
    selectedModels.includes(model.id),
  );

  const results = selectedCatalog
    .map((model) => {
      const draft = quotes[model.id];
      let custom: CustomPrice | undefined;
      let estimate: CostEstimate;
      if (draft) {
        const customInput = parsePrice(draft.input);
        const customOutput = parsePrice(draft.output);
        if (customInput !== null && customOutput !== null) {
          custom = {
            input: customInput,
            output: customOutput,
            currency: draft.currency,
          };
        }
      }
      if (!hasValidUsage || !hasValidDate) {
        estimate = { status: 'unavailable', reason: '请先修正用量或日期。' };
      } else if (draft && !custom) {
        estimate = {
          status: 'unavailable',
          reason: '请填写完整、有效的自定义单价。',
        };
      } else {
        estimate = estimateCost(
          model.id,
          { input, output, requests: requestCount },
          currency,
          usdToCny,
          estimateDate,
          custom,
        );
      }
      return { model, estimate };
    })
    .sort((left, right) => {
      if (sortField === 'name')
        return (
          (isDescending ? -1 : 1) *
          left.model.name.localeCompare(right.model.name)
        );
      return compareCosts(
        left.estimate.status === 'ready' ? left.estimate[sortField] : null,
        right.estimate.status === 'ready' ? right.estimate[sortField] : null,
        isDescending,
      );
    });
  const validEstimates = results.flatMap(({ estimate }) =>
    estimate.status === 'ready' ? [estimate] : [],
  );
  const minimum = validEstimates.length
    ? Math.min(...validEstimates.map((estimate) => estimate.totalCost))
    : null;
  const maximum = validEstimates.length
    ? Math.max(...validEstimates.map((estimate) => estimate.totalCost))
    : null;
  const symbol = currency === 'CNY' ? '¥' : '$';

  const handleToggleModel = (id: string) => {
    setSelectedModels((current) =>
      current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id],
    );
  };
  const handleSort = (field: SortField) => {
    setIsDescending(sortField === field ? !isDescending : false);
    setSortField(field);
  };
  const handleQuoteChange = (id: string, patch: Partial<QuoteDraft>) => {
    setQuotes((current) => ({
      ...current,
      [id]: {
        input: '',
        output: '',
        currency: MODEL_PRICES[id]?.currency ?? 'USD',
        ...current[id],
        ...patch,
      },
    }));
  };
  const handleClearQuote = (id: string) => {
    setQuotes((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <ToolPageHeader
        icon={<Calculator className="h-6 w-6" />}
        title="AI 价格计算器"
        description="按真实计费币种和输入档位，比较文本 API 调用成本。"
      />
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span>
          {TOKEN_PROVIDERS.length} 家厂商 · {TOKEN_MODELS.length} 个模型
        </span>
        <span>
          {Object.keys(MODEL_PRICES).length} 个官方报价 ·{' '}
          {Object.keys(MANUAL_PRICE_REASONS).length} 个需填写报价
        </span>
        <span>价格核对：{PRICING_UPDATED_AT}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Card className="p-5 sm:p-6">
          <h2 className="mb-5 font-semibold">用量与币种</h2>
          <div className="space-y-4">
            {[
              {
                id: 'price-input',
                label: '单次输入 Token',
                value: inputTokens,
                set: setInputTokens,
                invalid: input === null,
              },
              {
                id: 'price-output',
                label: '单次输出 Token（含计费推理）',
                value: outputTokens,
                set: setOutputTokens,
                invalid: output === null,
              },
              {
                id: 'price-requests',
                label: '调用次数',
                value: requests,
                set: setRequests,
                invalid: requestCount === null,
              },
            ].map((field) => (
              <div key={field.id} className="space-y-1.5">
                <label className="text-sm font-medium" htmlFor={field.id}>
                  {field.label}
                </label>
                <Input
                  id={field.id}
                  inputMode="numeric"
                  value={field.value}
                  onChange={(event) => field.set(event.target.value)}
                  aria-invalid={field.invalid}
                  aria-describedby={
                    field.invalid ? 'price-usage-error' : undefined
                  }
                />
              </div>
            ))}
            {!hasValidUsage && (
              <p
                id="price-usage-error"
                role="alert"
                className="text-sm text-destructive"
              >
                Token
                数须为非负安全整数，调用次数须为正安全整数；不支持小数或科学计数法。
              </p>
            )}
            <p className="text-xs leading-relaxed text-muted-foreground">
              档位按每次请求的输入量选择。输出请包含厂商计费的思考 / 推理
              Token。
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-sm font-medium" htmlFor="price-currency">
                  展示币种
                </label>
                <Select
                  value={currency}
                  onValueChange={(value) =>
                    setCurrency(value as PricingCurrency)
                  }
                >
                  <SelectTrigger id="price-currency">
                    <SelectValue>{currency}</SelectValue>
                  </SelectTrigger>
                  <SelectContent className="min-w-40">
                    <SelectItem value="USD">USD 美元</SelectItem>
                    <SelectItem value="CNY">CNY 人民币</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium" htmlFor="price-exchange">
                  1 USD = CNY
                </label>
                <Input
                  id="price-exchange"
                  inputMode="decimal"
                  value={exchangeRate}
                  onChange={(event) => setExchangeRate(event.target.value)}
                  aria-invalid={usdToCny === null}
                  aria-describedby="price-exchange-note"
                />
              </div>
            </div>
            <p
              id="price-exchange-note"
              className={cn(
                'text-xs',
                usdToCny === null
                  ? 'text-destructive'
                  : 'text-muted-foreground',
              )}
            >
              {usdToCny === null
                ? '汇率须大于 0；跨币种结果暂不可计算。'
                : '7.2 是可编辑的示例汇率，并非实时报价。原币种相同的费用不换算。'}
            </p>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="price-date">
                费用日期
              </label>
              <Input
                id="price-date"
                type="date"
                min={PRICING_UPDATED_AT}
                value={estimateDate}
                onChange={(event) => setEstimateDate(event.target.value)}
                aria-invalid={!hasValidDate}
                aria-describedby="price-date-note"
              />
              <p
                id="price-date-note"
                className={cn(
                  'text-xs',
                  hasValidDate ? 'text-muted-foreground' : 'text-destructive',
                )}
              >
                {hasValidDate
                  ? '应用已公布的调价日期；其他价格仍以核对日快照为准。'
                  : `请选择 ${PRICING_UPDATED_AT} 或之后的有效日期。`}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setInputTokens('1000');
                setOutputTokens('500');
                setRequests('1000');
              }}
            >
              恢复示例用量
            </Button>
          </div>
        </Card>

        <Card className="min-w-0 p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">选择对比模型</h2>
            <span className="text-sm text-muted-foreground">
              已选 {selectedModels.length} / {TOKEN_MODELS.length}
            </span>
          </div>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground"
              />
              <Input
                aria-label="搜索模型"
                placeholder="搜索名称、厂商或模型 ID"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={provider} onValueChange={setProvider}>
              <SelectTrigger aria-label="筛选厂商" className="sm:w-40">
                <SelectValue>
                  {provider === '全部' ? '全部厂商' : provider}
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="end" className="min-w-52">
                <SelectItem value="全部">全部厂商</SelectItem>
                <SelectSeparator />
                <SelectGroup>
                  <SelectLabel>厂商 · {TOKEN_PROVIDERS.length}</SelectLabel>
                  {TOKEN_PROVIDERS.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 2xl:grid-cols-3">
            {visibleModels.map((model) => {
              const isSelected = selectedModels.includes(model.id);
              return (
                <button
                  key={model.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleToggleModel(model.id)}
                  className={cn(
                    'min-w-0 rounded-lg border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isSelected
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:bg-muted/50',
                  )}
                >
                  <span className="flex items-start justify-between gap-2 text-sm font-medium">
                    <span>{model.name}</span>
                    {isSelected && (
                      <Check
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      />
                    )}
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {model.provider} ·{' '}
                    {MODEL_PRICES[model.id]?.currency ?? '需填写报价'}
                  </span>
                </button>
              );
            })}
          </div>
          {filteredModels.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              没有找到匹配模型，请尝试其他关键词。
            </p>
          )}
          {!hasFilter && (
            <Button
              variant="ghost"
              size="sm"
              className="mt-3"
              onClick={() => setShowAllModels(!showAllModels)}
              aria-expanded={showAllModels}
            >
              <ChevronDown
                className={cn('mr-1 h-4 w-4', showAllModels && 'rotate-180')}
              />
              {showAllModels
                ? '收起模型'
                : `展开全部 ${TOKEN_MODELS.length} 个模型`}
            </Button>
          )}
          <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
            <Button
              variant="outline"
              size="sm"
              disabled={!filteredModels.length}
              onClick={() =>
                setSelectedModels((current) => [
                  ...new Set([
                    ...current,
                    ...filteredModels.map((model) => model.id),
                  ]),
                ])
              }
            >
              {hasFilter ? '选中筛选结果' : '全选模型'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedModels(DEFAULT_MODELS)}
            >
              恢复默认选择
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={!selectedModels.length}
              onClick={() => setSelectedModels([])}
            >
              清空选择
            </Button>
          </div>
        </Card>
      </div>

      <Card className="min-w-0 p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">成本对比</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {hasValidUsage
                ? `${requestCount.toLocaleString()} 次相同用量调用`
                : '等待有效用量'}{' '}
              · 结果单位 {currency} · 单价单位为每百万 Token
            </p>
          </div>
          <div aria-live="polite" className="text-sm text-muted-foreground">
            {validEstimates.length} / {selectedModels.length} 个可计算
          </div>
        </div>
        {selectedModels.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            选择上方模型后，即可查看成本对比。
          </p>
        ) : (
          <>
            <div
              className="overflow-x-auto"
              role="region"
              aria-label="模型成本对比表，可横向滚动"
              tabIndex={0}
            >
              <table className="w-full min-w-[720px] text-sm">
                <caption className="sr-only">
                  模型费用及官方报价来源；所有成本已换算为 {currency}
                </caption>
                <thead>
                  <tr className="border-b">
                    {SORT_COLUMNS.map((column) => (
                      <th
                        key={column.key}
                        scope="col"
                        aria-sort={
                          sortField === column.key
                            ? isDescending
                              ? 'descending'
                              : 'ascending'
                            : 'none'
                        }
                        className={cn(
                          'pb-3 pr-4',
                          column.key === 'name' ? 'text-left' : 'text-right',
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => handleSort(column.key)}
                          className="inline-flex items-center gap-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {column.label}
                          {sortField === column.key &&
                            (isDescending ? (
                              <ArrowDown
                                aria-hidden="true"
                                className="h-3 w-3"
                              />
                            ) : (
                              <ArrowUp aria-hidden="true" className="h-3 w-3" />
                            ))}
                        </button>
                      </th>
                    ))}
                    <th scope="col" className="pb-3">
                      <span className="sr-only">移除</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {results.map(({ model, estimate }) => {
                    const price = MODEL_PRICES[model.id];
                    const isReady = estimate.status === 'ready';
                    const isLowest =
                      isReady &&
                      minimum !== null &&
                      minimum > 0 &&
                      validEstimates.length > 1 &&
                      estimate.totalCost === minimum;
                    return (
                      <tr
                        key={model.id}
                        className={cn(
                          'border-b last:border-0',
                          isLowest && 'bg-emerald-50/70 dark:bg-emerald-950/25',
                        )}
                      >
                        <th
                          scope="row"
                          className="max-w-[340px] py-4 pr-4 text-left font-normal"
                        >
                          <div className="font-medium">
                            {model.name}{' '}
                            {isLowest && (
                              <span className="ml-1 text-xs text-emerald-700 dark:text-emerald-400">
                                最低估算
                              </span>
                            )}
                          </div>
                          <div className="mt-1 break-all font-mono text-[11px] text-muted-foreground">
                            {model.id}
                          </div>
                          {model.description.includes('停用') && (
                            <div className="mt-1 text-xs text-amber-700 dark:text-amber-400">
                              {model.description}
                            </div>
                          )}
                          <div className="mt-1 text-xs text-muted-foreground">
                            {isReady && estimate.isCustom
                              ? '自定义报价'
                              : (price?.scope ?? model.provider)}
                          </div>
                          {isReady && (
                            <div className="mt-1 text-xs">
                              {estimate.originalCurrency} {estimate.rate.input}{' '}
                              输入 / {estimate.rate.output} 输出
                            </div>
                          )}
                          <a
                            className="mt-1 inline-flex items-center gap-1 text-xs text-primary underline-offset-4 hover:underline"
                            href={price?.sourceUrl ?? model.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {price ? '官方价格' : '官方模型说明'}
                            <ExternalLink
                              aria-hidden="true"
                              className="h-3 w-3"
                            />
                          </a>
                        </th>
                        {isReady ? (
                          <>
                            <td className="pr-4 text-right tabular-nums">
                              {symbol}
                              {formatCost(estimate.inputCost)}
                            </td>
                            <td className="pr-4 text-right tabular-nums">
                              {symbol}
                              {formatCost(estimate.outputCost)}
                            </td>
                            <td className="pr-4 text-right tabular-nums">
                              <span className="font-semibold">
                                {symbol}
                                {formatCost(estimate.totalCost)}
                              </span>
                              <span className="mt-1 block whitespace-nowrap text-xs text-muted-foreground">
                                单次 {symbol}
                                {formatCost(estimate.perRequest)}
                              </span>
                            </td>
                          </>
                        ) : (
                          <td
                            colSpan={3}
                            className="max-w-64 py-4 pr-4 text-sm text-muted-foreground"
                          >
                            {estimate.reason}
                          </td>
                        )}
                        <td className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`移除 ${model.name}`}
                            onClick={() => handleToggleModel(model.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-8 gap-y-2 rounded-lg bg-muted/50 p-4 text-sm">
              <span>
                最低：
                <strong>
                  {minimum === null ? '—' : `${symbol}${formatCost(minimum)}`}
                </strong>
              </span>
              <span>
                最高：
                <strong>
                  {maximum === null ? '—' : `${symbol}${formatCost(maximum)}`}
                </strong>
              </span>
              {validEstimates.length !== selectedModels.length && (
                <span className="text-muted-foreground">
                  不可计算的模型未参与范围和最低值比较。
                </span>
              )}
            </div>
          </>
        )}
      </Card>

      {selectedModels.length > 0 && (
        <Card className="p-5 sm:p-6">
          <h2 className="font-semibold">计费详情与自定义报价</h2>
          <p className="mb-4 mt-1 text-xs text-muted-foreground">
            展开查看适用档位，或填写服务商 /
            合同单价。自定义报价按固定单价计算，单位仍为每百万 Token。
          </p>
          <div className="divide-y">
            {selectedCatalog.map((model) => {
              const price = MODEL_PRICES[model.id];
              const draft = quotes[model.id];
              const tiers =
                price?.scheduled && estimateDate >= price.scheduled.from
                  ? price.scheduled.tiers
                  : price?.tiers;
              return (
                <details key={model.id} className="py-3">
                  <summary className="cursor-pointer rounded-sm text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {model.name}
                    <span className="ml-2 text-xs font-normal text-muted-foreground">
                      {draft
                        ? '自定义报价已启用'
                        : price
                          ? price.scope
                          : '需填写报价'}
                    </span>
                  </summary>
                  <div className="mt-3 space-y-3">
                    {tiers && (
                      <ul className="space-y-1 text-xs text-muted-foreground">
                        {tiers.map((tier, index) => (
                          <li key={index}>
                            单次输入 {tier.maxInputTokens === null && '≥'}
                            {index === 0
                              ? '0'
                              : (
                                  tiers[index - 1].maxInputTokens! + 1
                                ).toLocaleString()}
                            {tier.maxInputTokens !== null &&
                              `–${tier.maxInputTokens.toLocaleString()}`}{' '}
                            Token：输入 {price.currency} {tier.input} / 输出{' '}
                            {price.currency} {tier.output}（每百万 Token）
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {price?.note ?? MANUAL_PRICE_REASONS[model.id]}
                    </p>
                    <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_120px_auto]">
                      <div className="space-y-1.5">
                        <label
                          htmlFor={`quote-input-${model.id}`}
                          className="text-xs"
                        >
                          {model.name} 输入单价
                        </label>
                        <Input
                          id={`quote-input-${model.id}`}
                          inputMode="decimal"
                          placeholder="每百万 Token"
                          value={draft?.input ?? ''}
                          onChange={(event) =>
                            handleQuoteChange(model.id, {
                              input: event.target.value,
                            })
                          }
                          aria-invalid={
                            !!draft && parsePrice(draft.input) === null
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor={`quote-output-${model.id}`}
                          className="text-xs"
                        >
                          {model.name} 输出单价
                        </label>
                        <Input
                          id={`quote-output-${model.id}`}
                          inputMode="decimal"
                          placeholder="每百万 Token"
                          value={draft?.output ?? ''}
                          onChange={(event) =>
                            handleQuoteChange(model.id, {
                              output: event.target.value,
                            })
                          }
                          aria-invalid={
                            !!draft && parsePrice(draft.output) === null
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor={`quote-currency-${model.id}`}
                          className="text-xs"
                        >
                          报价币种
                        </label>
                        <Select
                          value={draft?.currency ?? price?.currency ?? 'USD'}
                          onValueChange={(value) =>
                            handleQuoteChange(model.id, {
                              currency: value as PricingCurrency,
                            })
                          }
                        >
                          <SelectTrigger id={`quote-currency-${model.id}`}>
                            <SelectValue>
                              {draft?.currency ?? price?.currency ?? 'USD'}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent className="min-w-40">
                            <SelectItem value="USD">USD 美元</SelectItem>
                            <SelectItem value="CNY">CNY 人民币</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        variant="outline"
                        disabled={!draft}
                        onClick={() => handleClearQuote(model.id)}
                      >
                        清除自定义
                      </Button>
                    </div>
                  </div>
                </details>
              );
            })}
          </div>
        </Card>
      )}

      <p className="text-xs leading-relaxed text-muted-foreground">
        估算范围：未命中缓存的文本输入与计费输出。未计缓存读写、Batch
        折扣、工具调用、图像音视频、税费、赠送额度及合同折扣。长上下文档位作用于整次请求；价格档位不代表模型支持的上下文上限。最低估算只比较此处用量与报价，不比较模型效果。用量与报价在本地计算，不会发送给模型厂商。
      </p>
    </div>
  );
}
