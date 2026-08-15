export type Locale = 'zh' | 'en';

export type RefreshState = 'fresh' | 'stale' | 'refreshing' | 'failed';

export type EvidenceKind = 'sql' | 'python' | 'artifact';

export interface Evidence {
  id: string;
  kind: EvidenceKind;
  title: string;
  source: string;
  executedAt: string;
  durationMs: number;
  rowCount?: number;
  checksum: string;
  content: string;
  resultPreview: ReadonlyArray<Readonly<Record<string, string | number>>>;
}

export interface DependencyEdge {
  from: string;
  to: string;
}

interface BlockBase {
  id: string;
  title: string;
  evidenceIds: readonly string[];
  state: RefreshState;
}

export interface MetricBlock extends BlockBase {
  type: 'metric';
  value: number;
  displayValue: string;
  delta: number;
  deltaLabel: string;
}

export interface ChartPoint {
  label: string;
  value: number;
  comparison?: number;
}

export interface ChartBlock extends BlockBase {
  type: 'chart';
  description: string;
  points: readonly ChartPoint[];
}

export interface InsightBlock extends BlockBase {
  type: 'insight';
  tone: 'positive' | 'warning' | 'neutral';
  content: string;
}

export interface TextBlock extends BlockBase {
  type: 'text';
  content: string;
}

export type ReportBlock = MetricBlock | ChartBlock | InsightBlock | TextBlock;

export interface ReportChapter {
  id: string;
  title: string;
  description: string;
  blocks: readonly ReportBlock[];
}

export interface TraceableReport {
  id: string;
  title: string;
  subtitle: string;
  generatedAt: string;
  dataCutoff: string;
  state: RefreshState;
  chapters: readonly ReportChapter[];
  evidences: readonly Evidence[];
  dependencies: readonly DependencyEdge[];
}

export interface Copy {
  prototype: string;
  navReport: string;
  navLineage: string;
  dataSource: string;
  snapshot: string;
  current: string;
  stale: string;
  refreshing: string;
  refreshDone: string;
  simulateChange: string;
  refresh: string;
  version: string;
  generatedAt: string;
  dataCutoff: string;
  evidence: string;
  evidenceCount: (count: number) => string;
  viewEvidence: string;
  executiveSummary: string;
  lineageTitle: string;
  lineageDescription: string;
  source: string;
  execution: string;
  result: string;
  duration: string;
  rows: string;
  checksum: string;
  close: string;
  mockNotice: string;
  refreshFlow: string;
  noEvidence: string;
}
