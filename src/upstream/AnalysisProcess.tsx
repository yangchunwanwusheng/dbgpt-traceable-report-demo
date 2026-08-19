import { CheckCircleFilled, CodeOutlined, DatabaseOutlined, FileDoneOutlined, RobotOutlined } from '@ant-design/icons';

export function AnalysisProcess({ selectedId, locatedStepId, onOpen }: { selectedId: string; locatedStepId?: string; onOpen: (id: string) => void }) {
  return (
    <aside className='analysis-panel' aria-label='分析过程'>
      <div className='panel-heading'>
        <div><span className='eyebrow'>AGENT RUN</span><h2>分析过程</h2></div>
        <span className='repro-badge'>4 个可复现步骤</span>
      </div>
      <div className='timeline'>
        <article className='timeline-step'>
          <span className='step-marker'><RobotOutlined /></span>
          <div className='step-content'>
            <div className='step-title'><strong>理解问题</strong><CheckCircleFilled /></div>
            <p>分析复购、成交与退款变化，并形成一份可追踪周报。</p><time>14:32:02</time>
          </div>
        </article>
        <button id='analysis-step-sql' className={`timeline-step timeline-step--button ${selectedId.startsWith('sql-') ? 'is-selected' : ''} ${locatedStepId === 'analysis-step-sql' ? 'is-located' : ''}`} type='button' onClick={() => onOpen('sql-trend')}>
          <span className='step-marker'><DatabaseOutlined /></span>
          <div className='step-content'>
            <div className='step-title'><strong>执行 SQL</strong><CheckCircleFilled /></div>
            <small>analytics_demo / orders_daily</small>
            <pre><code>{`SELECT DATE(paid_at) AS day,
       SUM(paid_amount) AS gmv
FROM analytics.orders_daily
GROUP BY DATE(paid_at);`}</code></pre>
            <div className='run-result'><span>✓ 返回 7 行</span><span>223 ms</span></div><time>14:32:05</time>
          </div>
        </button>
        <button id='analysis-step-python' className={`timeline-step timeline-step--button ${selectedId.startsWith('py-') ? 'is-selected' : ''} ${locatedStepId === 'analysis-step-python' ? 'is-located' : ''}`} type='button' onClick={() => onOpen('py-growth')}>
          <span className='step-marker'><CodeOutlined /></span>
          <div className='step-content'>
            <div className='step-title'><strong>运行 Python</strong><CheckCircleFilled /></div>
            <small>计算环比与异常日</small><div className='tool-call'>calc_growth_and_anomaly(frame)</div>
            <div className='run-result'><span>✓ 沙箱执行成功</span><span>91 ms</span></div><time>14:32:08</time>
          </div>
        </button>
        <article id='analysis-step-report' className={`timeline-step ${locatedStepId === 'analysis-step-report' ? 'is-located' : ''}`}>
          <span className='step-marker'><FileDoneOutlined /></span>
          <div className='step-content'>
            <div className='step-title'><strong>生成报告</strong><CheckCircleFilled /></div>
            <p>7 个报告区块，7/7 证据引用完整。</p><time>14:32:10</time>
          </div>
        </article>
      </div>
      <div className='run-complete'><CheckCircleFilled /><span>执行完成 · 14:32:12</span></div>
    </aside>
  );
}
