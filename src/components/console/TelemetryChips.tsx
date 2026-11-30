import React, { useState } from 'react';
import { Copy, Check, Cpu, Wrench, Database, Clock, Coins, Hash } from 'lucide-react';
import type { TelemetrySummary, ToolCatalogItem } from '../../types/analytics';

interface TelemetryChipsProps {
  telemetry?: TelemetrySummary;
  source?: string;
  executionId?: string;
  catalog?: ToolCatalogItem[];
}

export const TelemetryChips: React.FC<TelemetryChipsProps> = ({
  telemetry,
  source,
  executionId,
  catalog = [],
}) => {
  const [copied, setCopied] = useState(false);

  if (!telemetry) {
    return (
      <div className="h-full flex items-center justify-center text-xs font-mono text-muted py-10">
        La telemetría de inferencia, tokens y herramientas aparecerá tras ejecutar un análisis.
      </div>
    );
  }

  const copyId = () => {
    if (!executionId) return;
    navigator.clipboard.writeText(executionId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="p-4 space-y-4 font-mono text-xs">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        <div className="p-2.5 rounded-lg bg-surface border border-border">
          <div className="flex items-center gap-1.5 text-[10px] text-muted uppercase">
            <Cpu className="w-3 h-3 text-primary" />
            <span>Proveedor IA</span>
          </div>
          <div className="text-xs font-semibold text-foreground mt-1 uppercase">{telemetry.provider}</div>
          <div className="text-[10px] text-muted truncate mt-0.5">
            {telemetry.models.length > 0 ? telemetry.models.join(', ') : 'Determinista'}
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-surface border border-border">
          <div className="flex items-center gap-1.5 text-[10px] text-muted uppercase">
            <Coins className="w-3 h-3 text-accent-violet" />
            <span>Tokens LLM</span>
          </div>
          <div className="text-xs font-semibold text-foreground mt-1 tabular-nums">
            {telemetry.totalTokens > 0 ? telemetry.totalTokens.toLocaleString('es-PE') : '0'}
          </div>
          <div className="text-[10px] text-muted mt-0.5">Intérprete + Reporte</div>
        </div>

        <div className="p-2.5 rounded-lg bg-surface border border-border">
          <div className="flex items-center gap-1.5 text-[10px] text-muted uppercase">
            <Clock className="w-3 h-3 text-sky-500" />
            <span>Latencia Total</span>
          </div>
          <div className="text-xs font-semibold text-foreground mt-1 tabular-nums">
            {(telemetry.durationMs / 1000).toFixed(2)}s
          </div>
          <div className="text-[10px] text-muted tabular-nums mt-0.5">{telemetry.durationMs} ms</div>
        </div>

        <div className="p-2.5 rounded-lg bg-surface border border-border">
          <div className="flex items-center gap-1.5 text-[10px] text-muted uppercase">
            <Database className="w-3 h-3 text-emerald-500" />
            <span>Fuente Activa</span>
          </div>
          <div className="text-xs font-semibold text-foreground mt-1">{source || 'demo'}</div>
          <div className="text-[10px] text-muted mt-0.5">En memoria / auditada</div>
        </div>

        <div className="p-2.5 rounded-lg bg-surface border border-border col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-[10px] text-muted uppercase">
            <span className="flex items-center gap-1">
              <Hash className="w-3 h-3 text-primary" />
              Execution ID
            </span>
            {executionId && (
              <button
                type="button"
                onClick={copyId}
                className="text-muted hover:text-foreground transition-colors"
                title="Copiar Execution ID"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
              </button>
            )}
          </div>
          <div className="text-xs font-semibold text-foreground truncate mt-1" title={executionId}>
            {executionId ? `${executionId.slice(0, 13)}…` : '—'}
          </div>
          <div className="text-[10px] text-muted mt-0.5">Trazabilidad NDJSON</div>
        </div>
      </div>

      <div>
        <div className="text-[10px] uppercase tracking-wider text-muted mb-2 flex items-center gap-1.5">
          <Wrench className="w-3 h-3 text-primary" />
          <span>Herramientas Estadísticas Autorizadas Ejecutadas ({telemetry.toolsExecuted.length})</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {telemetry.toolsExecuted.map((toolId) => {
            const meta = catalog.find((c) => c.id === toolId);
            return (
              <div key={toolId} className="p-2.5 rounded-lg bg-surface border border-border flex flex-col gap-0.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground text-[11px]">{meta?.name || toolId}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary">{toolId}</span>
                </div>
                {meta?.description && <p className="text-[10px] text-muted font-sans">{meta.description}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
