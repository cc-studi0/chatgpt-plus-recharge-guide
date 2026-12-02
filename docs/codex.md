# Codex 计费细节：我自己核对过的那几张表（2026-12）

> 这份文档是主指南的技术补充，只讲机制细节：12 月统一 Token 共享池怎么算、credits 怎么扣、速度模式吃多少。主流程与避坑见 [README](../README.md)，安装排查见 [Codex 安装教程](https://github.com/cc-studi0/codex-install-guide)。
>
> 核验日期：2026-12-03。来源：[Understanding ChatGPT and Codex usage limits](https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-usage-limits)、[Codex 定价页](https://learn.chatgpt.com/docs/pricing)、[What's New — GPT-6.2 Astra & Sol](https://learn.chatgpt.com/docs/whats-new/gpt-62-astra-sol)、[Pro 方案说明](https://help.openai.com/en/articles/9793128-about-chatgpt-pro-tiers)、[Codex 与 ChatGPT 方案说明](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)、[Credits 说明](https://help.openai.com/en/articles/12642688-using-credits-for-flexible-usage-in-chatgpt-personal-plans)。规则变化快，以官方页面和你账号里的用量页为准。

## 一、Codex 的两条计费路径与 12 月统一共享池

Codex 没有单独会员，只有两种登录方式决定钱从哪来：

| 路径 | 怎么登录 | 怎么计费 | 我什么时候用它 |
|---|---|---|---|
| ChatGPT 账号登录 | App、CLI、IDE 插件、网页（Codex Web） | 用方案自带共享额度；Plus / Pro 用完可买 credits | 日常开发，占我 95% 的时间 |
| API Key 登录 | CLI、SDK、IDE 插件里填 Key | 按 API 价格逐 token 计费 | CI 和自动化；**不支持**云端功能（Codex Web、GitHub 代码审查、Slack 等） |

**2026 年 12 月起的重要变更**：OpenAI 将 **Plus、Pro 和 Business** 套餐中的 **ChatGPT（高阶推理模型、ChatGPT Work 与代理工作流）和 Codex 合并为同一个按 Token 计量的共享额度池**，日常轻度问答用的 **Instant 即时聊天不消耗这份共享池**。统一查看入口为 ChatGPT **「设置（Settings）→ 用量（Usage）」**。

## 二、各方案的 Codex 权益（官方口径）

| 方案 | 月费（美元） | Codex 权益 |
|---|---|---|
| Free | $0 | 桌面 App 中以标准速度使用基础模型（如 GPT-6 Luna，逐步开放）；不含 Codex Cloud，暂不含 GPT-6.2 |
| Go | $8（美国标价；部分地区为本地化定价） | 同上，定位「轻量编程任务」；不含 Codex Cloud，暂不含 GPT-6.2 |
| Plus | $20 | 网页（Codex Web）、CLI、IDE 插件、桌面 App、iOS；支持 **GPT-6.2 Astra / Sol**；自动代码审查、Slack 集成；可买 credits |
| Pro 100 / 200 / 500 | $100 / $200 / $500 | Plus 的全部权益加更高共享用量、取消 5 小时短窗口；**Pro 200 支持 GPT-6.2 Sol（Codex）开启 Ultrafast，Pro 500 支持 Astra + Sol 全线 Ultrafast** |

近两个月的关键官方调整：

- **2026-10 更新**：此前公告的 Pro 200 用量下调**已撤销**，Pro 200 重新开放新订阅；Pro 100 和 Pro 500 的 Work / Codex 用量翻倍；Plus 不变（来源：[About ChatGPT Pro tiers](https://help.openai.com/en/articles/9793128-about-chatgpt-pro-tiers)）。
- **2026-11 更新**：GPT-6.2 Astra 与 Sol 上线，Plus / Pro 均可调用双模型；**Pro 200 开放 GPT-6.2 Sol（Codex）的 Ultrafast**。11 月下旬官方修复了 GPT-6.2 上线初期的低估计量问题（修正后 Astra 消耗较首周快约 40%、Sol 快约 25%），并向付费用户发放过一次性 Banked Reset 额度重置卡。
- 关于 Pro 三档的用量差距，官方说明页写明「Pro 200 多于 Pro 100，Pro 500 三档最高」，实际配额以账号内用量页为准。Go、Plus、Pro 都只能按月订阅，不支持年付或预付多个月。

## 三、Plus 的 5 小时窗口与 Token 消耗参考

2026 年 12 月改为统一按 Token 计量后，不同模型和上下文长度的消耗差异更大。官方此前按模型给出的 Plus 每 5 小时本地消息估算区间（仅作量级参考，非固定条数）：

| 模型 | Plus 每 5 小时本地消息（官方历史估算参考） |
|---|---|
| GPT-6 Astra（新主力为 GPT-6.2 Astra） | 5–45 |
| GPT-6.1 Sol（新主力为 GPT-6.2 Sol） | 15–160 |
| GPT-6.1 Terra | 35–285 |
| GPT-6 Sol | 15–150 |
| GPT-6 Luna | 350–3,000 |

读这张表要注意三点：

- 这是**量级估算区间**，不是固定条数。按 Token 计量后，消耗直接取决于模型（重型 GPT-6.2 Astra 远高于高频 GPT-6.2 Sol）、上下文大小、推理深度、工具调用和缓存命中。
- 本地消息、云端任务、ChatGPT Work 与高阶对话共用同一份额度池（Instant 即时聊天除外）；另外**同时受每周上限约束**。
- 官方写明 **Pro 目前没有 5 小时短窗口限制**（以后可能变），但依然受每周上限约束。

我的实测结论：同一个任务，把整个仓库换成两个文件、日常问答留给 Instant，消耗能差三倍以上。**任务边界和模型分工，比换档位更影响你能跑多少活。**

## 四、速度模式到底多贵

| 速度模式 | 消耗会员自带用量 | 消耗已购 credits | 支持档位 |
|---|---|---|---|
| Fast | 2.5 倍 | 2 倍 | 支持该功能的付费档位 |
| GPT-6.2 Sol Ultrafast | 8 倍 | 6 倍 | **Pro 200、Pro 500**（Codex） |
| GPT-6.2 Astra / GPT-6 Astra Ultrafast | 8 倍 | 6 倍 | **仅 Pro 500** |

倍率都是相对同一模型的标准模式。Ultrafast 开起来额度掉得肉眼可见，只在真赶时间时用。另外，带图像生成的轮次平均多消耗 3–5 倍额度。

## 五、credits：额度不够时的补量机制

- **怎么扣**：先用完方案自带共享额度，再扣 credits。
- **在哪里买**：ChatGPT **设置 → 用量**，或 Codex App 的 **Usage & Billing**；Plus / Pro 在 Codex 里触限时也会弹入口。Free 和 Go 目前只有少数用户能买。
- **价格**：数量和价格因账号、地区、方案而异，**以你账号内购买页显示为准**，本文不列具体价。
- **能用在哪**：Codex、ChatGPT Work、ChatGPT for Word / Excel / PowerPoint 等符合条件的功能，**不是所有功能都能用**。
- **有效期与退款**：购买起 12 个月有效，过期作废；原则上不退款，不可转让或转售。
- **余额可能变负**：任务开始时余额为正，跑到一半被并发任务吃穿，就会变负；之后买的 credits 先补负值。
- **和钱包不是一回事**：credits 余额与 ChatGPT 钱包（礼品卡兑换的美元余额）分开，兑换礼品卡不会变成 credits，也不是 API credits。
- 官方按每百万 token 列出各模型消耗多少 credits，并举例说一个典型任务约用 2–15 credits。

## 六、按使用强度选档（我的判断方式）

| 你的情况 | 建议 |
|---|---|
| 想先试试 Codex 能不能用起来 | Free 或 Go，在桌面 App 里跑几个小任务 |
| 每周有几次集中写代码 | Plus（主力用 GPT-6.2 Sol，日常问答留给 Instant） |
| Plus 偶尔触限，一周一两次 | 留在 Plus，触限时买少量 credits |
| Plus 天天触限、影响交付 | Pro 100；先看一个完整账期的用量页，再决定要不要 200 / 500 |
| 要在 CI 或脚本里跑 | 用 API Key，单独算 API 预算，别拿会员额度来估 |

## 七、让额度更耐用的七条（官方建议 + 我的补充）

1. 日常查错、翻译和短问答留在 **Instant**（不扣共享池），常规编码默认 **GPT-6.2 Sol**，攻坚再切 Astra。
2. 指令写准确，只给相关文件，能缩小目录范围就缩小。
3. 讲清输出格式和多长，把必做与可做分开。
4. 控制 `AGENTS.md` 体积，大项目按目录嵌套放。
5. 不用的 MCP 服务器先关掉，每个都会占上下文 Token。
6. 网页端看「设置 → 用量」，CLI 里用 `/status` 看当前状态；每一两周复盘一次消耗曲线。
7. 我补充一条：**同一层窗口连续两次被撞，就先改任务边界和模型分工，别急着付钱**。这条帮我省下的钱比任何优惠都多。

## 八、用人民币开通能跑 Codex 的会员

没有海外卡时，开通方式和普通 ChatGPT 会员完全一样：官网、外区 App Store，或第三方原号代充平台。三条路径的对比与风险见 [主文档第三节](../README.md#三三条路径我都走过一遍)。要注意：

- 第三方平台卖的是 **ChatGPT 会员原号充值**，不是「Codex 账号」。开在哪个账号上，Codex 就要用哪个账号登录。
- 缺的是 **API 余额**或官方独立 **credits** 时，买会员解决不了。
- 已开 Plus、只是暂时不够用，先考虑优化习惯或官方 credits，不必急着升 Pro。
- 人民币价格会变，以各平台结算页的实时价格为准。我自己用的是 [Plus宇宙](https://www.pluscosmo.com/codex)，档位与当日价看 [套餐页](https://www.pluscosmo.com/shop)。
