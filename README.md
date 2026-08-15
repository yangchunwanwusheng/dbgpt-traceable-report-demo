# DB-GPT 可溯源智能报告演示

这是为开源之夏 2026 项目 **26f420017「构建 Agent 的可溯源数据分析报告能力」**制作的交互演示。

页面使用 mock 数据，用于和导师确认三件事：Agent 的 SQL/Python 分析过程如何沉淀为统一 Report 结构，用户如何从结论回到真实执行证据，以及数据变化后如何只刷新受影响内容。

> 这是申请阶段的交互原型，不连接 DB-GPT 的真实执行链，也不代表最终 schema 或 API 设计。

- [在线演示](https://yangchunwanwusheng.github.io/dbgpt-traceable-report-demo/)
- [源码仓库](https://github.com/yangchunwanwusheng/dbgpt-traceable-report-demo)

![可溯源智能报告](docs/preview.png)

## 演示内容

- 分析过程与报告同屏，展示 SQL、Python、结果和报告之间的生成关系；
- 报告包含 `metric`、`chart`、`insight`、`text` 四类 block，每个结论通过稳定 ID 绑定执行证据；
- 固定证据检查器展示数据源、查询、参数、结果预览、耗时、行数与 checksum；点击引用只更新右栏，不遮挡报告；
- “检测数据变化 → 计算影响范围 → 只刷新受影响内容”的交互闭环；
- 页面沿用 DB-GPT 现有侧栏、顶部导航、Ant Design 控件和蓝青色视觉语言；
- 支持导出 Markdown，并可从证据定位到对应分析步骤；
- fixture 测试保证证据引用和依赖端点都可解析。

## 与 DB-GPT 仓库的对应关系

| 原型中的设计 | 上游现状或题目要求 |
|---|---|
| React + TypeScript + Ant Design | DB-GPT `web/` 当前主要前端技术栈 |
| `#0069fe`、`#e0e7f2`、现有导航与卡片比例 | `web/tailwind.config.js`、`new-components/layout/` 与仓库界面截图 |
| metric/chart/insight/text blocks | 项目要求的统一 Report schema |
| SQL/Python/artifact 独立 evidence | 项目要求的真实执行证据链，而非 LLM 编写的“依据” |
| 变化提示、影响范围和局部刷新状态 | 项目要求的数据变化后刷新能力 |

详细溯源见 [docs/alignment.md](docs/alignment.md)，Issue / PR 社区信号分析见 [docs/community-signals.md](docs/community-signals.md)。

## 上游结构适配

- `src/upstream/DbGptSider.tsx`：参考 `web/new-components/layout/Sider.tsx` 与仓库现有数据源页面外壳；
- `src/upstream/ProfessionalReport.tsx`：适配 `web/new-components/report/ProfessionalReport.tsx` 的 section、Ant Design 组件和报告视觉结构；
- `src/upstream/AnalysisProcess.tsx`：把 DB-GPT Agent 的 SQL/Python 执行过程整理成可点击步骤；
- `src/components/TraceEvidencePanel.tsx`：本演示新增的固定证据检查器，对应题目要求中的 SQL、Python、结果数据与执行信息溯源。

复用基线为 DB-GPT `main @ 1982cd1`。演示没有直接修改上游工作树，便于导师先确认交互边界，再决定正式实现落点。

## 本地运行

```bash
pnpm install
pnpm dev
```

质量检查：

```bash
pnpm test
pnpm typecheck
pnpm build
```

## 部署

`main` 分支更新后，GitHub Actions 会运行测试和构建，并将 `dist/` 发布到 GitHub Pages。

## 边界

- 不连接真实数据库；
- 不执行用户输入的 SQL 或 Python；
- 不修改 DB-GPT 上游工作树；演示组件保留注释，明确标注了所适配的上游文件与提交基线；
- 不代表最终 schema、API 或存储方案；
- 不向 DB-GPT 提交 PR。

## 来源

- [DB-GPT](https://github.com/eosphoros-ai/DB-GPT)
- [开源之夏项目 26f420017](https://summer.ospp.ac.cn/org/prodetail/26f420017?lang=zh&list=pro)
- 上游快照：`main @ 1982cd11fbc2bfe3a1059ada20e9b5545f6e81f8`（2026-08-15 核对）

## License

本演示代码采用 MIT License。DB-GPT 名称和上游项目归其各自权利人所有。
