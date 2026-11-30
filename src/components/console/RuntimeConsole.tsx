import React from 'react';
import {
  Terminal,
  ChevronUp,
  ChevronDown,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  AlertTriangle,
  Activity,
  GitBranch,
  Gauge,
} from 'lucide-react';
import type { AgentStep } from '../../types/agent';
import type {
  ActivityLogEntry,
  AuditSummary,
  ConsoleTabId,
  TelemetrySummary,
  ToolCatalogItem,
} from '../../types/analytics';
import { AgentTracePanel } from './AgentTracePanel';
import { TelemetryChips } from './TelemetryChips';
import { cn } from '../../lib/utils';

interface RuntimeConsoleProps {
  isOpen: boolean;
  onToggle: () => void;
  activeTab: ConsoleTabId;
  onTabChange: (tab: ConsoleTabId) => void;
  busy: boolean;
  hasError: boolean;
  steps: AgentStep[];
  logs: ActivityLogEntry[];
  telemetry?: TelemetrySummary;
  audit?: AuditSummary;
  source?: string;
  executionId?: string;
  catalog?: ToolCatalogItem[];
}

export const RuntimeConsole: React.FC<RuntimeConsoleProps> = ({
  isOpen,
  onToggle,
  activeTab,
  onTabChange,
  busy,
  hasError,
  steps,
  logs,
  telemetry,
  audit,
  source,
  executionId,
  catalog,
}) => {
  const completedCount = steps.filter((s) => s.status === 'completed').length;
  const currentActive = steps.find((s) => s.status === 'in_progress');
  const totalSeconds = ((steps[0]?.durationMs || telemetry?.durationMs || 0) / 1000).toFixed(2);

  const tabs: { id: ConsoleTabId; label: string; icon: React.ReactNode; badge?: string | number }[] = [
    { id: 'activity', label: 'Activity', icon: <Activity className="w-3.5 h-3.5" />, badge: logs.length || undefined },
    {
      id: 'trace',
      label: 'Agent Trace',
      icon: <GitBranch className="w-3.5 h-3.5" />,
      badge: steps.length ? `${completedCount}/${steps.length}` : undefined,
    },
    {
      id: 'telemetry',
      label: 'Telemetry',
      icon: <Gauge className="w-3.5 h-3.5" />,
      badge: telemetry?.totalTokens ? `${telemetry.totalTokens}t` : undefined,
    },
    {
      id: 'audit',
      label: 'Audit',
      icon: <ShieldCheck className="w-3.5 h-3.5" />,
      badge: audit ? (audit.passed ? 'PASS' : 'FAIL') : undefined,
    },
  ];

  return (
    <section
      aria-label="Consola de proceso interno y telemetría"
      className="shrink-0 border-t border-border bg-console transition-all duration-200 select-none z-20"
    >
      {/* Compact Bottom Status / Header Bar */}
      <div className="h-10 px-3 sm:px-4 flex items-center justify-between gap-3 border-b border-border/60">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onToggle}
            className="flex items-center gap-2 text-xs font-mono font-medium text-foreground hover:text-primary transition-colors"
          >
            <Terminal className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="hidden sm:inline">Runtime Console</span>
          </button>

          <span className="text-border">|</span>

          {/* Live Execution Status */}
          <div className="flex items-center gap-1.5 text-xs font-mono truncate">
            {busy ? (
              <>
                <Loader2 className="w-3.5 h-3.5 text-primary animate-spin shrink-0" />
                <span className="text-primary font-medium truncate">
                  {currentActive ? `${currentActive.label}: ${currentActive.detail || ''}` : 'Ejecutando pipeline...'}
                </span>
              </>
            ) : hasError ? (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span className="text-rose-500">Ejecución detenida</span>
              </>
            ) : steps.length > 0 ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="text-foreground">{completedCount}/{steps.length} pasos</span>
              </>
            ) : (
              <span className="text-muted">En espera de consulta</span>
            )}
          </div>

          {/* Inline Tabs when open (or desktop quick-jump) */}
          <div className="hidden md:flex items-center gap-1 ml-3">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  onTabChange(t.id);
                  if (!isOpen) onToggle();
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors',
                  isOpen && activeTab === t.id
                    ? 'bg-surface text-foreground border border-border shadow-xs'
                    : 'text-muted hover:text-foreground hover:bg-surface-muted/70'
                )}
              >
                {t.icon}
                <span>{t.label}</span>
                {t.badge !== undefined && (
                  <span
                    className={cn(
                      'text-[10px] font-mono px-1 rounded tabular-nums',
                      t.id === 'audit' && audit?.passed
                        ? 'bg-emerald-500/15 text-emerald-500'
                        : 'bg-surface-muted text-muted'
                    )}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Right Telemetry Summary + Expand Toggle */}
        <div className="flex items-center gap-2.5 font-mono text-[11px] text-muted shrink-0 tabular-nums">
          {telemetry && (
            <>
              <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-surface-muted border border-border text-foreground uppercase text-[10px]">
                {telemetry.provider}
              </span>
              {telemetry.totalTokens > 0 && <span className="hidden lg:inline">{telemetry.totalTokens} tok</span>}
              <span>{totalSeconds}s</span>
            </>
          )}
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isOpen}
            aria-label={isOpen ? 'Colapsar consola interna' : 'Expandir consola interna'}
            className="p-1 rounded-md hover:bg-surface-muted text-muted hover:text-foreground transition-colors flex items-center gap-1"
          >
            <span className="text-[10px] hidden sm:inline">{isOpen ? 'Ocultar' : 'Detalle'}</span>
            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Tab Strip when Open */}
      {isOpen && (
        <div className="flex md:hidden items-center gap-1 px-3 py-1.5 border-b border-border bg-surface-muted/40 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onTabChange(t.id)}
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium shrink-0',
                activeTab === t.id ? 'bg-surface text-foreground border border-border' : 'text-muted'
              )}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Console Drawer Body */}
      {isOpen && (
        <div className="h-64 overflow-y-auto select-text bg-console">
          {activeTab === 'activity' && (
            <div className="p-3 space-y-1 font-mono text-xs">
              {logs.length === 0 ? (
                <div className="text-muted py-8 text-center">
                  Consola lista. Los eventos NDJSON del sistema multiagente se registrarán en tiempo real aquí.
                </div>
              ) : (
                logs.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-start gap-2.5 py-1 px-2 rounded hover:bg-surface-muted/50 leading-relaxed"
                  >
                    <span className="text-muted text-[11px] tabular-nums shrink-0">{entry.timestamp}</span>
                    <span
                      className={cn(
                        'px-1.5 py-0.2 rounded text-[10px] uppercase font-semibold shrink-0 min-w-[92px] text-center',
                        entry.status === 'completed' && 'bg-emerald-500/10 text-emerald-500',
                        entry.status === 'in_progress' && 'bg-primary/10 text-primary',
                        (entry.status === 'failed' || entry.status === 'error') && 'bg-rose-500/15 text-rose-500',
                        entry.status === 'info' && 'bg-surface-muted text-muted'
                      )}
                    >
                      {entry.stage}
                    </span>
                    <span className="text-foreground flex-1 break-words">{entry.message}</span>
                    {typeof entry.durationMs === 'number' && (
                      <span className="text-muted text-[11px] tabular-nums shrink-0">{entry.durationMs}ms</span>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'trace' && <AgentTracePanel steps={steps} />}

          {activeTab === 'telemetry' && (
            <TelemetryChips
              telemetry={telemetry}
              source={source}
              executionId={executionId}
              catalog={catalog}
            />
          )}

          {activeTab === 'audit' && (
            <div className="p-4 space-y-3 font-mono text-xs">
              {!audit ? (
                <div className="text-muted py-8 text-center">
                  Las compuertas de conciliación financiera y evaluación metodológica aparecerán tras ejecutar un análisis.
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface border border-border">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-500" />
                      <span className="font-semibold text-foreground">
                        Estado de Auditoría y Evaluación: {audit.passed ? 'APROBADO' : 'RECHAZADO'}
                      </span>
                    </div>
                    <span className="text-[11px] text-emerald-500">
                      {audit.checks.length} validaciones superadas
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {audit.checks.map((check, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 px-3 py-2 rounded-md bg-emerald-500/5 border border-emerald-500/20 text-foreground"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>{check}</span>
                      </div>
                    ))}
                    {audit.warnings.map((warn, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 px-3 py-2 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-500"
                      >
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>{warn}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
