import { describe, expect, it } from 'vitest';
import { initialReport } from '../data/report';
import { toReportMarkdown } from './reportMarkdown';

describe('report markdown export', () => {
  it('exports report blocks and all evidence records', () => {
    const markdown = toReportMarkdown(initialReport);

    expect(markdown).toContain('# 电商经营周报');
    expect(markdown).toContain('### 本周 GMV');
    expect(markdown).toContain('## 执行证据');
    for (const item of initialReport.evidences) {
      expect(markdown).toContain(item.title);
    }
  });
});
