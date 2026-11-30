import React from 'react';
import { FileCheck2 } from 'lucide-react';

interface ExecutiveSummaryProps {
  summary: string;
  objective: string;
}

export const ExecutiveSummary: React.FC<ExecutiveSummaryProps> = ({ summary, objective }) => {
  return (
    <section
      aria-label="Resumen ejecutivo"
      className="rounded-xl bg-surface border border-border border-l-4 border-l-primary p-4 sm:p-5 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
          <FileCheck2 className="w-3.5 h-3.5" />
          <span>Resumen Ejecutivo</span>
        </div>
        <span className="text-[11px] text-muted truncate max-w-md">{objective}</span>
      </div>
      <p className="text-sm text-foreground leading-relaxed">{summary}</p>
    </section>
  );
};
