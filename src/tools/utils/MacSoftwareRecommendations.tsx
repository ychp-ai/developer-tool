import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bot,
  Code2,
  Compass,
  Laptop,
  Search,
  Sparkles,
  Terminal,
  Wrench,
  X,
} from 'lucide-react';
import { ToolPageHeader } from '@/components/tool/ToolPageHeader';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  MAC_SOFTWARE_LIST,
  SOFTWARE_CATEGORIES,
  type SoftwareCategoryId,
  type SoftwareKind,
} from './lib/mac-software';

const CATEGORY_ICONS: Record<SoftwareCategoryId, typeof Bot> = {
  ai: Bot,
  dev: Code2,
  cli: Terminal,
  browser: Compass,
  utility: Wrench,
};

const KIND_STYLES: Record<SoftwareKind, string> = {
  桌面应用: 'bg-primary/10 text-primary border-primary/20',
  'CLI 工具':
    'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
  'Shell 提示符':
    'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/20',
};

export function MacSoftwareRecommendations() {
  const [activeCategory, setActiveCategory] = useState<
    'all' | SoftwareCategoryId
  >('all');
  const [onlyPaid, setOnlyPaid] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const paidCount = useMemo(
    () => MAC_SOFTWARE_LIST.filter((item) => item.isPaid).length,
    [],
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<SoftwareCategoryId, number>();
    for (const item of MAC_SOFTWARE_LIST) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return counts;
  }, []);

  const visibleSections = useMemo(() => {
    return SOFTWARE_CATEGORIES.filter(
      (category) => activeCategory === 'all' || category.id === activeCategory,
    )
      .map((category) => {
        const items = MAC_SOFTWARE_LIST.filter((item) => {
          if (item.category !== category.id) return false;
          if (onlyPaid && !item.isPaid) return false;
          if (!normalizedQuery) return true;
          return (
            item.name.toLowerCase().includes(normalizedQuery) ||
            item.description.toLowerCase().includes(normalizedQuery) ||
            item.kind.toLowerCase().includes(normalizedQuery) ||
            item.linkLabel.toLowerCase().includes(normalizedQuery) ||
            (item.isPaid && '收费'.includes(normalizedQuery)) ||
            (!item.isPaid && '免费'.includes(normalizedQuery))
          );
        });
        return { category, items };
      })
      .filter((section) => section.items.length > 0);
  }, [activeCategory, onlyPaid, normalizedQuery]);

  const totalMatched = visibleSections.reduce(
    (sum, section) => sum + section.items.length,
    0,
  );

  return (
    <div className="space-y-7">
      <ToolPageHeader
        icon={<Laptop className="h-6 w-6" />}
        title="macOS 常用软件推荐"
        description={`精选当前工作流中高频使用的 ${MAC_SOFTWARE_LIST.length} 款 macOS 软件、AI 工具与开发命令行套件，点击软件名称可直接访问官网或 GitHub 仓库。`}
      />

      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="搜索软件名称、简介或类型（如 AI、IDE、CLI）..."
              aria-label="搜索推荐软件"
              className="pl-9 pr-9"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="清空软件搜索"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground shrink-0">
            <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>
              当前展示{' '}
              <strong className="text-foreground">{totalMatched}</strong> /{' '}
              {MAC_SOFTWARE_LIST.length} 项
            </span>
          </div>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="按分类筛选软件"
        >
          <button
            type="button"
            aria-pressed={activeCategory === 'all'}
            onClick={() => setActiveCategory('all')}
            className={`category-filter ${activeCategory === 'all' ? 'category-filter-active' : ''}`}
          >
            全部 ({MAC_SOFTWARE_LIST.length})
          </button>
          {SOFTWARE_CATEGORIES.map((category) => (
            <button
              type="button"
              key={category.id}
              aria-pressed={activeCategory === category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`category-filter ${activeCategory === category.id ? 'category-filter-active' : ''}`}
            >
              {category.name} ({categoryCounts.get(category.id) ?? 0})
            </button>
          ))}
          <button
            type="button"
            aria-pressed={onlyPaid}
            onClick={() => setOnlyPaid((prev) => !prev)}
            className={`category-filter border ${
              onlyPaid
                ? 'border-rose-500 bg-rose-500 text-white hover:bg-rose-600 hover:text-white'
                : 'border-rose-500/30 text-rose-700 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-300 dark:hover:text-rose-200'
            }`}
          >
            仅看收费 ({paidCount})
          </button>
        </div>
      </Card>

      {visibleSections.length > 0 ? (
        <div className="space-y-8">
          {visibleSections.map(({ category, items }) => {
            const CategoryIcon = CATEGORY_ICONS[category.id];
            return (
              <section
                key={category.id}
                aria-labelledby={`section-${category.id}`}
                className="space-y-4"
              >
                <div className="flex items-center justify-between gap-4 border-b pb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <CategoryIcon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h2
                        id={`section-${category.id}`}
                        className="text-base sm:text-lg font-semibold text-foreground"
                      >
                        {category.name}
                      </h2>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {category.description}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-muted-foreground shrink-0">
                    {items.length} 项
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {items.map((item) => (
                    <Card
                      key={item.id}
                      className="group p-4 transition-all hover:border-primary/40 hover:shadow-md"
                    >
                      <div className="flex items-start gap-3.5">
                        <div
                          className={
                            item.iconStyle === 'brand'
                              ? 'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white p-2 ring-1 ring-slate-200/80 dark:bg-slate-100 dark:ring-slate-700/60'
                              : 'flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl'
                          }
                        >
                          <img
                            src={item.icon}
                            alt={`${item.name} 图标`}
                            loading="lazy"
                            className={
                              item.iconStyle === 'brand'
                                ? 'h-full w-full object-contain'
                                : 'h-12 w-12 object-contain'
                            }
                          />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-sm sm:text-base font-semibold text-foreground hover:text-primary hover:underline underline-offset-4 transition-colors min-w-0"
                            >
                              <span className="truncate">{item.name}</span>
                              <ArrowUpRight
                                className="h-3.5 w-3.5 shrink-0 text-muted-foreground group-hover:text-primary transition-colors"
                                aria-hidden="true"
                              />
                            </a>
                            <div className="flex shrink-0 items-center gap-1.5">
                              {item.isPaid && (
                                <span className="shrink-0 rounded-md border border-rose-500/25 bg-rose-500/10 px-1.5 py-0.5 text-[11px] font-medium text-rose-700 dark:text-rose-300">
                                  收费
                                </span>
                              )}
                              <span
                                className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[11px] font-medium ${KIND_STYLES[item.kind]}`}
                              >
                                {item.kind}
                              </span>
                            </div>
                          </div>

                          <p className="text-xs leading-5 text-muted-foreground line-clamp-2">
                            {item.description}
                          </p>

                          <div className="pt-0.5 flex items-center justify-between gap-2">
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-mono text-muted-foreground hover:text-primary truncate transition-colors"
                            >
                              {item.linkLabel} ·{' '}
                              {item.url
                                .replace(/^https?:\/\//, '')
                                .replace(/\/$/, '')}
                            </a>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <Card className="border-dashed p-12 text-center">
          <Search
            className="h-7 w-7 text-muted-foreground mx-auto mb-3"
            aria-hidden="true"
          />
          <p className="font-medium text-foreground">没有找到匹配的软件</p>
          <p className="text-sm text-muted-foreground mt-1.5">
            试试搜索软件名称、功能关键词，或清除筛选条件重新浏览。
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveCategory('all');
              setOnlyPaid(false);
            }}
            className="mt-4 text-sm text-primary underline underline-offset-4"
          >
            重置筛选条件
          </button>
        </Card>
      )}
    </div>
  );
}
