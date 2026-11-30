import React from 'react';
import { CheckCircle2, AlertCircle, Loader2, Circle, Cpu, RotateCw } from 'lucide-react';
import type { AgentStep } from '../../types/agent';
import { cn } from '../../lib/utils';

interface AgentTracePanelProps {
  steps: AgentStep[];
}

export const AgentTracePanel: React.FC<AgentTracePanelProps> = ({ steps }) => {
  if (steps.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-xs font-mono text-muted py-10">
        Sin traza multiagente todavía. Ejecuta una consulta para inspeccionar las 7 etapas del orquestador.
      </div>
    );
  }

  const maxDuration = Math.max(1, ...steps.map((s) => s.durationMs || 0));

  return (
    <div className="divide-y divide-border/70 font-mono text-xs">
      {steps.map((step, index) => {
        const pct = step.durationMs ? Math.max(4, Math.min(100, (step.durationMs / maxDuration) * 100)) : 0;
        return (
          <div
            key={step.id}
            className={cn(
              'grid grid-cols-12 items-center gap-3 px-4 py-2.5 transition-colors hover:bg-surface-muted/60',
              step.status === 'failed' && 'bg-rose-500/5'
            )}
          >
            <div className="col-span-4 sm:col-span-3 flex items-center gap-2 min-w-0">
              <span className="text-[10px] text-muted w-5 shrink-0">0{index + 1}</span>
              {step.status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
              {step.status === 'failed' && <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />}
              {step.status === 'in_progress' && <Loader2 className="w-3.5 h-3.5 text-primary animate-spin shrink-0" />}
              {step.status === 'pending' && <Circle className="w-3.5 h-3.5 text-muted/40 shrink-0" />}
              <span className="font-semibold text-foreground truncate">{step.label}</span>
            </div>

            <div className="col-span-5 sm:col-span-5 text-muted truncate text-[11px]" title={step.detail}>
              {step.detail || 'En espera...'}
            </div>

            <div className="hidden sm:flex sm:col-span-2 items-center gap-1.5 justify-end">
              {step.model && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-surface-muted border border-border text-[10px] text-foreground truncate max-w-[130px]">
                  <Cpu className="w-2.5 h-2.5 text-primary shrink-0" />
                  <span className="truncate">{step.model}</span>
                </span>
              )}
              {typeof step.retries === 'number' && step.retries > 0 && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 text-[10px]">
                  <RotateCw className="w-2.5 h-2.5" />
                  {step.retries}
                </span>
              )}
            </div>

            <div className="col-span-3 sm:col-span-2 flex items-center justify-end gap-2 tabular-nums">
              {typeof step.tokens === 'number' && step.tokens > 0 && (
                <span className="text-[10px] text-primary">{step.tokens}t</span>
              )}
              <div className="w-14 hidden md:block h-1.5 rounded-full bg-surface-muted overflow-hidden">
                <div
                  className={cn(
                    'h-full rounded-full transition-all',
                    step.status === 'failed' ? 'bg-rose-500' : 'bg-primary'
                  )}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-[11px] text-muted w-14 text-right">
                {typeof step.durationMs === 'number' ? `${step.durationMs}ms` : '—'}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
