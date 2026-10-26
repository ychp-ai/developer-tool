# AI 智能体指南

> 本文档说明当前项目结构、入口维护方式和开发约束。功能介绍与部署步骤见 [README.md](README.md)。

## 项目概述

**项目名称**：在线工具箱（Developer Tools）

**技术栈**：React 19、TypeScript 5.9、React Router 7、Tailwind CSS 3、Radix UI、Vite（Rolldown）。开发和测试使用 **Node.js 22.18+**，依赖以 `package.json` 和锁文件为准。

**当前入口**（2026-10-26）：注册表包含 33 个页面、11 个分组；首页展示 32 个工具、10 个分类。开源项目页设置了 `showOnHome: false`。不要按源码文件数量推算已上线工具数。

**核心能力**：按路由懒加载、重型依赖分包、搜索快捷键、收藏/最近使用、深色模式、响应式布局、骨架屏、错误边界及 PWA。包体积应以当前构建结果为准。

## 项目结构

```text
src/
├── app/                    # App、Router、Provider 和错误/加载边界
├── features/
│   ├── tool-registry/      # 工具入口唯一来源
│   ├── navigation/         # 搜索、菜单、收藏和最近使用
│   └── theme/              # 主题契约
├── components/ui/          # UI 基础组件
├── components/tool/        # CopyButton、ToolPageHeader 等
├── components/shared/      # CalendarCard、JsonTree 等
├── contexts/               # Context Provider
├── hooks/                  # 自定义 Hooks
├── layouts/                # 页面外壳
├── pages/                  # 首页、404、开源项目页
├── tools/                  # 工具业务代码
│   ├── ai/                 # AI 工具（含未注册入口的源码）
│   │   └── lib/            # 模型目录、纯计算、缓存和 Worker
│   ├── browser/
│   ├── calculator/
│   ├── convertor/
│   ├── formatting/
│   ├── generator/
│   ├── lifestyle/
│   ├── media/
│   ├── security/
│   ├── text/
│   └── utils/
├── lib/                    # 通用辅助函数
├── main.tsx                # DOM 启动入口
├── pwa.ts                  # Service Worker 注册/更新
└── index.css               # 全局样式
tests/                      # node:test 测试
```

## 工具分类与入口

入口由 [src/features/tool-registry/registry.ts](src/features/tool-registry/registry.ts) 统一维护，源码目录和首页分类可以不同。

| 分组 | 数量 | 路径 |
| --- | ---: | --- |
| 格式化 | 3 | `/json-formatter`、`/xml-formatter`、`/code-formatter` |
| 编码转换 | 4 | `/base64`、`/url-encoder`、`/json-yaml-converter`、`/image-base64` |
| 文本处理 | 5 | `/regex-tester`、`/diff-checker`、`/string-join-split`、`/text-extractor`、`/text-length-calculator` |
| 转换工具 | 5 | `/timestamp`、`/color-converter`、`/number-converter`、`/storage-converter`、`/calculator` |
| 生成器 | 4 | `/uuid`、`/password-generator`、`/qr-generator`、`/cron-generator` |
| 媒体工具 | 2 | `/image-link-preview`、`/table-viewer` |
| 加密工具 | 2 | `/hash-generator`、`/jwt-decoder` |
| 浏览器扩展 | 1 | `/chrome-extensions` |
| 生活查询 | 4 | `/phone-number`、`/postal-code`、`/area-code`、`/mortgage-calculator` |
| AI 工具 | 2 | `/token-calculator`、`/ai-price-calculator` |
| 自研开源 | 1 | `/open-source-projects`（不展示在首页） |

下列 9 个 AI 工具保留源码，但在注册表中被注释：Function Calling 生成器、JSON → Prompt、图像 Prompt 生成器、System Prompt 生成器、Markdown → Prompt、Few-shot 格式化、图像尺寸计算器、RAG 文本分块器、向量相似度计算。不要在无关修改中恢复这些入口。

## 架构边界

- `main.tsx` 只启动应用；`app/` 装配 Provider、Router、Suspense 和错误边界。
- 首页、菜单、搜索和路由统一读取注册表。`load` 使用动态导入，禁止静态引入工具组件或重型库。
- 工具业务放在 `tools/<分类>/`，复杂纯计算放在同分类的 `lib/`；不要反向依赖导航或应用装配。
- `components/`、`hooks/`、`lib/` 不依赖 `app/`。主题 Hook 从 `hooks/useTheme` 引入。
- 每个工具路由有独立错误边界，切换路由时重置；顶层边界保护应用装配。
- 本地存储数据必须校验类型并处理读写失败，修改存储结构时兼容已有键和旧数据。
- 涉及手机号、邮编查询及远程图片时检查真实网络行为；不要声明整个应用完全离线或所有数据都不会发送到外部。

## Token 计算器维护

相关文件位于 `src/tools/ai/`：

| 文件 | 职责 |
| --- | --- |
| `TokenCalculator.tsx` | 输入、模型搜索、变量、结果与预览界面 |
| `lib/token-models.ts` | 厂商/模型目录、编码映射、来源和核对日期 |
| `lib/token-input.ts` | 变量解析/替换、缓存格式校验与恢复 |
| `lib/token-counter.ts` | 分词器缓存、完整计数和有界预览 |
| `lib/token-counter.worker.ts` | 后台分词入口 |
| `lib/use-token-count.ts` | 200ms 防抖、Worker 生命周期、请求序号及错误/重试 |
| `lib/token-worker-types.ts` | Worker 请求与响应协议 |

### 模型目录

- 截至 2026-10-26，目录包含 12 家厂商、37 个模型。更新时逐家、逐模型 ID 核对官方模型列表和停用公告，并同步 `MODEL_CATALOG_UPDATED_AT`、来源链接、README 及 [完整核对记录](docs/token-model-audit.md)。
- 已停止服务的模型应从可选目录移除；区分具体模型 ID、API 别名、单个快照、ChatGPT 产品下线和第三方渠道下线，不能混为一谈。
- 已公告但尚未到停用时间的模型可以保留，并在描述中标注日期；开放权重参考模型不能仅因某托管渠道停用就删除。
- 本次移除 `gpt-4`、`gpt-3.5-turbo`（2026-10-23 停用）及 `yi-lightning`（2026-09-03 停服），官方证据见 README 的维护记录。
- GPT-5、GPT-4.1、GPT-4o、GPT-4o Mini、Kimi K2.7 Code 尚在停用过渡期，日期见目录描述和官方文档；到期后重新核对并移除。
- “模型仍提供服务”与“本地分词准确”分别验证。仅已确认的本地编码映射可标为 `exact`，其余标为 `estimate`，明确使用参考编码。
- 不将参考 Token 数宣称为厂商账单用量；文本计数不包含消息封装、工具定义、图像及推理 Token。
- 两个计算器共用 `lib/token-models.ts` 模型目录；新增或移除模型时同步核对价格覆盖，价格及计费规则仍独立维护。

### 计算与缓存约束

- 重型分词库及词表留在 Worker 计算链中，UI 使用类型导入，不在组件每次渲染时创建分词器。
- 请求序号和清理逻辑必须阻止旧结果覆盖新输入；失败时显示错误并支持重试，不能静默显示为 0。
- 空字符串为 0，但纯空白也需要计数。特殊控制标记按普通文本编码；字符数按 Unicode 码点统计。
- 预览上限为 200 个 Token，完整计数不截断；合并不完整的 UTF-8 分片，避免显示乱码。
- 变量使用单次回调替换，保留 `$&`、`$1` 等字面值，不递归替换其他占位符。
- 缓存键为 `token-calculator-cache`，默认关闭，开启后保存文本、变量和模型；关闭后删除。
- 移除模型后，旧缓存应保留输入和变量并回退到默认模型。修改这些行为时运行 `tests/token-calculator.test.mjs` 并覆盖相关边界。

## AI 价格计算器维护

- `AIPriceCalculator.tsx` 负责用量、筛选、对比与自定义报价；`lib/ai-pricing.ts` 保存原币种价格、区域、来源、输入档位及已公布调价日期；`lib/ai-cost.ts` 提供纯计算与校验。
- 显示币种、厂商筛选和自定义报价币种统一使用 [共享 Select](src/components/ui/select.tsx)，通过 `value` / `onValueChange` 绑定状态；保留关联标签或 `aria-label`，厂商选项使用分组标题及可滚动列表。
- 每个共享模型必须且只能具有官方报价或明确的手动报价原因；运行 `tests/ai-price-calculator.test.mjs` 验证完整覆盖。当前 34 个官方报价、3 个手动报价。
- 价格单位统一为每百万 Token，保留 USD / CNY 原币种，仅跨币种换算；默认汇率是示例，不能宣称实时。
- 长上下文阈值按单次输入计算，不能用累计调用量触发；选中档位对整次请求生效。核对阈值是否包含边界、区域、缓存、峰谷和 Batch 模式，避免混用报价。
- 缺失价格不能写成 0，不可计算结果不得参与最低值比较；自定义报价只有在输入 / 输出单价均有效时生效，允许用户明确填写 0。
- 费用日期不能早于价格快照；已公告调价在生效日切换，不依赖请求量。日期不代表模型服务期限或自动同步未来价格。
- 更新时同步 `PRICING_UPDATED_AT`、[价格核对记录](docs/ai-pricing-audit.md) 及 README，并验证币种双向换算、阈值临界值、数量校验、缺失报价和日期切换。

## 开发规范

### React.js 代码规范

#### 命名规范

**组件命名**
- 组件名称使用 **大驼峰命名法 (PascalCase)**
- 组件名应与文件名保持一致
- 避免使用缩写或模糊的命名

```typescript
// ✅ 正确
export function UserProfile() { }
export function JsonFormatter() { }

// ❌ 错误
export function userProfile() { }
export function user_profile() { }
```

**变量和函数命名**
- 变量、函数使用 **小驼峰命名法 (camelCase)**
- 常量使用 **全大写 + 下划线**
- 事件处理函数以 `handle` 前缀开头
- 布尔值变量使用 `is`/`has`/`should` 前缀

```typescript
// ✅ 正确
const userName = 'John'
const handleSubmit = () => { }
const MAX_COUNT = 100
const isLoading = false
const hasError = true

// ❌ 错误
const username = 'John'
const HandleSubmit = () => { }
const max_count = 100
const loading = false
```

**自定义 Hook 命名**
- 自定义 Hook 必须以 `use` 开头
- 使用 camelCase 命名

```typescript
// ✅ 正确
export function useFetchData() { }
export function useLocalStorage() { }

// ❌ 错误
export function fetchUserData() { }
export function getLocalStorage() { }
```

#### 组件规范

**使用函数组件**
- 优先使用函数组件和 Hooks
- 避免使用类组件

```typescript
// ✅ 正确
export function MyComponent() {
  const [state, setState] = useState('')
  return <div>{state}</div>
}

// ❌ 避免
export class MyComponent extends React.Component {
  // ...
}
```

**返回值规范**
- 组件必须只返回一个 DOM 元素
- 可以使用 Fragment (`<></>`) 或 `<div>` 包装
- 没有子内容的标签必须自闭合

```typescript
// ✅ 正确
export function MyComponent() {
  return (
    <>
      <h1>Title</h1>
      <p>Content</p>
    </>
  )
}

// ✅ 正确
export function Input() {
  return <input type="text" />
}

// ❌ 错误 - 多个根元素
export function MyComponent() {
  return (
    <h1>Title</h1>
    <p>Content</p>
  )
}
```

**JSX 规范**
- 超过一行的 JSX 必须使用括号括起来
- Props 使用 camelCase
- 使用布尔属性时，值为 true 可以省略

```typescript
// ✅ 正确
export function MyComponent() {
  return (
    <div className="container">
      <Button disabled={isLoading} onClick={handleSubmit}>
        Submit
      </Button>
    </div>
  )
}

// ✅ 正确 - 布尔属性省略值
<Button disabled />
<Input required />

// ❌ 错误 - 缺少括号
export function MyComponent() {
  return <div className="container">
    <Button>Click</Button>
  </div>
}
```

#### Hooks 规则

**Hook 调用规则**
- 只在组件顶层调用 Hook
- 只在 React 函数组件或自定义 Hook 中调用 Hook
- 不能在循环、条件语句或嵌套函数中调用 Hook
- 必须在任何早期 return 之前调用 Hook

```typescript
// ✅ 正确
export function MyComponent() {
  const [state, setState] = useState('')
  const { data } = useFetchData()

  if (someCondition) {
    return <div>Loading...</div>
  }

  return <div>{state}</div>
}

// ❌ 错误 - 在条件语句中调用 Hook
export function MyComponent() {
  if (someCondition) {
    const [state, setState] = useState('') // 错误！
  }
  return <div></div>
}

// ❌ 错误 - 在循环中调用 Hook
export function MyComponent({ items }) {
  items.forEach(item => {
    const [value, setValue] = useState(item) // 错误！
  })
  return <div></div>
}
```

**自定义 Hook 规范**
- 必须以 `use` 开头
- 使用 TypeScript 定义返回类型
- 保持单一职责

```typescript
// ✅ 正确
interface UseLocalStorageReturn<T> {
  value: T
  setValue: (value: T) => void
}

export function useLocalStorage<T>(key: string, initialValue: T): UseLocalStorageReturn<T> {
  const [value, setValue] = useState<T>(initialValue)
  // ...
  return { value, setValue }
}
```

#### TypeScript 规范

**类型定义**
- 使用 `interface` 定义对象类型
- 使用 `type` 定义联合类型、交叉类型
- 避免使用 `any`，优先使用 `unknown`
- 导出会被外部使用的 Props 类型

```typescript
// ✅ 正确 - 使用 interface
interface ButtonProps {
  label: string
  disabled?: boolean
  onClick?: () => void
}

export function Button({ label, disabled = false, onClick }: ButtonProps) {
  return <button disabled={disabled} onClick={onClick}>{label}</button>
}

// ✅ 正确 - 使用 type
type Status = 'loading' | 'success' | 'error'
type Theme = 'light' | 'dark'

// ❌ 错误 - 使用 any
function processData(data: any) { }
```

**类型导出**
- 对于需要被外部使用的组件，始终导出其 Props 类型
- 使用 Type-Only 导出避免运行时依赖

```typescript
// ✅ 正确 - 导出 Props 类型
export interface UserCardProps {
  user: User
  onEdit?: (id: number) => void
}

export function UserCard({ user, onEdit }: UserCardProps) {
  return <div>{user.name}</div>
}

// ✅ 正确 - Type-Only 导出
import type { ButtonProps } from './Button'
export type { UserCardProps }
```

**泛型使用**
- 合理使用泛型提高组件复用性
- 泛型参数使用有意义的首字母大写命名

```typescript
// ✅ 正确
interface ListProps<T> {
  items: T[]
  renderItem: (item: T) => React.ReactNode
}

export function List<T>({ items, renderItem }: ListProps<T>) {
  return <ul>{items.map(renderItem)}</ul>
}
```

#### 性能优化规范

**React.memo**
- 对确有重复渲染成本且 Props 稳定的组件使用 `React.memo`，不要默认包装所有组件
- 对于大型列表使用虚拟化 (react-window/react-virtualized)

```typescript
// ✅ 正确
export const ExpensiveComponent = React.memo(({ data, onUpdate }) => {
  return <div>{/* 复杂渲染逻辑 */}</div>
})
```

**useMemo**
- 使用 `useMemo` 缓存昂贵的计算结果
- 不要过度使用，只有计算确实昂贵时才使用

```typescript
// ✅ 正确
const sortedList = useMemo(() => {
  return [...list].sort((a, b) => a.value - b.value)
}, [list])
```

**useCallback**
- 需要稳定引用（例如配合已 memo 的子组件）时使用 `useCallback`，不要仅因函数出现在渲染中就缓存

```typescript
// ✅ 正确
const handleClick = useCallback(() => {
  doSomething(dependency)
}, [dependency])

return <ChildComponent onClick={handleClick} />
```

#### 样式规范

**CSS-in-JS**
- 推荐使用 Tailwind CSS（项目默认）
- 避免在组件中写内联样式，除非是动态样式

```typescript
// ✅ 正确 - 使用 Tailwind
<div className="bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 rounded-lg">
  Content
</div>

// ✅ 正确 - 动态样式使用内联
<div style={{ width: `${progress}%` }}>Progress</div>

// ❌ 错误 - 静态样式使用内联
<div style={{ padding: '16px', backgroundColor: 'white' }}>Content</div>
```

**深色模式**
- 使用 `dark:` 前缀支持深色模式
- 确保所有颜色都有对应的深色模式变体

```typescript
// ✅ 正确
<div className="bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
  支持深色模式的内容
</div>
```

#### 错误处理规范

**错误边界**
- 为应用添加错误边界捕获组件树中的错误
- 记录错误信息并显示降级 UI

```typescript
// ✅ 正确
class ErrorBoundary extends React.Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return <div>Something went wrong</div>
    }
    return this.props.children
  }
}
```

**用户输入验证**
- 在状态更新前验证用户输入
- 提供清晰的错误信息

```typescript
// ✅ 正确
const handleProcess = () => {
  if (!input.trim()) {
    setError('请输入内容')
    return
  }

  try {
    // 处理逻辑
    setError(null)
  } catch (error) {
    setError(error instanceof Error ? error.message : '处理失败')
  }
}
```

#### 代码组织规范

**导入顺序**
- 按以下顺序组织导入：核心库 → 第三方库 → 本地组件
- 使用空行分隔不同类型的导入

```typescript
// ✅ 正确
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CopyButton } from '@/components/tool/CopyButton'
import { useTheme } from '@/hooks/useTheme'
```

**文件结构**
- 相关文件组织在同一目录下
- 按功能或模块划分目录结构

```
components/
  UserProfile/
    UserProfile.tsx      # 组件实现
    UserProfile.test.tsx # 测试文件
    index.ts             # 导出文件
```

#### 可访问性规范

**语义化 HTML**
- 使用语义化 HTML 标签
- 为交互元素添加适当的 role 和 aria-* 属性

```typescript
// ✅ 正确
<button
  type="button"
  role="button"
  aria-label="关闭对话框"
  onClick={onClose}
>
  <XIcon />
</button>

<nav aria-label="主导航">
  <ul>
    <li><a href="/">首页</a></li>
  </ul>
</nav>
```

**键盘导航**
- 确保所有交互元素都可通过键盘访问
- 提供清晰的焦点样式

```typescript
// ✅ 正确
<input
  type="text"
  className="focus:ring-2 focus:ring-sky-500"
  onKeyDown={(e) => {
    if (e.key === 'Enter') handleSubmit()
  }}
/>
```

#### 代码格式化

**使用 Prettier 和 ESLint**
- 项目已配置 Prettier 和 ESLint
- 提交代码前自动格式化

**配置规则**
- 2 个空格缩进
- 单引号
- 结尾分号
- 尾随逗号

```bash
# 代码检查
npm run lint

# 代码检查并修复
npm run lint:fix
```

---

### 组件规范

#### 1. 工具组件结构

所有工具组件应遵循以下结构：

```typescript
// src/tools/YourTool.tsx
import { useState } from 'react'
import { YourIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
// ... 其他导入

export function YourTool() {
  // 状态管理
  const [state, setState] = useState(initialState)

  // 事件处理函数
  const handleAction = () => {
    // 处理逻辑
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl">
      {/* 工具标题 */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">工具名称</h1>
        <p className="text-slate-600 dark:text-slate-400">工具描述</p>
      </div>

      {/* 工具内容 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 输入区域 */}
        <Card className="p-6">
          {/* 输入控件 */}
        </Card>

        {/* 输出区域 */}
        <Card className="p-6">
          {/* 输出控件 */}
        </Card>
      </div>
    </div>
  )
}
```

#### 2. 导出规范

工具组件必须使用**命名导出**，不要使用默认导出：

```typescript
// ✅ 正确
export function JsonFormatter() {
  // ...
}

// ❌ 错误
export default function JsonFormatter() {
  // ...
}
```

#### 3. 样式规范

- 使用 Tailwind CSS 类名
- 遵循响应式设计（移动优先）
- 支持深色模式（使用 `dark:` 前缀）

```typescript
// 示例
<div className="bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
  <input className="border border-slate-200 dark:border-slate-700" />
</div>
```

### 添加新工具的完整流程

#### 步骤 1: 创建工具组件

在 `src/tools/<分类>/` 创建新文件 `NewTool.tsx`。优先复用 `ToolPageHeader`、`Card` 和 `CopyButton`；输入控件需关联 label 或提供可访问名称：

```typescript
import { useState } from 'react'
import { IconName } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CopyButton } from '@/components/tool/CopyButton'

export function NewTool() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')

  const handleProcess = () => {
    // 处理逻辑
    setOutput(/* 结果 */)
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">新工具名称</h1>
        <p className="text-slate-600 dark:text-slate-400">工具描述</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 输入区域 */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">输入</h2>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full h-40 p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500"
            placeholder="请输入内容..."
          />
          <div className="mt-4 flex gap-3">
            <Button onClick={handleProcess}>处理</Button>
            <Button variant="outline" onClick={() => setInput('')}>清空</Button>
          </div>
        </Card>

        {/* 输出区域 */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">输出</h2>
            {output && <CopyButton text={output} />}
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 min-h-[160px]">
            {output || '结果将显示在这里...'}
          </div>
        </Card>
      </div>
    </div>
  )
}
```

#### 步骤 2: 在统一注册表注册工具

编辑 `src/features/tool-registry/registry.ts` 的对应分组，添加工具定义：

```typescript
{
  name: '新工具名称',
  path: '/new-tool',
  icon: IconName,
  gradient: 'from-sky-500 to-blue-600',
  load: () => import('../../tools/category/NewTool').then(m => ({ default: m.NewTool })),
}
```

#### 步骤 3: 验证入口一致性

`src/app/router.tsx`、首页、菜单和搜索自动读取注册表，无需再次登记。
工具业务逻辑放在 `src/tools/<分类>/`；共享组件不依赖应用装配层。
运行 `npm test` 检查注册表、共享状态和分块边界（Node.js 22.18+）。

#### 步骤 4: 构建验证

```bash
npm run build
```

同时运行 `npm run lint` 和 `npm test`，核验生产预览中的相关交互后再提交。存在既有测试失败时应明确记录，不能标记为全部通过。

### 图标选择规范

使用 [Lucide React](https://lucide.dev/) 图标库。

常用图标映射：
- 格式化工具: `FileCode`, `Code2`
- 编码转换: `RefreshCw`, `Shuffle`
- 文本处理: `Type`, `FileText`
- 转换工具: `ArrowLeftRight`, `Repeat`
- 生成器: `Sparkles`, `Wand2`
- 加密工具: `Lock`, `Shield`, `Key`
- 查询工具: `Search`, `Database`, `Globe`
- 媒体工具: `Image`, `Table`, `Film`

### 性能优化规范

#### 1. 大型依赖处理

如果工具使用了大型依赖（> 100KB），需要在 `vite.config.ts` 配置代码分割：

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules')) {
            if (id.includes('your-large-lib')) {
              return 'vendor-yourlib'
            }
            // ... 其他分割规则
          }
        },
      },
    },
  },
})
```

#### 2. 组件优化

- 使用 `useMemo` 缓存昂贵计算；需要稳定引用时使用 `useCallback`
- 避免重复创建重型实例；仅在对象/数组引用影响子组件优化时缓存
- 长时间 CPU 计算优先使用 Web Worker，避免阻塞输入

```typescript
const memoizedValue = useMemo(() => {
  return expensiveCalculation(input)
}, [input])

const handleClick = useCallback(() => {
  doSomething(dependency)
}, [dependency])
```

#### 3. 图片优化

- 使用 CDN 加速（如 Unsplash）
- 预设尺寸减少加载时间

```typescript
// ✅ 推荐：使用预设尺寸
const imageUrl = 'https://images.unsplash.com/xxx?w=400&h=300&fit=crop'

// ❌ 避免：使用原图
const imageUrl = 'https://images.unsplash.com/xxx'
```

### 状态管理模式

#### 1. 简单状态

使用 `useState`：

```typescript
const [value, setValue] = useState('')
```

#### 2. 复杂状态

使用 `useReducer`：

```typescript
type State = {
  input: string
  output: string
  error: string | null
}

type Action =
  | { type: 'SET_INPUT'; payload: string }
  | { type: 'SET_OUTPUT'; payload: string }
  | { type: 'SET_ERROR'; payload: string | null }

const initialState: State = {
  input: '',
  output: '',
  error: null,
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_INPUT':
      return { ...state, input: action.payload }
    // ... 其他 case
    default:
      return state
  }
}

export function YourTool() {
  const [state, dispatch] = useReducer(reducer, initialState)
  // ...
}
```

#### 3. 全局状态

使用 React Context（如主题）：

```typescript
// contexts/YourContext.tsx
import { createContext, useContext } from 'react'

type ContextType = {
  // 定义类型
}

const YourContext = createContext<ContextType | null>(null)

export function YourProvider({ children }) {
  // ...
  return (
    <YourContext.Provider value={...}>
      {children}
    </YourContext.Provider>
  )
}

export function useYourContext() {
  const context = useContext(YourContext)
  if (!context) {
    throw new Error('useYourContext must be used within YourProvider')
  }
  return context
}
```

### 错误处理规范

#### 1. 用户输入验证

```typescript
const handleProcess = () => {
  if (!input.trim()) {
    setError('请输入内容')
    return
  }

  try {
    // 处理逻辑
    setError(null)
  } catch (error) {
    setError(error instanceof Error ? error.message : '处理失败')
  }
}
```

#### 2. 错误显示

```typescript
{error && (
  <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
    {error}
  </div>
)}
```

### 可复用组件

项目中有以下可复用组件：

#### CopyButton - 复制按钮

```typescript
import { CopyButton } from '@/components/tool/CopyButton'

<CopyButton text={textToCopy} />
```

#### Card - 卡片容器

```typescript
import { Card } from '@/components/ui/card'

<Card className="p-6">
  {/* 内容 */}
</Card>
```

#### Button - 按钮

```typescript
import { Button } from '@/components/ui/button'

<Button variant="default">默认按钮</Button>
<Button variant="outline">边框按钮</Button>
<Button variant="ghost">幽灵按钮</Button>
```

#### Select - 单选下拉

复用 [src/components/ui/select.tsx](src/components/ui/select.tsx) 的 Radix Select 封装。触发器、选项高亮和选中标记使用主题色，支持深色模式；弹层通过 Portal 渲染，按视口空间定位并限制高度，长列表可滚动。

```tsx
import { useId, useState } from 'react';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function CurrencySelector() {
  const currencyId = useId();
  const [currency, setCurrency] = useState('USD');

  return (
    <div className="space-y-2">
      <label htmlFor={currencyId}>显示币种</label>
      <Select value={currency} onValueChange={setCurrency}>
        <SelectTrigger id={currencyId}>
          <SelectValue placeholder="选择币种" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="USD">USD 美元</SelectItem>
          <SelectItem value="CNY">CNY 人民币</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
```

- `SelectItem` 的 `value` 必须唯一且非空；“全部”使用明确值，例如 `all`，不要用空字符串作为选项值。
- 优先用 `label` 的 `htmlFor` 关联 `SelectTrigger` 的 `id`；无可见标签时提供 `aria-label`。分组可用 `SelectGroup` / `SelectLabel`，分隔线用 `SelectSeparator`。
- 保留组件内置的方向键导航、Enter 选择、Esc 关闭和焦点恢复，不在业务页面重复拦截这些按键。
- 通过 `className` 调整布局宽度，沿用共享主题与状态样式；避免固定弹层高度或宽度导致手机视口溢出。
- 修改共享组件后，检查现有使用页面 [AI 价格计算器](src/tools/ai/AIPriceCalculator.tsx) 与 [存储单位转换](src/tools/convertor/StorageConverter.tsx) 的选择行为和布局。

### 代码分割配置

实际配置以 [vite.config.ts](vite.config.ts) 为准。当前独立分包包括 React 核心、Radix UI、Lucide、Prettier、Excel、加密、YAML、Token、农历、二维码、diff、HTTP、日期和 SQL 格式化，其他第三方依赖进入 `vendor`。

- React 核心按包路径精确匹配，不能用 `id.includes('react')` 将 `react-colorful` 等工具依赖错误并入首屏。
- `manualChunks` 不替代动态导入；新增重型依赖后检查真实产物与首页请求链。
- Token Worker 使用 `js-tiktoken/lite` 和所需词表独立构建，核验 Worker 产物及加载失败路径。
- PWA 会预缓存匹配的构建资源；懒加载不代表 Service Worker 不会下载它们。离线能力以缓存完成状态为前提。

### 常用工具函数

#### cn - 类名合并

```typescript
import { cn } from '@/lib/utils'

<div className={cn('base-class', isActive && 'active-class', 'another-class')} />
```

#### 撤销重做 Hook

```typescript
import { useUndoRedo } from '@/hooks/useUndoRedo'

const { state, setState, undo, redo, canUndo, canRedo } = useUndoRedo(initialState)
```

### 键盘快捷键

项目支持以下快捷键：
- `Ctrl+K` / `Cmd+K` - 聚焦搜索框
- `ESC` - 清除搜索 / 关闭侧边栏 / 关闭弹窗
- `↑↓` - 导航搜索结果
- `Enter` - 打开选中的工具

### 深色模式

项目使用 Tailwind 的 `dark:` 变体支持深色模式。主题状态通过 `ThemeContext` 管理。

```typescript
import { useTheme } from '@/hooks/useTheme'

const { theme, setTheme } = useTheme()
```

### 常见问题

#### Q: 如何调试懒加载组件？

A: 开发和生产模式都在匹配路由并渲染懒加载组件时触发动态导入。用 `npm run build` 后的 `npm run preview` 和 Network 面板核验生产分包；排查缓存影响时同时检查 Service Worker。

#### Q: 如何优化首次加载速度？

A:
1. 将大型依赖添加到 `vite.config.ts` 的 `manualChunks`
2. 确保工具组件使用懒加载
3. 避免在入口文件导入大型库

#### Q: 如何添加全局样式？

A: 在 `src/index.css` 添加样式。项目使用 Tailwind CSS，推荐使用 Tailwind 类名而非自定义 CSS。

#### Q: 如何处理文件上传？

A: 使用 `<input type="file">` + `FileReader` API：

```typescript
const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = (e) => {
    const content = e.target?.result as string
    // 处理内容
  }
  reader.readAsText(file)
}
```

### Git 提交规范

使用约定式提交：

```
<type>(<scope>): <subject>

<body>

<footer>
```

**类型 (type)**:
- `feat`: 新功能
- `fix`: 修复 bug
- `perf`: 性能优化
- `refactor`: 重构
- `style`: 样式修改
- `docs`: 文档更新
- `chore`: 构建/工具更新

**示例**:
```
feat(text-extractor): 添加去重、排序功能

- 添加去重开关
- 添加升序/降序排序选项
- 新增唯一数量统计指标

Closes #123
```

### 开发命令

使用 Node.js 22.18+。首次安装优先 `npm ci`，保持锁文件一致。

```bash
# 运行 Node 测试
npm test

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview

# 代码检查
npm run lint

# 代码检查并修复
npm run lint:fix
```

### 测试清单

在提交代码前，确保：

- [ ] `npm run build` 构建成功
- [ ] `npm run lint` 无错误
- [ ] `npm test` 无新增失败，既有失败已明确记录
- [ ] 新工具在首页正确显示
- [ ] 搜索功能能找到新工具
- [ ] 深色模式显示正常
- [ ] 移动端响应式正常
- [ ] 键盘快捷键正常工作
- [ ] 涉及下拉组件时，方向键 / Enter 选择、Esc 关闭及焦点恢复正常，长列表在手机视口和深色模式下可读且不溢出

### 测试基线与提交签名

截至 2026-10-26，完整测试有 3 项既有失败：`tests/registry.test.mjs` 的工具数量、RAG/向量路由断言，以及 `tests/search.test.mjs` 的 AI 工具数量断言仍对应旧目录。当前注册表注释了 9 个 AI 入口；不要为修复这些断言在无关任务中重新开放路由，也不要跳过失败后宣称全量通过。

`tests/` 还覆盖共享存储、撤销重做、分块边界、Markdown、日期、存储单位换算和 Token 边界。UI 调整后在生产预览验证相关页面；第三方接口需单独核验真实服务。

仓库可能要求签名提交。沿用已有 Git 签名配置；Vercel 开启 Require Verified Commits 时，检查 GitHub 的 `Verified` 状态。SSH 公钥需作为 Signing key 登记，配置步骤见 README。不要通过关闭验证或改写已推送历史来绕过部署要求。

## 项目资源

- **GitHub**: https://github.com/ychp-ai/developer-tool
- **React 文档**: https://react.dev/
- **Tailwind CSS**: https://tailwindcss.com/
- **Lucide Icons**: https://lucide.dev/
- **Vite 文档**: https://vitejs.dev/

---

最后更新：2026-10-26
