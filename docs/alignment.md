# 溯源与对齐说明

## 1. 题目要求映射

项目题面要求统一 Report schema，包含章节与 metric、chart、insight、text 等 block；报告内容需要绑定 SQL、Python、图表和结果数据，保留数据源、查询与计算步骤，并在数据变化后支持刷新，同时提供 Markdown/HTML 等展示与证据展开能力。

本原型只验证其中最关键、最适合早期对齐的用户闭环：

1. 用户看到结构化报告；
2. 用户点击结论或图表，回到真实 SQL/Python 与结果快照；
3. 数据发生变化，受影响内容进入 stale；
4. 刷新后写入新版本，而不是原地覆盖旧报告。

## 2. 上游代码依据

### 后端断层

- `packages/dbgpt-app/src/dbgpt_app/scene/chat_dashboard/data_preparation/report_schma.py`
  - `ReportData` 当前主要保存会话、模板和 `charts`；
  - `ChartData` 能保留 `chart_sql` 与 values，但不足以表达章节、混合 block、稳定证据引用和刷新状态。
- `packages/dbgpt-app/src/dbgpt_app/operators/report.py`
  - `ReportAnalystOperator` 接收 Markdown 数据并返回 Markdown 字符串；
  - 字符串适合显示，但不适合作为可验证、可刷新的规范模型。

### 前端基础

- `web/new-components/report/ProfessionalReport.tsx`
  - 已有 metric、chart、table、insight、rawContent 等展示能力；
  - 使用 React、TypeScript、Ant Design 与深灰报告头；
  - 目前没有 evidence ID、依赖关系、刷新状态和版本语义。
- `web/tailwind.config.js`
  - 主色 `#0069fe`，深色 `#151622`，并支持 dark mode。

因此原型没有重新发明一套 BI 页面，而是沿用现有报告视觉语言，在“证据展开”和“刷新反馈”两个缺口上做交互补全。

## 3. 社区偏好与实现取舍

从 `CONTRIBUTING.md`、前端配置和仓库检查规则可以看出：

- 修改需要有测试、格式化、类型检查和可说明的验证路径；
- 前端 API 类型要与后端 schema 一致，不能静默吞掉错误；
- 模型或后端返回的 Markdown、HTML、URL 和 artifact 都应视为不可信内容；
- 中英文 locale 应同步；
- 大改动应拆分，避免跨越过多 package 和职责边界。

近期关闭且未合并的 PR #3191 一次修改 38 个文件、增加约 3790 行，混合采集、解析、存储、API、前端和 skill，并暴露安全、依赖和测试风险。这个案例进一步说明，申请方案应先确定通用 schema 与证据契约，再拆分成可评审的小 PR。

这只是一个强信号而非单一结论。近期 PR 的对比样本、维护者原话和更谨慎的推断见 [community-signals.md](community-signals.md)。

## 4. 为什么独立仓库优于 HTML 附件

- GitHub Pages 给导师一个无需安装的直接入口；
- 源码仓库同时展示目录、类型、fixture 测试和 commit 历史；
- HTML 附件容易被邮箱拦截或禁用脚本，也无法自然展示工程质量；
- 独立仓库能明确与 DB-GPT 上游代码隔离，避免被误解为提前开发或未经讨论的 PR。

推荐邮件呈现顺序：**在线演示 → 30 秒阅读提示 → 源码仓库 → 两个待对齐问题**。
