import React from 'react';
import { Scale } from 'lucide-react';

interface MethodologyPanelProps {
  limitations: string[];
}

export const MethodologyPanel: React.FC<MethodologyPanelProps> = ({ limitations }) => {
  if (!limitations.length) return null;

  return (
    <footer
      aria-label="Limitaciones metodológicas"
      className="rounded-xl bg-surface-muted/40 border border-border p-4 text-xs text-muted space-y-1.5"
    >
      <div className="flex items-center gap-1.5 font-semibold text-foreground text-[11px] uppercase tracking-wider">
        <Scale className="w-3.5 h-3.5 text-muted" />
        <span>Notas y Limitaciones Metodológicas</span>
      </div>
      <ul className="space-y-1 pl-4 list-disc text-[11px] leading-relaxed">
        {limitations.map((lim, idx) => (
          <li key={idx}>{lim}</li>
        ))}
      </ul>
    </footer>
  );
};
