# 在线工具箱

基于 React 19、TypeScript 和 Vite（Rolldown）的浏览器工具箱，提供格式化、编码转换、文本处理及 AI 辅助工具。

项目源码：[ychp-ai/developer-tool](https://github.com/ychp-ai/developer-tool)

## 功能与工具清单

截至 2026-10-26，注册表包含 **33 个页面入口、11 个分组**，其中首页展示 **32 个工具、10 个分类**；开源项目页不显示在首页工具列表中。入口以 [统一注册表](src/features/tool-registry/registry.ts) 为准。

| 首页分类 | 数量 | 工具 |
| --- | ---: | --- |
| 格式化 | 3 | JSON 格式化、XML 格式化、代码格式化（含 SQL） |
| 编码转换 | 4 | Base64 编解码、URL 编解码、JSON/YAML 转换、图片 Base64 |
| 文本处理 | 5 | 正则测试、文本对比、字符串合并拆分、文本提取器、文本长度计算器 |
| 转换工具 | 5 | 时间戳转换、颜色转换、进制转换、存储单位转换器、科学计算器 |
| 生成器 | 4 | UUID 生成、密码生成、二维码生成、Cron 生成 |
| 媒体工具 | 2 | 图片链接预览、表格预览 |
| 加密工具 | 2 | 哈希生成、JWT 解码 |
| 浏览器扩展 | 1 | Chrome 扩展 |
| 生活查询 | 4 | 手机号归属、邮编查询、电话区号、房贷计算器 |
| AI 工具 | 2 | Token 计算器、AI 价格计算器 |

“自研开源”分组提供 `/open-source-projects` 页面。仓库还保留 Function Calling、JSON → Prompt、图像 Prompt、System Prompt、Markdown → Prompt、Few-shot、图像尺寸、RAG 分块、向量相似度这 9 个 AI 工具的源码，但当前未注册路由，不计入可用工具数量。

- 工具按路由懒加载，重型依赖单独分包，页面具有骨架屏和错误边界。
- 支持浅色/深色主题、桌面/移动端布局、收藏和最近使用。
- 支持 `Ctrl+K` / `Cmd+K` 搜索、`↑` / `↓` 选择结果、`Enter` 打开工具、`Esc` 清除搜索或关闭面板。
- 支持 PWA 安装和资源缓存；首次完成缓存后，本地计算工具可离线使用。外部查询接口和远程图片仍需要网络。

## Token 计算器

当前模型目录覆盖 **12 家厂商、37 个模型**，支持按厂商、名称和模型 ID 搜索，并提供官方文档链接和核对日期。目录保存在 [token-models.ts](src/tools/ai/lib/token-models.ts)，不在运行时自动同步。

- 分词在 Web Worker 中完成，输入防抖 200ms，按编码缓存分词器，并丢弃过期结果。
- 统计完整文本；彩色预览最多显示 200 个 Token，避免长文本生成过多页面元素。
- 保留空白字符，把特殊控制标记作为普通文本处理；字符数按 Unicode 码点统计。
- 支持 `{角色}`、`{name}` 等变量，变量值按字面替换，不递归替换。
- “记住输入”默认关闭。开启后在当前浏览器保存文本、变量和模型选择；关闭后删除缓存。缓存中的模型已移除时，保留文本和变量并回退到默认模型。

已验证本地编码映射的 OpenAI 模型标记为“本地分词”；其他模型标记为“参考估算”，使用统一参考分词器，结果可能与厂商实际用量有较大差异。统计仅包含输入文本，不包含消息封装、工具定义、图片或推理 Token，实际用量以厂商返回为准。AI 价格计算器共用此模型目录；价格和计费规则单独核对维护。

### 模型停用维护记录

已逐项检查原目录的 13 家厂商、39 个模型，并补充 GPT-6 Sol，累计核对 40 个模型，目前保留 12 家厂商的 37 个模型。每家厂商的模型 ID、核对结论和官方来源见 [完整模型核对记录](docs/token-model-audit.md)。

2026-10-26 核对后，已从选择器删除下列模型：

| 模型 | 官方停止服务时间 | 依据 |
| --- | --- | --- |
| GPT-4、GPT-3.5 Turbo | 2026-10-23 | [OpenAI API 停用公告](https://developers.openai.com/api/docs/deprecations) |
| Yi Lightning | 2026-09-03 24:00 | [零一万物开放平台服务调整公告](https://platform.lingyiwanwu.com/) |

GPT-5 计划于 2026-12-11 停用，GPT-4.1、GPT-4o、GPT-4o Mini 计划于 2027-01-14 停用，目前保留并显示日期。参见 [OpenAI 公告](https://developers.openai.com/api/docs/deprecations)。Kimi K2.7 Code 所属 K2 系列计划于 2026 年 12 月底停用，2026-10-31 起不再向新注册用户开放，当前仍保留。参见 [Kimi 模型文档](https://platform.kimi.ai/docs/models)。

## AI 价格计算器

与 Token 计算器共用 **12 家厂商、37 个模型**，已核对 34 个官方报价；Kimi K2.7 Code 与两个 Llama 4 模型需填写实际服务商报价。逐模型价格、适用区域和官方来源见 [价格核对记录](docs/ai-pricing-audit.md)。

- 输入单次输入 / 计费输出 Token 和调用次数，按每百万 Token 单价估算；长上下文档位按单次输入选择，应用于整次请求。
- 保留官方报价的 USD / CNY 币种，跨币种时才换算。汇率可编辑，默认 7.2 仅为示例。
- 按费用日期应用已公布的 Gemini 调价；其他价格使用核对日快照，不自动联网更新。
- 支持厂商筛选、模型搜索、成本排序和自定义合同报价；缺少报价、超出已核实档位及非法输入均不参与最低成本比较。
- 显示币种、厂商筛选和自定义报价币种使用统一下拉组件，支持键盘选择、长列表滚动、深色模式和移动端显示。
- 估算不含缓存读写、批处理、工具调用、多模态、税费、额度和合同折扣。输入的输出量应包含计费推理 Token；价格档位不代表模型支持的上下文上限。

## 数据处理与存储

格式化、编码转换、Token 统计等计算在浏览器本地执行，Token 文本不会发送给模型厂商。主题、收藏、最近使用和部分工具的可选缓存保存在浏览器本地存储中。

部分功能会请求第三方服务：手机号归属查询会发送手机号，邮编查询会发送查询条件，图片链接预览会访问输入的远程地址。第三方服务的可用性、跨域限制和数据处理方式由相应服务决定。

## 快速开始

使用 **Node.js 22.18+** 和 npm。测试直接使用 Node 的 TypeScript 类型擦除能力。

```bash
npm ci
npm run dev
```

开发服务默认地址为 [http://localhost:5173](http://localhost:5173)，实际端口以终端输出为准。

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | 启动开发服务 |
| `npm run build` | TypeScript 检查并生成 `dist/` |
| `npm run preview` | 本地预览生产构建 |
| `npm run lint` | ESLint 检查 |
| `npm run lint:fix` | 自动修复可修复的 ESLint 问题 |
| `npm test` | 运行 `tests/*.test.mjs` |

## 项目结构与架构

```text
src/
├── app/                    # App、路由、Provider 和加载/错误边界
├── features/
│   ├── tool-registry/      # 工具定义，首页/菜单/搜索/路由的唯一来源
│   ├── navigation/         # 搜索、菜单、收藏与最近使用
│   └── theme/              # 主题契约
├── components/
│   ├── ui/                 # Button、Card、Select 等基础组件
│   ├── shared/             # CalendarCard、JsonTree 等共享组件
│   └── tool/               # CopyButton、ToolPageHeader 等工具组件
├── contexts/               # Context Provider
├── hooks/                  # 通用 Hooks
├── layouts/                # 页面外壳
├── pages/                  # 首页、404、开源项目页
├── tools/                  # 工具实现，按代码领域分类
│   └── ai/lib/             # 模型目录、价格与成本计算、分词、缓存和 Worker
├── lib/                    # 通用辅助函数
├── main.tsx                # DOM 启动入口
├── pwa.ts                  # Service Worker 注册与更新
└── index.css               # 全局样式
public/                     # 静态资源
scripts/                    # 辅助脚本
tests/                      # Node 内置测试框架用例
```

`tools/` 的源码目录与首页分类不必一一对应。例如图片 Base64 的源码在 `media/`，首页归入“编码转换”；表格预览的源码在 `utils/`，首页归入“媒体工具”。

- `app/` 装配 Provider、Router、Suspense 和错误边界；`main.tsx` 只启动应用。
- 注册表的 `load` 必须动态导入工具，避免首页提前加载工具业务或重型依赖。
- 工具业务放在 `tools/<分类>/`，复杂纯计算放入同分类的 `lib/`。
- `components/`、`hooks/`、`lib/` 不反向依赖 `app/`；主题 Hook 从 `hooks/useTheme` 导入。
- 单选下拉复用 [Select](src/components/ui/select.tsx)，统一触发器、选中状态、焦点样式与弹层边界；接入示例见 [AGENTS.md](AGENTS.md#select---单选下拉)。
- 本地存储必须校验格式并处理读写失败，沿用已有键和兼容回退。

技术栈为 React 19、TypeScript 5.9、React Router 7、Tailwind CSS 3、Radix UI 和 Lucide。构建使用 Vite 的 Rolldown 版本，PWA 使用 `vite-plugin-pwa` / Workbox。具体依赖以 [package.json](package.json) 和锁文件为准。

## 开发与验证

新增工具时，在 `src/tools/<分类>/` 创建使用命名导出的函数组件，然后在 [registry.ts](src/features/tool-registry/registry.ts) 注册名称、路径、图标、渐变和动态 `load`。首页、菜单、搜索和路由会自动读取注册表。

遵循 [AGENTS.md](AGENTS.md) 的 React、TypeScript、Tailwind、可访问性和模型目录维护规范。针对复杂计算、缓存恢复和边界条件添加有意义的测试，并执行：

```bash
npm test
npm run lint
npm run build
npm run preview
```

在生产预览中检查相关页面的输入/输出、复制或文件操作，以及桌面/移动端、浅色/深色和键盘操作。涉及第三方查询时另行核验真实服务；固定响应测试不能证明远程接口可用。

截至 2026-10-26，完整测试存在 3 项既有失败：`tests/registry.test.mjs` 的数量与 RAG/向量路由断言，以及 `tests/search.test.mjs` 的 AI 工具数量断言仍按旧注册表编写，与当前注释掉 9 个 AI 入口的状态不一致。报告验证结果时应区分这些既有失败与新增回归，不能将完整测试标记为通过。

## 部署

构建产物是 `dist/` 中的静态文件。Vercel 使用 `npm run build`，输出目录设为 `dist`；[vercel.json](vercel.json) 已包含 SPA 路由回退。其他静态托管服务也需将工具深层路径回退到 `index.html`，并正确配置部署基础路径。

### Vercel 提交签名要求

若项目启用了 **Require Verified Commits**，GitHub 上的提交必须显示 `Verified` 才能触发部署。详见 [Vercel Git 设置](https://vercel.com/docs/project-configuration/git-settings)。使用 SSH 签名时：

1. 将用于签名的 SSH **公钥**添加到 GitHub，类型选择 **Signing key**；仅添加为 Authentication key 不等同于签名登记。
2. 在本仓库配置以下选项，将示例路径替换为自己的公钥路径：

   ```bash
   git config --local gpg.format ssh
   git config --local user.signingkey /absolute/path/to/signing-key.pub
   git config --local commit.gpgsign true
   ```

3. 新建签名提交并推送，再检查 GitHub 的 `Verified` 状态和 Vercel 部署结果。上述配置只影响后续提交，不会补签已有提交。

具体要求参见 [GitHub SSH 签名配置](https://docs.github.com/en/authentication/managing-commit-signature-verification/telling-git-about-your-signing-key)。

## 贡献与许可证

欢迎通过 [GitHub Issues](https://github.com/ychp-ai/developer-tool/issues) 或 Pull Request 提交建议和改进。提交遵循约定式提交，例如 `fix(token-calculator): 移除已停用模型`。

本项目采用 [MIT License](LICENSE)。
