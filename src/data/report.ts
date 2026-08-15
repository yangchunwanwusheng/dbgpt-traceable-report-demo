import type { Evidence, TraceableReport } from '../types/report';

const evidence: readonly Evidence[] = [
  {
    id: 'sql-gmv',
    kind: 'sql',
    title: 'GMV 与订单量聚合',
    source: 'mysql://analytics/orders_daily (read-only)',
    executedAt: '2026-08-15 14:32:08 +08:00',
    durationMs: 184,
    rowCount: 1,
    checksum: 'sha256:8f23…71ac',
    content: `SELECT\n  SUM(paid_amount) AS gmv,\n  COUNT(DISTINCT order_id) AS orders\nFROM analytics.orders_daily\nWHERE paid_at >= '2026-08-08'\n  AND paid_at < '2026-08-15';`,
    resultPreview: [{ gmv: 1286430, orders: 18427 }],
  },
  {
    id: 'sql-trend',
    kind: 'sql',
    title: '七日 GMV 趋势',
    source: 'mysql://analytics/orders_daily (read-only)',
    executedAt: '2026-08-15 14:32:09 +08:00',
    durationMs: 223,
    rowCount: 7,
    checksum: 'sha256:1b9c…e203',
    content: `SELECT\n  DATE(paid_at) AS day,\n  SUM(paid_amount) AS gmv\nFROM analytics.orders_daily\nWHERE paid_at >= '2026-08-08'\n  AND paid_at < '2026-08-15'\nGROUP BY DATE(paid_at)\nORDER BY day;`,
    resultPreview: [
      { day: '08-08', gmv: 162400 },
      { day: '08-09', gmv: 171600 },
      { day: '08-10', gmv: 168900 },
      { day: '08-11', gmv: 180300 },
    ],
  },
  {
    id: 'py-growth',
    kind: 'python',
    title: '环比与异常日计算',
    source: 'sandbox://python/run-43cfe2',
    executedAt: '2026-08-15 14:32:10 +08:00',
    durationMs: 91,
    rowCount: 7,
    checksum: 'sha256:44d2…c8f0',
    content: `weekly_gmv = frame['gmv'].sum()\nprevious_gmv = previous_frame['gmv'].sum()\ngmv_growth = (weekly_gmv / previous_gmv - 1) * 100\norders_growth = (frame['orders'].sum() / previous_frame['orders'].sum() - 1) * 100`,
    resultPreview: [{ weekly_gmv: 1286430, gmv_wow_growth: 12.4, orders_wow_growth: 8.7 }],
  },
  {
    id: 'sql-repeat',
    kind: 'sql',
    title: '会员复购订单分群',
    source: 'mysql://analytics/orders_daily (read-only)',
    executedAt: '2026-08-15 14:32:10 +08:00',
    durationMs: 196,
    rowCount: 3,
    checksum: 'sha256:61ab…9df4',
    content: `SELECT\n  member_level,\n  COUNT(DISTINCT order_id) AS orders,\n  SUM(CASE WHEN order_seq > 1 THEN 1 ELSE 0 END) AS repeat_orders\nFROM analytics.orders_daily\nWHERE paid_at >= '2026-08-08'\nGROUP BY member_level\nORDER BY repeat_orders DESC;`,
    resultPreview: [
      { member_level: 'gold', orders: 6284, repeat_orders: 2316 },
      { member_level: 'silver', orders: 7842, repeat_orders: 1974 },
      { member_level: 'standard', orders: 4301, repeat_orders: 623 },
    ],
  },
  {
    id: 'py-refund-risk',
    kind: 'python',
    title: '物流延迟退款风险计算',
    source: 'sandbox://python/run-a125d7',
    executedAt: '2026-08-15 14:32:11 +08:00',
    durationMs: 76,
    rowCount: 1,
    checksum: 'sha256:bd72…84e1',
    content: `delay_rate = delayed_orders['is_refund'].mean() * 100\noverall_rate = orders['is_refund'].mean() * 100\nrisk_multiple = delay_rate / overall_rate`,
    resultPreview: [{ delay_refund_rate: 6.12, overall_refund_rate: 2.31, risk_multiple: 2.65 }],
  },
  {
    id: 'sql-refund',
    kind: 'sql',
    title: '退款率与原因分布',
    source: 'mysql://analytics/refunds_daily (read-only)',
    executedAt: '2026-08-15 14:32:11 +08:00',
    durationMs: 167,
    rowCount: 4,
    checksum: 'sha256:2ac1…80bd',
    content: `SELECT\n  reason_group,\n  COUNT(*) AS refund_count,\n  SUM(refund_amount) AS refund_amount\nFROM analytics.refunds_daily\nWHERE created_at >= '2026-08-08'\nGROUP BY reason_group\nORDER BY refund_amount DESC;`,
    resultPreview: [
      { reason_group: '物流延迟', refund_count: 163, refund_amount: 28491 },
      { reason_group: '商品破损', refund_count: 97, refund_amount: 17620 },
      { reason_group: '描述不符', refund_count: 74, refund_amount: 14902 },
    ],
  },
  {
    id: 'artifact-report',
    kind: 'artifact',
    title: '报告数据快照',
    source: 'artifact://report/rpt-weekly-0825/current.json',
    executedAt: '2026-08-15 14:32:12 +08:00',
    durationMs: 12,
    checksum: 'sha256:97fe…41d7',
    content: 'Report schema snapshot · current successful result',
    resultPreview: [{ chapters: 3, blocks: 7, evidence_refs: 11 }],
  },
];

export const initialReport: TraceableReport = {
  id: 'rpt-weekly-0825',
  title: '电商经营周报',
  subtitle: '订单、增长与售后风险 · 2026/08/08—2026/08/14',
  generatedAt: '2026-08-15 14:32:12',
  dataCutoff: '2026-08-15 00:00:00',
  state: 'fresh',
  chapters: [
    {
      id: 'overview',
      title: '01 / 核心经营概览',
      description: '从本周成交与订单结构判断整体经营状态。',
      blocks: [
        {
          id: 'metric-gmv',
          type: 'metric',
          title: '本周 GMV',
          value: 1286430,
          displayValue: '¥ 1,286,430',
          delta: 12.4,
          deltaLabel: '较上周',
          evidenceIds: ['sql-gmv', 'py-growth'],
          state: 'fresh',
        },
        {
          id: 'metric-orders',
          type: 'metric',
          title: '支付订单',
          value: 18427,
          displayValue: '18,427',
          delta: 8.7,
          deltaLabel: '较上周',
          evidenceIds: ['sql-gmv', 'py-growth'],
          state: 'fresh',
        },
        {
          id: 'summary',
          type: 'text',
          title: '经营摘要',
          content: '本周成交额与订单量同步增长，客单价略有提升。增长主要集中在周三至周五，周末流量转化仍有提升空间。',
          evidenceIds: ['sql-gmv', 'sql-trend', 'py-growth'],
          state: 'fresh',
        },
      ],
    },
    {
      id: 'growth',
      title: '02 / 增长节奏',
      description: '查看每日变化，并保留指标背后的查询与计算步骤。',
      blocks: [
        {
          id: 'chart-gmv',
          type: 'chart',
          title: '近七日 GMV',
          description: '实线为本周，虚线为上周同期。',
          points: [
            { label: '08-08', value: 162.4, comparison: 148.8 },
            { label: '08-09', value: 171.6, comparison: 151.2 },
            { label: '08-10', value: 168.9, comparison: 156.7 },
            { label: '08-11', value: 180.3, comparison: 159.1 },
            { label: '08-12', value: 207.5, comparison: 169.4 },
            { label: '08-13', value: 216.8, comparison: 176.3 },
            { label: '08-14', value: 178.9, comparison: 183.0 },
          ],
          evidenceIds: ['sql-trend', 'py-growth'],
          state: 'fresh',
        },
        {
          id: 'insight-growth',
          type: 'insight',
          title: '增长驱动',
          tone: 'positive',
          content: '周三至周五贡献了本周 54.2% 的增量，其中会员复购订单增长最明显。',
          evidenceIds: ['sql-trend', 'py-growth', 'sql-repeat'],
          state: 'fresh',
        },
      ],
    },
    {
      id: 'risk',
      title: '03 / 售后风险',
      description: '区分模型生成的判断与可核验的执行结果。',
      blocks: [
        {
          id: 'metric-refund',
          type: 'metric',
          title: '退款率',
          value: 2.31,
          displayValue: '2.31%',
          delta: 0.42,
          deltaLabel: '较上周',
          evidenceIds: ['py-refund-risk', 'sql-refund'],
          state: 'fresh',
        },
        {
          id: 'insight-risk',
          type: 'insight',
          title: '需关注：物流延迟',
          tone: 'warning',
          content: '物流延迟已成为退款金额最高的原因，建议进一步按仓库和承运商拆分。该建议来自结果解释，不等同于已执行的结论。',
          evidenceIds: ['py-refund-risk', 'sql-refund'],
          state: 'fresh',
        },
      ],
    },
  ],
  evidences: evidence,
  dependencies: [
    { from: 'sql-gmv', to: 'metric-gmv' },
    { from: 'sql-gmv', to: 'metric-orders' },
    { from: 'sql-gmv', to: 'summary' },
    { from: 'sql-trend', to: 'py-growth' },
    { from: 'sql-trend', to: 'summary' },
    { from: 'py-growth', to: 'metric-gmv' },
    { from: 'py-growth', to: 'chart-gmv' },
    { from: 'py-growth', to: 'insight-growth' },
    { from: 'py-growth', to: 'summary' },
    { from: 'sql-repeat', to: 'metric-orders' },
    { from: 'sql-repeat', to: 'insight-growth' },
    { from: 'py-refund-risk', to: 'metric-refund' },
    { from: 'py-refund-risk', to: 'insight-risk' },
    { from: 'sql-refund', to: 'metric-refund' },
    { from: 'sql-refund', to: 'insight-risk' },
    { from: 'metric-gmv', to: 'artifact-report' },
    { from: 'chart-gmv', to: 'artifact-report' },
    { from: 'insight-risk', to: 'artifact-report' },
    { from: 'sql-repeat', to: 'artifact-report' },
    { from: 'py-refund-risk', to: 'artifact-report' },
  ],
};

export const refreshedReport: TraceableReport = {
  ...initialReport,
  generatedAt: '2026-08-15 14:38:26',
  dataCutoff: '2026-08-15 14:35:00',
  chapters: initialReport.chapters.map(chapter => ({
    ...chapter,
    blocks: chapter.blocks.map(block => {
      if (block.id === 'metric-gmv' && block.type === 'metric') {
        return { ...block, value: 1302180, displayValue: '¥ 1,302,180' };
      }
      if (block.id === 'metric-orders' && block.type === 'metric') {
        return { ...block, value: 18603, displayValue: '18,603' };
      }
      if (block.id === 'summary' && block.type === 'text') {
        return { ...block, content: '补录订单使本周成交额上调 15,750 元。整体增长判断不变，受影响区块已完成刷新。' };
      }
      return block;
    }),
  })),
  evidences: evidence.map(item => item.id === 'sql-gmv'
    ? {
        ...item,
        executedAt: '2026-08-15 14:38:25 +08:00',
        checksum: 'sha256:bc72…b918',
        resultPreview: [{ gmv: 1302180, orders: 18603 }],
      }
    : item),
};

export function withDependencyState(
  report: TraceableReport,
  state: TraceableReport['state'],
  changedEvidenceIds: readonly string[],
): TraceableReport {
  const affectedIds = new Set(changedEvidenceIds);
  let discoveredNewNode = true;

  while (discoveredNewNode) {
    discoveredNewNode = false;
    for (const edge of report.dependencies) {
      if (affectedIds.has(edge.from) && !affectedIds.has(edge.to)) {
        affectedIds.add(edge.to);
        discoveredNewNode = true;
      }
    }
  }

  return {
    ...report,
    state,
    chapters: report.chapters.map(chapter => ({
      ...chapter,
      blocks: chapter.blocks.map(block => (affectedIds.has(block.id) ? { ...block, state } : block)),
    })),
  };
}
