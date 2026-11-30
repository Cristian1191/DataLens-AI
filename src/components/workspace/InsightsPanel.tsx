import React from 'react';
import { Lightbulb } from 'lucide-react';

interface InsightsPanelProps {
  insights: string[];
}

export const InsightsPanel: React.FC<InsightsPanelProps> = ({ insights }) => {
  if (!insights.length) return null;

  return (
    <div className="rounded-xl bg-surface border border-border p-5 shadow-xs space-y-3">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
        <Lightbulb className="w-4 h-4" />
        <span>Insights Respaldados por Evidencia</span>
      </div>

      <ul className="space-y-2.5">
        {insights.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2.5 text-xs text-foreground leading-relaxed">
            <span className="w-5 h-5 rounded-md bg-primary/10 text-primary font-mono text-[10px] font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
              {idx + 1}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
