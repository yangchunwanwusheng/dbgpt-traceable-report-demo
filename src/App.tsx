import {
  AppstoreOutlined,
  BarChartOutlined,
  BoxPlotOutlined,
  BranchesOutlined,
  CheckCircleFilled,
  CommentOutlined,
  ControlOutlined,
  DatabaseOutlined,
  DownloadOutlined,
  FileTextOutlined,
  LoadingOutlined,
  ReloadOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import { Button, ConfigProvider, Modal, message } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';
import { TraceEvidencePanel } from './components/TraceEvidencePanel';
import { initialReport, refreshedReport, withDependencyState } from './data/report';
import type { TraceableReport } from './types/report';
import { AnalysisProcess } from './upstream/AnalysisProcess';
import { DbGptSider } from './upstream/DbGptSider';
import { ProfessionalReport } from './upstream/ProfessionalReport';
import { toReportMarkdown } from './utils/reportMarkdown';

const changedEvidenceIds = ['sql-gmv'] as const;
const initiallyStaleReport = withDependencyState(initialReport, 'stale', changedEvidenceIds);

function ProductNav() {
  const items = [
    [<AppstoreOutlined />, 'App'],
    [<BranchesOutlined />, 'AWEL Flow'],
    [<BoxPlotOutlined />, 'Models'],
    [<DatabaseOutlined />, 'Database'],
    [<ControlOutlined />, 'Knowledge'],
    [<CommentOutlined />, 'Prompt'],
    [<ThunderboltOutlined />, 'Skills'],
  ] as const;
  return <nav className='product-nav' aria-label='产品导航'>{items.map(([icon, label]) => <a className={label === 'Database' ? 'is-active' : ''} href={`#${label}`} key={label}>{icon}{label}</a>)}</nav>;
}

export default function App() {
  const [report, setReport] = useState<TraceableReport>(initiallyStaleReport);
  const [selectedEvidenceId, setSelectedEvidenceId] = useState('sql-trend');
  const [locatedStepId, setLocatedStepId] = useState<string>();
  const [impactOpen, setImpactOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const locateTimer = useRef<number | undefined>(undefined);
  const [messageApi, contextHolder] = message.useMessage();

  const selectedEvidence = useMemo(
    () => report.evidences.find(item => item.id === selectedEvidenceId) ?? initialReport.evidences[0]!,
    [report.evidences, selectedEvidenceId],
  );

  useEffect(() => () => {
    window.clearTimeout(timer.current);
    window.clearTimeout(locateTimer.current);
  }, []);

  const openEvidence = (id: string) => {
    setSelectedEvidenceId(id);
  };

  const exportMarkdown = () => {
    const markdown = toReportMarkdown(report);
    const url = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = '电商经营周报.md';
    link.click();
    URL.revokeObjectURL(url);
    void messageApi.success('Markdown 已导出');
  };

  const locateEvidence = () => {
    const stepId = selectedEvidence.kind === 'python'
      ? 'analysis-step-python'
      : selectedEvidence.kind === 'artifact'
        ? 'analysis-step-report'
        : 'analysis-step-sql';
    setLocatedStepId(stepId);
    window.clearTimeout(locateTimer.current);
    window.requestAnimationFrame(() => document.getElementById(stepId)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    locateTimer.current = window.setTimeout(() => setLocatedStepId(undefined), 1800);
  };

  const startRefresh = () => {
    setImpactOpen(false);
    setReport(current => withDependencyState(current, 'refreshing', changedEvidenceIds));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setReport(refreshedReport);
      void messageApi.success('刷新完成：3 个区块已更新');
    }, 1500);
  };

  const isBusy = report.state === 'refreshing';
  const isFresh = report.state === 'fresh';

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#0069fe', colorSuccess: '#0e7f52', colorWarning: '#faad14', borderRadius: 8, fontFamily: 'Inter, "PingFang SC", "Microsoft YaHei", sans-serif' } }}>
      {contextHolder}
      <div className='workspace-shell'>
        <DbGptSider />
        <main className='workspace-main'>
          <header className='workspace-topbar'><ProductNav /></header>
          <header className='task-topbar'>
            <div className='task-heading'><strong>复购与退款分析</strong><span><CheckCircleFilled /> 已完成</span></div>
            <div className='top-actions'>
              <Button icon={<DownloadOutlined />} onClick={exportMarkdown}>导出 Markdown</Button>
              <Button type='primary' icon={isBusy ? <LoadingOutlined spin /> : <ReloadOutlined />} disabled={isBusy || isFresh} onClick={() => setImpactOpen(true)}>
                {isBusy ? '正在刷新' : isFresh ? '已是最新' : '刷新受影响内容'}
              </Button>
            </div>
          </header>
          <div className='workspace-grid'>
            <AnalysisProcess selectedId={selectedEvidenceId} locatedStepId={locatedStepId} onOpen={openEvidence} />
            <section className='report-workspace' aria-label='报告正文'>
              <ProfessionalReport report={report} selectedEvidenceId={selectedEvidenceId} onOpenEvidence={openEvidence} onPreviewImpact={() => setImpactOpen(true)} />
            </section>
            <TraceEvidencePanel evidence={selectedEvidence} evidences={report.evidences} onSelect={openEvidence} onLocate={locateEvidence} />
          </div>
        </main>
      </div>

      <Modal
        title='刷新影响范围'
        open={impactOpen}
        onCancel={() => setImpactOpen(false)}
        footer={[
          <Button key='cancel' onClick={() => setImpactOpen(false)}>暂不刷新</Button>,
          <Button key='refresh' type='primary' icon={<ReloadOutlined />} onClick={startRefresh}>刷新受影响内容</Button>,
        ]}
      >
        <div className='impact-summary'>
          <p><b>orders_daily</b> 的内容哈希已变化。依赖关系计算得到 3 个受影响区块：</p>
          <ul>
            <li><BarChartOutlined /><span><b>GMV</b><small>重跑 SQL 并更新指标</small></span></li>
            <li><BarChartOutlined /><span><b>支付订单</b><small>复用同一查询结果</small></span></li>
            <li><FileTextOutlined /><span><b>执行摘要</b><small>基于新结果重新生成文本</small></span></li>
          </ul>
          <div className='unaffected-note'><CheckCircleFilled />退款率与退款洞察不受影响，将保留当前结果。</div>
        </div>
      </Modal>
    </ConfigProvider>
  );
}
