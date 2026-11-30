import React from 'react';
import {
  AlertTriangle,
  RotateCw,
  BarChart3,
  TrendingUp,
  GitMerge,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import type { SamplePromptItem } from './QueryComposer';

export const LoadingState: React.FC<{ activeStepLabel?: string }> = ({ activeStepLabel }) => {
  return (
    <section aria-label="Generando análisis" className="space-y-4 animate-pulse">
      <div className="rounded-xl bg-surface border border-border p-5 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="h-3.5 w-36 rounded bg-surface-muted" />
          {activeStepLabel && (
            <span className="text-[11px] font-mono text-primary animate-none">
              {activeStepLabel}...
            </span>
          )}
        </div>
        <div className="h-4 w-4/5 rounded bg-surface-muted" />
        <div className="h-4 w-3/5 rounded bg-surface-muted" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-xl bg-surface border border-border p-4 space-y-3">
            <div className="h-3 w-24 rounded bg-surface-muted" />
            <div className="h-7 w-32 rounded bg-surface-muted" />
            <div className="h-3 w-40 rounded bg-surface-muted" />
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-surface border border-border p-5 space-y-3">
        <div className="h-4 w-48 rounded bg-surface-muted" />
        <div className="h-48 w-full rounded-lg bg-surface-muted" />
      </div>
    </section>
  );
};

export const ErrorState: React.FC<{ message: string; onRetry: () => void }> = ({
  message,
  onRetry,
}) => {
  return (
    <div
      role="alert"
      className="rounded-xl bg-rose-500/5 border border-rose-500/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-500">
            No se pudo completar la consulta
          </h3>
          <p className="text-sm text-foreground mt-0.5 leading-relaxed">{message}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-muted border border-border text-xs font-medium text-foreground shrink-0 self-end sm:self-center"
      >
        <RotateCw className="w-3.5 h-3.5 text-primary" />
        <span>Reintentar</span>
      </button>
    </div>
  );
};

export const EmptyState: React.FC<{
  prompts: SamplePromptItem[];
  onSelectPrompt: (query: string) => void;
}> = ({ prompts, onSelectPrompt }) => {
  const icons = [
    <BarChart3 key="0" className="w-4 h-4 text-primary" />,
    <TrendingUp key="1" className="w-4 h-4 text-sky-500" />,
    <GitMerge key="2" className="w-4 h-4 text-accent-violet" />,
    <ShieldAlert key="3" className="w-4 h-4 text-amber-500" />,
  ];

  return (
    <section className="rounded-xl bg-surface border border-border p-6 sm:p-8 shadow-xs">
      <div className="max-w-2xl">
        <span className="text-[11px] font-mono uppercase tracking-wider text-primary font-semibold">
          Analytical Workspace
        </span>
        <h2 className="text-lg sm:text-xl font-semibold text-foreground mt-1">
          Selecciona un escenario analítico o formula una consulta comercial
        </h2>
        <p className="text-xs sm:text-sm text-muted mt-1 leading-relaxed">
          DataLens AI planifica herramientas estadísticas deterministas en centavos enteros, audita la conciliación financiera y adapta las visualizaciones al objetivo de negocio. El seguimiento interno de agentes y tokens se registra en la consola inferior.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-6">
        {prompts.slice(0, 4).map((p, idx) => (
          <button
            key={p.label}
            type="button"
            onClick={() => onSelectPrompt(p.query)}
            className="group p-4 rounded-xl bg-surface-muted/40 hover:bg-surface-muted border border-border hover:border-primary/40 text-left transition-all flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="p-2 rounded-lg bg-surface border border-border">
                {icons[idx % icons.length]}
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface border border-border text-muted">
                {p.category}
              </span>
            </div>
            <div>
              <div className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                {p.label}
              </div>
              <div className="text-xs text-muted mt-0.5 line-clamp-2">{p.query}</div>
            </div>
            <div className="flex items-center gap-1 text-[11px] font-medium text-primary">
              <span>Ejecutar escenario</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};
