# 从 Issue / PR 反推 DB-GPT 社区偏好

> 调研时间：2026-08-15。以下结论来自公开仓库的近期 PR、维护者评论、贡献指南和代码检查配置。它们是对公开信号的归纳，不代表维护者未公开表达的立场。

## 一、样本与边界

通过 GitHub API 抽样了 2026-06-01 以来最近更新的 10 个已合并 PR 和 10 个关闭未合并 PR，并重点阅读了与改动边界、前端、测试和运行时接入有关的讨论。

样本显示：

- 最近 10 个已合并 PR 的文件数中位数为 **2**，新增行数中位数约为 **49**；
- 但社区并非拒绝所有大 PR：已合并的 [#3182](https://github.com/eosphoros-ai/DB-GPT/pull/3182) 修改 25 个文件、增加 3338 行，经过 11 个 commit 和多轮审查后仍被接受；
- 关闭未合并的 PR 既有上百文件的大改，也有 1—2 个文件的小改，因此“体量大”不是充分原因，**范围是否一致、是否进入真实运行路径、是否有可复现验证**更重要。

## 二、能够直接观察到的偏好

### 1. 沿用已有抽象，比另起体系更容易被接受

已合并的 [#3178](https://github.com/eosphoros-ai/DB-GPT/pull/3178) 为 MaxCompute 增加数据源支持。贡献者没有设计新的连接框架，而是把现有 `RDBMSConnector` 和 `conn_hive.py` 当作邻近模板，只覆盖仓库特有的差异。维护者明确认可“clean and consistent with the existing RDBMS connectors”。

对本项目的启示：Report schema、evidence 和 refresh 应接在 DB-GPT 现有执行链、serve 分层和 `ProfessionalReport` 上，而不是新建一套平行的“报告平台”。

### 2. 代码必须进入真实运行路径，只有独立能力和单元测试仍不够

关闭的 [#3120](https://github.com/eosphoros-ai/DB-GPT/pull/3120) 提供了鲁棒 JSON 修复工具并附带 12 个测试，但维护者指出仓库没有真实调用方迁移，缺少运行时效果和集成回归验证。

对本项目的启示：不能只实现漂亮的 Pydantic schema。至少要让现有 report operator 或一条真实报告生成链产出它，并用前后端契约 fixture 与端到端样例证明它确实被消费。

### 3. 标题、说明与实际 diff 必须一致

关闭的 [#3088](https://github.com/eosphoros-ai/DB-GPT/pull/3088) 被维护者明确评价为“changes significantly deviates from the title”且改动过多。问题不只是 107 个文件，而是 PR 标题描述的内存上限修复与实际 diff 范围不匹配。

对本项目的启示：未来应拆分为 schema/contract、evidence adapter、refresh semantics、frontend rendering 等可独立验收的 PR，每个 PR 只承诺一个清晰结果。

### 4. 视觉与格式一致性是实质要求

关闭的 [#3154](https://github.com/eosphoros-ai/DB-GPT/pull/3154) 即使只是修复 README 图片文字，维护者仍反复要求与原图保持一致的 style and format。说明“能显示”不足以通过审阅，融入既有视觉语言本身就是质量标准。

对本原型的影响：沿用 DB-GPT 的 `#0069fe` 主色、`#151622` 深色报告头、Ant Design 交互密度和现有 `ProfessionalReport` 信息结构，没有另做一套紫色渐变式 AI Dashboard。

### 5. 可复现验证和诚实披露比“全部通过”更可信

[#3178](https://github.com/eosphoros-ai/DB-GPT/pull/3178) 的贡献者明确说明没有 MaxCompute 账号、未做真实端到端连接，同时列出已经完成的编译和 URL 构造验证。维护者据此指出真正阻塞主流程的问题，贡献者修复后再进入合并。

对本项目的启示：申请书和 PR 应分清“已测试”“mock 验证”“尚无环境验证”，并给导师可复现命令，而不是笼统写测试通过。

### 6. 维护者重视安全、协议兼容与 i18n

近期审查规则特别关注：

- SQL 必须通过 datasource connector，具备只读、行数限制和 timeout；
- Python/任意代码必须进入受限 sandbox；
- Markdown、HTML、URL 和 artifact 均按不可信内容处理；
- 前端 API 类型与后端 schema、状态枚举及历史数据反序列化保持一致；
- 英文和中文 locale key 同步；
- 前端验证应包含 typecheck/build，后端遵循 ruff、mypy 与测试要求。

这些不是演示页面必须实现的生产能力，但应进入申请方案、数据模型和测试计划。

## 三、对 PR #3191 的谨慎解读

[#3191](https://github.com/eosphoros-ai/DB-GPT/pull/3191) 在一个 PR 中同时加入公开资料搜索、HTML/PDF 解析、LLM 抽取、持久化、趋势分析、报告生成、Skill、Serve API 和前端页面，共修改 38 个文件，增加约 3790 行。自动审查发现安全、依赖、阻塞 I/O、上传限制和缺少定向测试等多类风险；该 PR 随后关闭且未合并。

公开讨论中没有维护者写明关闭原因，所以不能把“社区反对大 PR”当作确定事实。更稳妥的结论是：**这种跨越多层、同时引入外部采集和执行风险的交付方式，会显著提高审查成本和不确定性；而同一仓库也确实合并过经过多轮审查、范围一致的大 PR。**

## 四、转化为本项目申请策略

1. 演示只展示最终交互，不伪装成已经完成的上游实现；
2. 方案从现有 `ProfessionalReport` 和真实执行链延伸，不另起平行包；
3. 第一阶段锁定统一 schema、稳定 evidence ID 和粗粒度 refresh；
4. 每个阶段都给出真实调用方、fixture、失败状态和可复现测试；
5. 将 sandbox、只读 SQL、HTML/Markdown 清洗和 i18n 写进设计约束；
6. 未来 PR 按维护者可独立审阅的边界拆分，避免一次性跨越全部层级。
