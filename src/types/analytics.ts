export type NavSectionId = 'analysis' | 'reports' | 'datasets' | 'runtime' | 'settings' | 'docs';

export type ConsoleTabId = 'activity' | 'trace' | 'telemetry' | 'audit';

export interface ToolCatalogItem {
  id: string;
  name: string;
  description: string;
  minRows: number;
  limitations: string;
}

export interface RuntimeConfig {
  provider: string;
  defaultModel: string;
  availableProviders?: string[];
  configured?: Record<string, boolean>;
  source: string;
  tools: ToolCatalogItem[];
}

export interface GroupRow {
  label: string;
  cents: number;
  count?: number;
  avgCents?: number;
  marginPct?: number;
  sharePct?: number;
}

export interface KpiCard {
  id: string;
  label: string;
  value: string;
  detail: string;
  accent?: boolean;
}

export interface ChartPoint {
  label: string;
  value: number;
  momGrowthPct?: number | null;
}

export interface ScatterPoint {
  x: number;
  y: number;
  label: string;
}

export interface DistributionStats {
  n: number;
  mean: number;
  median: number;
  stdDev: number;
  min: number;
  max: number;
  q1: number;
  q3: number;
  iqr: number;
  skewness: number;
  distributionShape: string;
}

export interface DynamicChartSpec {
  id: string;
  type: 'bar' | 'line' | 'scatter' | 'distribution';
  title: string;
  subtitle?: string;
  data?: ChartPoint[];
  xLabel?: string;
  yLabel?: string;
  points?: ScatterPoint[];
  stats?: DistributionStats;
}

export interface TelemetrySummary {
  provider: string;
  models: string[];
  totalTokens: number;
  toolsExecuted: string[];
  durationMs: number;
}

export interface AuditSummary {
  passed: boolean;
  checks: string[];
  warnings: string[];
}

export interface DynamicReport {
  title: string;
  objective: string;
  executiveSummary: string;
  kpiCards: KpiCard[];
  charts: DynamicChartSpec[];
  table: {
    groupLabel: string;
    metricLabel: string;
    rows: GroupRow[];
  };
  insights: string[];
  recommendation: string;
  limitations: string[];
  auditSummary: AuditSummary;
  telemetry: TelemetrySummary;
}

export interface AnomalyItem {
  label: string;
  cents: number;
  zScore: number;
  reason: string;
}

export interface ToolResultsPayload {
  financial_breakdown?: {
    totalCents: number;
    totalRevenueCents: number;
    totalCostCents: number;
    totalProfitCents: number;
    marginPct: number;
    count: number;
  };
  descriptive_stats?: DistributionStats;
  group_comparison?: {
    groupCount: number;
    comparable: boolean;
    leader: GroupRow | null;
    laggard: GroupRow | null;
    spreadCents: number;
    spreadPct: number;
  };
  time_series_trend?: {
    months: number;
    avgMomGrowthPct: number;
    direction: string;
    peak: { label: string; cents: number } | null;
    trough: { label: string; cents: number } | null;
  };
  correlation_analysis?: {
    n: number;
    xLabel: string;
    yLabel: string;
    pearsonR: number;
    rSquared: number;
    interpretation: string;
  };
  anomaly_detection?: {
    periodsEvaluated: number;
    lowerBound: number;
    upperBound: number;
    anomaliesCount: number;
    anomalies: AnomalyItem[];
  };
}

export interface AnalyzeResult {
  executionId?: string;
  source: string;
  groups: GroupRow[];
  monthly: { label: string; cents: number; marginPct?: number }[];
  total: number;
  count: number;
  recommendation: string;
  plan: {
    objective?: string;
    metric: string;
    group: string;
    period: string;
    filters?: { product?: string; region?: string };
    tools?: string[];
  };
  report?: DynamicReport;
  toolResults?: ToolResultsPayload;
  telemetry?: TelemetrySummary;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  stage: string;
  status: 'in_progress' | 'completed' | 'failed' | 'info' | 'error';
  message: string;
  durationMs?: number;
  tokens?: number;
}

export interface SessionReportEntry {
  executionId: string;
  query: string;
  createdAt: string;
  result: AnalyzeResult;
  steps: import('./agent').AgentStep[];
  logs: ActivityLogEntry[];
}

export interface CsvPreviewSummary {
  fileName: string;
  sizeBytes: number;
  valid: boolean;
  rowCount: number;
  detectedColumns: string[];
  missingColumns: string[];
  periodSpan?: string;
  distinctProducts?: number;
  distinctRegions?: number;
  error?: string;
}
