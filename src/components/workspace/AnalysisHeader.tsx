import React from 'react';
import { Calendar, Layers, Filter, Database, ShieldCheck } from 'lucide-react';
import type { AnalyzeResult, DynamicReport } from '../../types/analytics';
import { formatPEN } from '../../lib/utils';

interface AnalysisHeaderProps {
  submittedQuery: string;
  result: AnalyzeResult;
  report: DynamicReport;
  onOpenConsoleAudit: () => void;
}

const METRIC_BADGES: Record<string, string> = {
  revenue: 'Ingresos',
  profit: 'Utilidad neta',
  cost: 'Costos',
  margin: 'Margen %',
};

const GROUP_BADGES: Record<string, string> = {
  product: 'Por producto',
  region: 'Por región',
  month: 'Por mes',
};

const PERIOD_BADGES: Record<string, string> = {
  year: '2026 Anual',
  q1: 'Q1 2026',
  q2: 'Q2 2026',
  q3: 'Q3 2026',
  q4: 'Q4 2026',
  last_quarter: 'Oct–Dic 2026',
};

export const AnalysisHeader: React.FC<AnalysisHeaderProps> = ({
  submittedQuery,
  result,
  report,
  onOpenConsoleAudit,
}) => {
  const filters = result.plan.filters || {};
  const activeFilters = [filters.product, filters.region].filter(Boolean);

  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pt-1">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[11px] font-semibold">
            <Layers className="w-3 h-3" />
            {METRIC_BADGES[result.plan.metric] || result.plan.metric}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface-muted border border-border text-[11px] font-medium text-foreground">
            {GROUP_BADGES[result.plan.group] || result.plan.group}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface-muted border border-border text-[11px] font-medium text-muted">
            <Calendar className="w-3 h-3" />
            {PERIOD_BADGES[result.plan.period] || result.plan.period}
          </span>
          {activeFilters.length > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-accent-violet/10 text-accent-violet text-[11px] font-medium">
              <Filter className="w-3 h-3" />
              Filtro: {activeFilters.join(' · ')}
            </span>
          )}
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface-muted border border-border text-[11px] font-mono text-muted">
            <Database className="w-3 h-3" />
            {result.source}
          </span>
        </div>

        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          {report.title}
        </h1>
        {submittedQuery && (
          <p className="text-xs text-muted">
            Consulta evaluada: <span className="text-foreground font-medium">“{submittedQuery}”</span>
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 self-start md:self-end shrink-0">
        <button
          type="button"
          onClick={onOpenConsoleAudit}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 text-xs font-medium transition-colors tabular-nums"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{result.count} operaciones · {formatPEN(result.total)}</span>
        </button>
      </div>
    </div>
  );
};
