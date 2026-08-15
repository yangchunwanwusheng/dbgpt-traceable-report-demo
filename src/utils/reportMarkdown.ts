import type { ReportBlock, TraceableReport } from '../types/report';

function blockToMarkdown(block: ReportBlock): string {
  if (block.type === 'metric') {
    return `### ${block.title}\n\n- 当前值：${block.displayValue}\n- 环比：+${block.delta}%`;
  }
  if (block.type === 'chart') {
    const rows = block.points.map(point => `| ${point.label} | ${point.value} | ${point.comparison ?? '—'} |`).join('\n');
    return `### ${block.title}\n\n${block.description}\n\n| 日期 | 本期 | 上期 |\n|---|---:|---:|\n${rows}`;
  }
  return `### ${block.title}\n\n${block.content}`;
}

export function toReportMarkdown(report: TraceableReport): string {
  const chapters = report.chapters.map(chapter => {
    const blocks = chapter.blocks.map(blockToMarkdown).join('\n\n');
    return `## ${chapter.title}\n\n${chapter.description}\n\n${blocks}`;
  }).join('\n\n');

  const evidence = report.evidences.map((item, index) =>
    `${index + 1}. **${item.title}**（${item.kind.toUpperCase()}）— ${item.source}，执行于 ${item.executedAt}`,
  ).join('\n');

  return `# ${report.title}\n\n${report.subtitle}\n\n> 生成时间：${report.generatedAt}  \n> 数据截止：${report.dataCutoff}\n\n${chapters}\n\n## 执行证据\n\n${evidence}\n`;
}
