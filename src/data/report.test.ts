import { describe, expect, it } from 'vitest';
import { initialReport, refreshedReport, withDependencyState } from './report';

describe('traceable report fixture', () => {
  it('contains seven independently inspectable evidence records', () => {
    expect(initialReport.evidences).toHaveLength(7);
    expect(new Set(initialReport.evidences.map(item => item.id)).size).toBe(7);
  });

  it('resolves every block evidence reference', () => {
    const evidenceIds = new Set(initialReport.evidences.map(item => item.id));
    const references = initialReport.chapters.flatMap(chapter =>
      chapter.blocks.flatMap(block => block.evidenceIds),
    );

    expect(references.length).toBeGreaterThan(0);
    expect(references.every(id => evidenceIds.has(id))).toBe(true);
  });

  it('writes a new successful snapshot after refresh', () => {
    expect(refreshedReport.id).toBe(initialReport.id);
    expect(refreshedReport.generatedAt).not.toBe(initialReport.generatedAt);
    const originalExecutionTimes = new Map(initialReport.evidences.map(item => [item.id, item.executedAt]));
    const changedEvidenceIds = refreshedReport.evidences
      .filter(item => item.executedAt !== originalExecutionTimes.get(item.id))
      .map(item => item.id);

    expect(changedEvidenceIds).toEqual(['sql-gmv']);
  });

  it('keeps dependency endpoints addressable', () => {
    const ids = new Set([
      ...initialReport.evidences.map(item => item.id),
      ...initialReport.chapters.flatMap(chapter => chapter.blocks.map(block => block.id)),
    ]);

    expect(initialReport.dependencies.every(edge => ids.has(edge.from) && ids.has(edge.to))).toBe(true);
  });

  it('marks only blocks downstream of the changed source as stale', () => {
    const staleReport = withDependencyState(initialReport, 'stale', ['sql-gmv']);
    const blocks = staleReport.chapters.flatMap(chapter => chapter.blocks);
    const staleBlockIds = blocks.filter(block => block.state === 'stale').map(block => block.id);

    expect(staleBlockIds).toEqual(['metric-gmv', 'metric-orders', 'summary']);
    expect(blocks.find(block => block.id === 'metric-gmv')?.state).toBe('stale');
    expect(blocks.find(block => block.id === 'chart-gmv')?.state).toBe('fresh');
    expect(blocks.find(block => block.id === 'metric-refund')?.state).toBe('fresh');
    expect(blocks.find(block => block.id === 'insight-risk')?.state).toBe('fresh');
  });
});
