# AI API 价格核对记录

核对日期：2026-10-26。模型目录与 Token 计算器共用，覆盖 12 家厂商、37 个模型；34 个有可核实报价，3 个需用户填写报价。

本记录来自厂商公开文档和价格页，不代表已通过账号实际调用核验账单。报价按文本输入未命中缓存及计费文本输出计算，单位统一为每百万 Token。各渠道、区域和优惠口径见下表。

## 逐模型报价

档位按单次输入 Token 数选取；输入与输出全部使用所选档位，不逐段累进。无上界表示该价格表未再列出更高价格档位，并不表示模型上下文无限。

| 模型 ID | 币种 / 计费范围 | 单次输入档位：输入价 / 输出价 | 官方依据 |
| --- | --- | --- | --- |
| `gpt-6.1-sol` | USD · Standard · 全球 | 0–272,000：2 / 10；>272,000：4 / 15 | [价格来源](https://developers.openai.com/api/docs/models/gpt-6.1-sol) |
| `gpt-6-sol` | USD · Standard · 全球 | 0–272,000：2 / 10；>272,000：4 / 15 | [价格来源](https://developers.openai.com/api/docs/models/gpt-6-sol) |
| `gpt-6-astra` | USD · Standard · 全球 | 0–272,000：10 / 50；>272,000：20 / 75 | [价格来源](https://developers.openai.com/api/docs/models/gpt-6-astra) |
| `gpt-6-luna` | USD · Standard · 全球 | 0–272,000：0.1 / 0.5；>272,000：0.2 / 0.75 | [价格来源](https://developers.openai.com/api/docs/models/gpt-6-luna) |
| `gpt-5` | USD · Standard · 全球 | 统一价：1.25 / 10 | [价格来源](https://developers.openai.com/api/docs/models/gpt-5) |
| `gpt-4.1` | USD · Standard · 全球 | 统一价：2 / 8 | [价格来源](https://developers.openai.com/api/docs/models/gpt-4.1) |
| `gpt-4o` | USD · Standard · 全球 | 统一价：2.5 / 10 | [价格来源](https://developers.openai.com/api/docs/models/gpt-4o) |
| `gpt-4o-mini` | USD · Standard · 全球 | 统一价：0.15 / 0.6 | [价格来源](https://developers.openai.com/api/docs/models/gpt-4o-mini) |
| `claude-fable-5-1` | USD · Claude API · 标准 | 统一价：10 / 50 | [价格来源](https://platform.claude.com/docs/en/about-claude/pricing) |
| `claude-opus-5-5` | USD · Claude API · 标准 | 统一价：4 / 20 | [价格来源](https://platform.claude.com/docs/en/about-claude/pricing) |
| `claude-sonnet-5-5` | USD · Claude API · 标准 | 统一价：2 / 10 | [价格来源](https://platform.claude.com/docs/en/about-claude/pricing) |
| `claude-haiku-5-5` | USD · Claude API · 标准 | 0–100,000：0.1 / 0.5；>100,000：0.5 / 2.5 | [价格来源](https://platform.claude.com/docs/en/about-claude/pricing) |
| `gemini-4-argon` | USD · Gemini API · 付费 Standard | 统一价：2 / 10 | [价格来源](https://ai.google.dev/gemini-api/docs/pricing) |
| `gemini-3.8-flash` | USD · Gemini API · 付费 Standard | 统一价：0.75 / 3.75 | [价格来源](https://ai.google.dev/gemini-api/docs/pricing) |
| `gemini-3.5-flash-lite` | USD · Gemini API · 付费 Standard | 统一价：0.3 / 2.5 | [价格来源](https://ai.google.dev/gemini-api/docs/pricing) |
| `qwen3.8-max` | CNY · 中国内地 · 北京 · 刊例价 | 0–1,000,000：12 / 36 | [价格来源](https://help.aliyun.com/zh/model-studio/model-pricing) |
| `qwen3.7-plus` | CNY · 中国内地 · 北京 · 刊例价 | 0–256,000：2 / 8；256001–1,000,000：6 / 24 | [价格来源](https://help.aliyun.com/zh/model-studio/model-pricing) |
| `qwen3.8-flash` | CNY · 中国内地 · 北京 · 刊例价 | 0–1,000,000：0.8 / 2.7 | [价格来源](https://help.aliyun.com/zh/model-studio/model-pricing) |
| `qwen3-coder-flash` | CNY · 中国内地 · 北京 · 刊例价 | 0–32,000：1 / 4；32001–128,000：1.5 / 6；128001–256,000：2.5 / 10；256001–1,000,000：5 / 25 | [价格来源](https://help.aliyun.com/zh/model-studio/model-pricing) |
| `deepseek-flash` | USD · DeepSeek API · 高峰时段 | 统一价：0.3 / 1.2 | [价格来源](https://api-docs.deepseek.com/quick_start/pricing/) |
| `deepseek-v4-pro` | USD · DeepSeek API · 高峰时段 | 统一价：1.32 / 3.96 | [价格来源](https://api-docs.deepseek.com/quick_start/pricing/) |
| `glm-5.3` | USD · Z.AI 国际站 · 标准 | 统一价：1.4 / 4.4 | [价格来源](https://docs.z.ai/guides/overview/pricing) |
| `glm-5.3-flash` | USD · Z.AI 国际站 · 标准 | 统一价：0.15 / 0.5 | [价格来源](https://docs.z.ai/guides/overview/pricing) |
| `glm-5.3-flashx` | USD · Z.AI 国际站 · 标准 | 统一价：0.37 / 1.25 | [价格来源](https://docs.z.ai/guides/overview/pricing) |
| `kimi-k3.1-pro` | USD · Kimi 国际站 · 标准 | 统一价：2 / 10 | [价格来源](https://platform.kimi.ai/) |
| `kimi-k3` | USD · Kimi 国际站 · 标准 | 统一价：3 / 15 | [价格来源](https://platform.kimi.ai/) |
| `kimi-k2.7-code` | 需填写报价 | 官方价格页未展示可核对的该型号报价，请填写账号实际单价。 | [模型说明](https://platform.kimi.ai/docs/models) |
| `doubao-seed-2-1-pro-260628` | CNY · 火山方舟 · 在线推理 | 0–1,024,000：6 / 30 | [价格来源](https://docs.volcengine.com/docs/ark/model-pricing?lang=zh) |
| `doubao-seed-2-1-turbo-260628` | CNY · 火山方舟 · 在线推理 | 0–256,000：3 / 15 | [价格来源](https://docs.volcengine.com/docs/ark/model-pricing?lang=zh) |
| `doubao-seed-evolving` | CNY · 火山方舟 · 在线推理 | 0–1,024,000：6 / 30 | [价格来源](https://docs.volcengine.com/docs/ark/model-pricing?lang=zh) |
| `ernie-5.1` | CNY · 百度千帆 · 在线推理 | 0–32,000：4 / 18；32001–128,000：6 / 22 | [价格来源](https://cloud.baidu.com/doc/qianfan/s/wmh4sv6ya) |
| `ernie-5.0` | CNY · 百度千帆 · 在线推理 | 0–32,000：6 / 24；32001–128,000：10 / 40 | [价格来源](https://cloud.baidu.com/doc/qianfan/s/wmh4sv6ya) |
| `MiniMax-M3.1-Flash` | USD · MiniMax 国际站 · Standard | 统一价：0.15 / 0.6 | [价格来源](https://platform.minimax.io/docs/pricing/overview) |
| `MiniMax-M3` | USD · MiniMax 国际站 · Standard | 0–512,000：0.3 / 1.2；>512,000：0.6 / 2.4 | [价格来源](https://platform.minimax.io/docs/pricing/overview) |
| `grok-4.7` | USD · xAI · 全球标准 API | 0–199,999：2 / 6；>199,999：4 / 12 | [价格来源](https://docs.x.ai/developers/pricing) |
| `llama-4-maverick` | 需填写报价 | 开放权重模型没有统一托管 API 单价，请填写所用服务商报价。 | [模型说明](https://github.com/meta-llama/llama-models/blob/main/models/llama4/MODEL_CARD.md) |
| `llama-4-scout` | 需填写报价 | 开放权重模型没有统一托管 API 单价，请填写所用服务商报价。 | [模型说明](https://github.com/meta-llama/llama-models/blob/main/models/llama4/MODEL_CARD.md) |

## 特殊规则与范围

- **GPT-6.1 Sol**：单次输入超过 272K 时，整次请求使用长上下文价格。
- **GPT-6 Sol**：单次输入超过 272K 时，整次请求使用长上下文价格。
- **GPT-6 Astra**：单次输入超过 272K 时，整次请求使用长上下文价格。
- **GPT-6 Luna**：单次输入超过 272K 时，整次请求使用长上下文价格。
- **Gemini 4 Argon**：2026-12-01 起输入 / 输出恢复为 $4 / $20。
- **Gemini 3.8 Flash**：2027-01-01 起输入 / 输出恢复为 $1.5 / $7.5。
- **Qwen3.7 Plus**：未计限时八折活动；可用自定义报价估算实际合同价格。
- **DeepSeek V4.1 Flash**：按未命中缓存、高峰价格计算；非高峰价格为此处的 50%。
- **DeepSeek V4 Pro**：按未命中缓存、高峰价格计算；非高峰价格为此处的 50%。
- **GLM-5.3**：国际站报价，与 BigModel 国内站分别计费。
- **GLM-5.3 Flash**：国际站报价，与 BigModel 国内站分别计费。
- **GLM-5.3 FlashX**：国际站报价，与 BigModel 国内站分别计费。
- **Kimi K3.1 Pro**：不包含自动缓存写入等附加费用。
- **Kimi K3**：不包含自动缓存写入等附加费用。
- **MiniMax M3**：512K 以内使用官方永久五折价。
- **Grok 4.7**：单次输入达到 200K 时，整次请求使用长上下文价格。

- Gemini 4 Argon 自 2026-12-01 起使用 4 / 20 USD，Gemini 3.8 Flash 自 2027-01-01 起使用 1.5 / 7.5 USD；页面按费用日期切换。其他价格仍使用本次快照，不预测后续调价。
- Kimi K2.7 Code 的公开价格页未能核实该具体型号报价，不能套用其他 Kimi 型号。Meta Llama 4 为开放权重模型，托管 API 由所用服务商定价；未填写报价时不参与最低值比较。
- GLM 使用 Z.AI 国际站 USD 报价；阿里云使用北京刊例价；豆包使用在线推理报价；DeepSeek 使用高峰时段未命中缓存价格。不要与国内站、跨地域、批处理或缓存价格混用。
- 不含缓存读写、工具调用、图像音视频、税费、赠送额度与合同折扣；输出数量应包含厂商计费的推理 Token。Kimi 自动缓存写入等附加费用亦未计入。
- 默认 USD/CNY 汇率 7.2 是可编辑的演示参数，不是联网获取的实时汇率。原币种等于展示币种时不应用汇率。

## 维护与验证

数据位于 `src/tools/ai/lib/ai-pricing.ts`，计算逻辑位于 `ai-cost.ts`。更新目录时为每个型号维护官方价格或明确缺失原因；更新价格时核对币种、区域、输入阈值包含关系、计费模式、生效日期及来源。

`tests/ai-price-calculator.test.mjs` 覆盖目录完整性、每百万单位、调用次数、币种转换、长上下文边界、未来调价、非法用量和缺失报价；它验证计算规则，不替代重新查阅官方价格。
