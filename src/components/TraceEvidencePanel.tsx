import { CheckCircleFilled, CodeOutlined, CopyOutlined, DatabaseOutlined, FileTextOutlined, LinkOutlined, SearchOutlined } from '@ant-design/icons';
import { Tabs, message } from 'antd';
import type { Evidence } from '../types/report';

const citationNumber: Record<string, number> = {
  'sql-gmv': 1,
  'sql-trend': 2,
  'py-growth': 3,
  'sql-repeat': 4,
  'py-refund-risk': 5,
  'sql-refund': 6,
  'artifact-report': 7,
};

function ResultTable({ evidence }: { evidence: Evidence }) {
  const rows = evidence.resultPreview.slice(0, 3);
  const columns = rows[0] ? Object.keys(rows[0]) : [];
  if (!rows.length) return <p className='evidence-empty'>暂无结果预览</p>;
  return (
    <div className='evidence-table-wrap'>
      <table className='evidence-table'>
        <thead><tr>{columns.map(column => <th key={column}>{column}</th>)}</tr></thead>
        <tbody>{rows.map((row, index) => <tr key={index}>{columns.map(column => <td key={column}>{row[column]}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [messageApi, contextHolder] = message.useMessage();
  const copy = async () => {
    await navigator.clipboard.writeText(value);
    void messageApi.success(`${label}已复制`);
  };
  return <>{contextHolder}<button className='icon-button' type='button' aria-label={`复制${label}`} onClick={copy}><CopyOutlined /></button></>;
}

function EvidenceResult({ evidence }: { evidence: Evidence }) {
  const source = evidence.source.replace('mysql://', '').replace(' (read-only)', '');
  const SourceIcon = evidence.kind === 'python' ? CodeOutlined : evidence.kind === 'artifact' ? FileTextOutlined : DatabaseOutlined;
  const verificationText = evidence.kind === 'artifact' ? '产物与内容哈希已校验' : evidence.kind === 'python' ? '运行结果与快照已校验' : '查询与结果快照已校验';
  return (
    <div className='evidence-scroll'>
      <section className='evidence-section'>
        <h3>来源</h3>
        <div className='source-line'><span><SourceIcon />{source}</span><LinkOutlined /></div>
      </section>
      <section className='evidence-section'>
        <div className='section-title'><h3>{kindLabel(evidence)}</h3><CopyButton value={evidence.content} label='内容' /></div>
        <pre className='evidence-code'><code>{evidence.content}</code></pre>
        {evidence.kind === 'sql' && <div className='parameter-row'><strong>参数</strong><code>start: 2026-08-08</code><code>end: 2026-08-14</code></div>}
        {evidence.kind === 'python' && <div className='parameter-row'><strong>环境</strong><code>Python Sandbox</code><code>只读输入</code></div>}
      </section>
      <dl className='evidence-meta-rows'>
        <div><dt>执行时间</dt><dd>{evidence.executedAt.replace(' +08:00', '')}</dd></div>
        <div><dt>结果哈希</dt><dd>{evidence.checksum}<CopyButton value={evidence.checksum} label='结果哈希' /></dd></div>
      </dl>
      <section className='evidence-section'>
        <h3>结果预览（{Math.min(evidence.resultPreview.length, 3)} 行）</h3>
        <ResultTable evidence={evidence} />
      </section>
      <div className='evidence-verified'><CheckCircleFilled />{verificationText}</div>
    </div>
  );
}

function kindLabel(evidence: Evidence) {
  if (evidence.kind === 'python') return 'Python';
  if (evidence.kind === 'artifact') return '产物';
  return 'SQL';
}

export function TraceEvidencePanel({ evidence, evidences, onSelect, onLocate }: { evidence: Evidence; evidences: readonly Evidence[]; onSelect: (id: string) => void; onLocate: () => void }) {
  const items = [
    { key: 'result', label: '结果', children: <EvidenceResult evidence={evidence} /> },
    { key: 'code', label: kindLabel(evidence), children: <div className='evidence-tab-page'><pre className='evidence-code'><code>{evidence.content}</code></pre></div> },
    { key: 'meta', label: '执行信息', children: <div className='evidence-tab-page'><dl className='evidence-meta-rows'><div><dt>执行时间</dt><dd>{evidence.executedAt}</dd></div><div><dt>耗时</dt><dd>{evidence.durationMs} ms</dd></div><div><dt>结果行数</dt><dd>{evidence.rowCount ?? '—'}</dd></div><div><dt>结果哈希</dt><dd>{evidence.checksum}</dd></div></dl></div> },
  ];
  return (
    <aside className='evidence-panel' aria-label='执行证据'>
      <header className='evidence-panel-heading'><h2>证据 [{citationNumber[evidence.id] ?? '—'}]</h2><span>{evidence.title}</span></header>
      <nav className='evidence-index' aria-label='全部执行证据'>
        {evidences.map(item => <button className={item.id === evidence.id ? 'is-active' : ''} type='button' key={item.id} title={item.title} aria-label={`证据 ${citationNumber[item.id]}：${item.title}`} onClick={() => onSelect(item.id)}>[{citationNumber[item.id]}]</button>)}
      </nav>
      <Tabs key={evidence.id} defaultActiveKey='result' items={items} className='evidence-panel-tabs' />
      <button className='evidence-locate' type='button' onClick={onLocate}><SearchOutlined />定位到分析步骤</button>
    </aside>
  );
}
