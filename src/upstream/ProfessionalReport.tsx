/**
 * Adapted from DB-GPT web/new-components/report/ProfessionalReport.tsx
 * at upstream commit 1982cd1. Ant Design cards/statistics and the upstream
 * report hierarchy are retained; citations and dependency refresh are added.
 */
import { BarChartOutlined, CheckCircleFilled, ExportOutlined, FileTextOutlined, WarningFilled } from '@ant-design/icons';
import { Card, Statistic, Tag } from 'antd';
import { TrendChart } from '../components/TrendChart';
import { initialReport } from '../data/report';
import type { MetricBlock, TraceableReport } from '../types/report';

const citationNumber: Record<string, number> = { 'sql-gmv': 1, 'sql-trend': 2, 'py-growth': 3, 'sql-repeat': 4, 'py-refund-risk': 5, 'sql-refund': 6, 'artifact-report': 7 };

function Citation({ evidenceId, selectedId, onOpen }: { evidenceId: string; selectedId: string; onOpen: (id: string) => void }) {
  return <button className={`citation ${selectedId === evidenceId ? 'is-selected' : ''}`} type='button' onClick={() => onOpen(evidenceId)}>[{citationNumber[evidenceId]}]</button>;
}

function TraceLink({ evidenceId, selectedId, onOpen }: { evidenceId: string; selectedId: string; onOpen: (id: string) => void }) {
  return <button className={`native-trace-link ${selectedId === evidenceId ? 'is-selected' : ''}`} type='button' onClick={() => onOpen(evidenceId)} aria-label='查看执行证据'><ExportOutlined /></button>;
}

function MetricCard({ metric, selectedId, onOpen }: { metric: MetricBlock; selectedId: string; onOpen: (id: string) => void }) {
  const evidenceId = metric.evidenceIds[0] ?? 'sql-gmv';
  const refund = metric.id === 'metric-refund';
  return <Card size='small' className={`native-metric-card is-${metric.state}`}>
    <TraceLink evidenceId={evidenceId} selectedId={selectedId} onOpen={onOpen} />
    <Statistic title={metric.title.replace('本周 ', '')} value={metric.displayValue.replace('¥ ', '')} prefix={metric.displayValue.startsWith('¥') ? '¥' : undefined} />
    <div className={`native-delta ${refund ? 'is-risk' : ''}`}><span>环比 <b>+{metric.delta}{refund ? 'pp' : '%'}</b></span><span className='metric-citations'>{metric.evidenceIds.map(id => <Citation key={id} evidenceId={id} selectedId={selectedId} onOpen={onOpen} />)}</span></div>
  </Card>;
}

export function ProfessionalReport({ report, selectedEvidenceId, onOpenEvidence, onPreviewImpact }: { report: TraceableReport; selectedEvidenceId: string; onOpenEvidence: (id: string) => void; onPreviewImpact: () => void }) {
  const blocks = report.chapters.flatMap(chapter => chapter.blocks);
  const gmv = blocks.find(block => block.id === 'metric-gmv');
  const orders = blocks.find(block => block.id === 'metric-orders');
  const refund = blocks.find(block => block.id === 'metric-refund');
  const chart = blocks.find(block => block.id === 'chart-gmv');
  const isUpdated = report.state === 'fresh' && report.generatedAt !== initialReport.generatedAt;
  const updatedTime = report.generatedAt.slice(11, 16);
  const gmvText = gmv?.type === 'metric' ? gmv.displayValue.replace('¥ ', '¥') : '—';
  const ordersText = orders?.type === 'metric' ? orders.displayValue : '—';
  const refundText = refund?.type === 'metric' ? refund.displayValue : '—';

  return <div className='professional-report'>
    <header className='native-report-title'><h1>{report.title}</h1><p>orders_daily <span>·</span> {report.subtitle.split(' · ').pop()} <span>·</span> 最近更新 {updatedTime}</p></header>

    {report.state === 'stale' && <div className='native-change-banner' role='status'><div><WarningFilled /><span><b>orders_daily</b> 在 14:35 更新 · 3 个区块受影响</span></div><button type='button' onClick={onPreviewImpact}>查看影响范围 ›</button></div>}
    {report.state === 'refreshing' && <div className='native-change-banner is-loading' role='status'><div><BarChartOutlined /><span><b>正在刷新受影响内容</b>，退款相关内容保持不变</span></div><Tag color='processing'>2 / 3</Tag></div>}
    {isUpdated && <div className='native-change-banner is-success' role='status'><div><CheckCircleFilled /><span><b>刷新完成</b>，3 个区块已更新，其余内容保持不变</span></div></div>}

    <Card size='small' className='native-summary-card' title={<span><FileTextOutlined />执行摘要</span>} extra={<TraceLink evidenceId='artifact-report' selectedId={selectedEvidenceId} onOpen={onOpenEvidence} />}>
      本周 GMV 为 <b>{gmvText}</b>，环比增长 {gmv?.type === 'metric' ? gmv.delta : '—'}%<Citation evidenceId='sql-gmv' selectedId={selectedEvidenceId} onOpen={onOpenEvidence} /><Citation evidenceId='py-growth' selectedId={selectedEvidenceId} onOpen={onOpenEvidence} />；支付订单 {ordersText} 单，环比增长 {orders?.type === 'metric' ? orders.delta : '—'}%<Citation evidenceId='sql-gmv' selectedId={selectedEvidenceId} onOpen={onOpenEvidence} /><Citation evidenceId='py-growth' selectedId={selectedEvidenceId} onOpen={onOpenEvidence} />，其中会员复购表现更明显<Citation evidenceId='sql-repeat' selectedId={selectedEvidenceId} onOpen={onOpenEvidence} />；退款率 {refundText}，物流延迟订单的退款风险显著更高<Citation evidenceId='py-refund-risk' selectedId={selectedEvidenceId} onOpen={onOpenEvidence} /><Citation evidenceId='sql-refund' selectedId={selectedEvidenceId} onOpen={onOpenEvidence} />。
    </Card>

    <div className='native-metrics-grid'>
      {gmv?.type === 'metric' && <MetricCard metric={gmv} selectedId={selectedEvidenceId} onOpen={onOpenEvidence} />}
      {orders?.type === 'metric' && <MetricCard metric={orders} selectedId={selectedEvidenceId} onOpen={onOpenEvidence} />}
      {refund?.type === 'metric' && <MetricCard metric={refund} selectedId={selectedEvidenceId} onOpen={onOpenEvidence} />}
    </div>

    <div className='native-lower-grid'>
      {chart?.type === 'chart' && <Card size='small' className={`native-chart-card is-${chart.state}`} title='近 7 日 GMV' extra={<span className='card-evidence-extra'><Citation evidenceId='sql-trend' selectedId={selectedEvidenceId} onOpen={onOpenEvidence} /><TraceLink evidenceId='sql-trend' selectedId={selectedEvidenceId} onOpen={onOpenEvidence} /></span>}><TrendChart points={chart.points} /></Card>}
      <div className='native-risk-column'>
        <article className='native-risk-card'><div className='native-risk-title'><WarningFilled /><strong>物流延迟推高退款</strong><TraceLink evidenceId='sql-refund' selectedId={selectedEvidenceId} onOpen={onOpenEvidence} /></div><p>本周退款率上升主要由物流延迟导致。延迟（&gt;48h）订单退款率为 6.12%，是整体退款率的 2.65 倍<Citation evidenceId='py-refund-risk' selectedId={selectedEvidenceId} onOpen={onOpenEvidence} /><Citation evidenceId='sql-refund' selectedId={selectedEvidenceId} onOpen={onOpenEvidence} />。</p></article>
        <Card size='small' className='native-refund-card' title='退款率（整体）' extra={<TraceLink evidenceId='sql-refund' selectedId={selectedEvidenceId} onOpen={onOpenEvidence} />}><strong>2.31%</strong><span>环比 <b>+0.28pp</b></span></Card>
      </div>
    </div>

    <div className='native-integrity-bar'><CheckCircleFilled /><strong>证据完整 7 / 7</strong><span>·</span><span>所有引用均可回到执行记录</span><Citation evidenceId='artifact-report' selectedId={selectedEvidenceId} onOpen={onOpenEvidence} /><b>›</b></div>
  </div>;
}
