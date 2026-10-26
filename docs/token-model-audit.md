# Token 计算器模型核对记录

核对日期：**2026-10-26**。

本次检查覆盖 Token 计算器原目录的 **13 家厂商、39 个模型**，并补充核对此前遗漏的 **GPT-6 Sol**，累计核对 **40 个模型**。根据官方模型目录、停用公告或官方开放权重模型卡，最终保留 **12 家厂商、37 个模型**，删除 **3 个已停止服务的模型**。下表覆盖全部 40 个模型 ID，不代表收录了各厂商的全部产品。

“保留”表示核对时官方文档仍列出该模型，或官方权重仍提供获取途径；本次未使用各厂商账号逐个调用 API。地区、账号资格、配额和第三方托管平台的可用性需另行确认。模型可用性也不证明本地 Token 估算与厂商计费完全一致。

## 逐厂商核对

| 厂商 | 原目录模型 ID | 核对结论 | 官方依据 |
| --- | --- | --- | --- |
| OpenAI | `gpt-6.1-sol`、`gpt-6-astra`、`gpt-6-luna` | 保留，当前模型目录列出。 | [模型目录](https://developers.openai.com/api/docs/models) |
| OpenAI | `gpt-6-sol` | 补充此前遗漏的模型，官方文档仍提供该 ID 的调用方式；与 GPT-6.1 Sol 分别列出。 | [GPT-6 Sol 模型文档](https://developers.openai.com/api/docs/models/gpt-6-sol) |
| OpenAI | `gpt-5` | 保留，计划于 **2026-12-11** 停用，选择器已标注日期。 | [API 停用公告](https://developers.openai.com/api/docs/deprecations) |
| OpenAI | `gpt-4.1`、`gpt-4o`、`gpt-4o-mini` | 保留，计划于 **2027-01-14** 停用，选择器已标注日期。 | [API 停用公告](https://developers.openai.com/api/docs/deprecations) |
| OpenAI | `gpt-4`、`gpt-3.5-turbo` | **删除**，于 **2026-10-23** 停止服务。 | [API 停用公告](https://developers.openai.com/api/docs/deprecations) |
| Anthropic | `claude-fable-5-1`、`claude-opus-5-5`、`claude-sonnet-5-5`、`claude-haiku-5-5` | 全部保留，官方生命周期表标记为 Active。 | [模型概览](https://platform.claude.com/docs/en/models/overview)、[生命周期与停用](https://platform.claude.com/docs/en/about-claude/model-deprecations) |
| Google | `gemini-4-argon`、`gemini-3.8-flash`、`gemini-3.5-flash-lite` | 全部保留，当前目录列出，未发现已生效的停用公告。 | [模型目录](https://ai.google.dev/gemini-api/docs/models)、[停用时间表](https://ai.google.dev/gemini-api/docs/deprecations) |
| 阿里云 | `qwen3.8-max`、`qwen3.7-plus`、`qwen3.8-flash`、`qwen3-coder-flash` | 全部保留，当前文本生成模型目录列出。 | [模型列表](https://help.aliyun.com/zh/model-studio/model-list-text-generation)、[模型下线公告](https://help.aliyun.com/zh/model-studio/model-depreciation) |
| DeepSeek | `deepseek-flash`、`deepseek-v4-pro` | 全部保留。当前文档列出两者；V4 Pro 的早期停用计划已被后续继续服务公告取代。 | [当前模型与价格](https://api-docs.deepseek.com/quick_start/pricing/)、[更新记录](https://api-docs.deepseek.com/updates/) |
| 智谱 AI | `glm-5.3`、`glm-5.3-flash`、`glm-5.3-flashx` | 全部保留，模型概览及 Flash 系列文档仍列出。 | [模型概览](https://docs.bigmodel.cn/cn/guide/start/model-overview)、[Flash / FlashX](https://docs.bigmodel.cn/cn/guide/models/vlm/glm-5.3-flash) |
| 月之暗面 | `kimi-k3.1-pro`、`kimi-k3` | 保留，当前模型目录列出。 | [模型文档](https://platform.kimi.ai/docs/models) |
| 月之暗面 | `kimi-k2.7-code` | 保留。K2 系列 **2026-10-31** 起不再向新注册用户开放，已有用户仍可使用；计划于 **2026 年 12 月底** 停用，选择器已标注停用时间。 | [模型文档与调整通知](https://platform.kimi.ai/docs/models) |
| 字节跳动 | `doubao-seed-2-1-pro-260628`、`doubao-seed-2-1-turbo-260628`、`doubao-seed-evolving` | 全部保留，当前目录仍列出，包括 260628 快照；不能因已发布更新快照而认定旧快照停用。 | [模型列表](https://console.volcengine.com/ark/region%3Acn-beijing/docs/model-list)、[下线公告](https://docs.volcengine.com/docs/ark/model-deprecation-notice?lang=zh) |
| 百度 | `ernie-5.1`、`ernie-5.0` | 全部保留，官方模型说明仍列出，未发现这两个 ID 已停止服务的公告。 | [千帆 API 模型说明](https://cloud.baidu.com/doc/qianfan-api/s/Dmba8k71y)、[文心模型介绍](https://cloud.baidu.com/product/model.html) |
| MiniMax | `MiniMax-M3.1-Flash`、`MiniMax-M3` | 全部保留，当前官方模型介绍列出。 | [模型介绍](https://platform.minimax.io/docs/guides/models-intro) |
| xAI | `grok-4.7` | 保留，当前官方文档提供该模型的调用方式。 | [Grok 4.7 文档](https://docs.x.ai/developers/grok-4-7) |
| Meta | `llama-4-maverick`、`llama-4-scout` | 全部保留，作为开放权重参考模型。官方模型卡和权重仓库仍提供获取途径；这些选择器 ID 不表示存在同名 Meta 托管 API。 | [官方模型卡](https://github.com/meta-llama/llama-models/blob/main/models/llama4/MODEL_CARD.md)、[Maverick 权重](https://huggingface.co/meta-llama/Llama-4-Maverick-17B-128E-Instruct)、[Scout 权重](https://huggingface.co/meta-llama/Llama-4-Scout-17B-16E-Instruct) |
| 零一万物 | `yi-lightning` | **删除**，开放平台公告于 **2026-09-03 24:00** 停止 API 服务；该厂商无其他在册模型，因此同时移除厂商选项。 | [开放平台服务调整公告](https://platform.lingyiwanwu.com/) |

## 后续维护

- 对具体模型 ID 和 API 别名检查停用时间，不将 ChatGPT 产品下线、某个快照下线或第三方托管渠道下线等同于整个模型系列停用。
- 官方公告有变化时，以较新的明确说明结合当前模型文档判断；DeepSeek V4 Pro 的继续服务公告就是本次保留依据。
- 在停用日期到来时重新核对 GPT-5、GPT-4.1、GPT-4o、GPT-4o Mini 和 Kimi K2.7 Code；目录不会自动从网络同步或按日期删除模型。
- 每次更新同步 [模型目录](../src/tools/ai/lib/token-models.ts)、本记录及 [README](../README.md)，保留官方来源和核对日期。
- 删除模型后验证旧缓存仍保留文本和变量，并回退到默认模型；模型列表变化不应造成用户输入丢失。
