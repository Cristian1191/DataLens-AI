import React from 'react';
import { Compass, ShieldCheck, ArrowUpRight } from 'lucide-react';
import type { AuditSummary } from '../../types/analytics';

interface RecommendationPanelProps {
  recommendation: string;
  audit: AuditSummary;
  onInspectAudit: () => void;
}

export const RecommendationPanel: React.FC<RecommendationPanelProps> = ({
  recommendation,
  audit,
  onInspectAudit,
}) => {
  return (
    <div className="rounded-xl bg-surface border border-border p-5 shadow-xs flex flex-col justify-between gap-4">
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-violet">
          <Compass className="w-4 h-4" />
          <span>Recomendación de Negocio</span>
        </div>
        <p className="text-xs sm:text-sm text-foreground leading-relaxed">{recommendation}</p>
      </div>

      <div className="pt-3 border-t border-border flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>
            Auditoría aprobada ({audit.checks.length} controles
            {audit.warnings.length > 0 ? `, ${audit.warnings.length} aviso(s)` : ''})
          </span>
        </div>

        <button
          type="button"
          onClick={onInspectAudit}
          className="inline-flex items-center gap-1 text-[11px] font-mono text-muted hover:text-primary transition-colors"
        >
          <span>Ver en consola</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
