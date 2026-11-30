import { useCallback, useEffect, useState } from 'react';
import {
  FileSpreadsheet,
  Wrench,
  Settings as SettingsIcon,
  Sun,
  Moon,
  Cpu,
  CheckCircle2,
  ArrowUpRight,
  Keyboard,
} from 'lucide-react';
import { AppShell } from '../layout/AppShell';
import { Sidebar } from '../layout/Sidebar';
import { Topbar } from '../layout/Topbar';
import { CommandSearchModal } from '../layout/CommandSearchModal';
import { QueryComposer, type SamplePromptItem } from '../workspace/QueryComposer';
import { CsvUploadPanel } from '../workspace/CsvUploadPanel';
import { AnalysisHeader } from '../workspace/AnalysisHeader';
import { ExecutiveSummary } from '../workspace/ExecutiveSummary';
import { KPIGrid } from '../workspace/KPIGrid';
import { ChartSection } from '../workspace/ChartSection';
import { DataTableSection } from '../workspace/DataTableSection';
import { InsightsPanel } from '../workspace/InsightsPanel';
import { RecommendationPanel } from '../workspace/RecommendationPanel';
import { MethodologyPanel } from '../workspace/MethodologyPanel';
import { EmptyState, ErrorState, LoadingState } from '../workspace/WorkspaceStates';
import { RuntimeConsole } from '../console/RuntimeConsole';
import { useTheme } from '../../lib/useTheme';
import { formatPEN } from '../../lib/utils';
import type { AgentStep } from '../../types/agent';
import type {
  ActivityLogEntry,
  AnalyzeResult,
  ConsoleTabId,
  CsvPreviewSummary,
  NavSectionId,
  RuntimeConfig,
  SessionReportEntry,
} from '../../types/analytics';

const SAMPLE_PROMPTS: SamplePromptItem[] = [
  {
    label: 'Utilidad Q4 por producto',
    category: 'Comparativa',
    query: 'Compara la utilidad por producto en el último trimestre.',
  },
  {
    label: 'Ingresos 2026 por región',
    category: 'Regional',
    query: 'Ingresos por región de 2026',
  },
  {
    label: 'Tendencia mensual',
    category: 'Serie temporal',
    query: 'Analiza la tendencia mensual de ingresos en 2026',
  },
  {
    label: 'Correlación ingresos-utilidad',
    category: 'Correlación',
    query: 'Analiza la correlación entre ingresos y utilidad en 2026',
  },
  {
    label: 'Detección de anomalías',
    category: 'Anomalías',
    query: 'Detecta anomalías en la utilidad mensual de 2026',
  },
  {
    label: 'Margen por producto',
    category: 'Rentabilidad',
    query: 'Analiza el margen de rentabilidad por producto en 2026',
  },
];

const SECTION_LABELS: Record<NavSectionId, string> = {
  analysis: 'Analysis',
  reports: 'Session Reports',
  datasets: 'Datasets',
  runtime: 'Runtime',
  settings: 'Settings',
  docs: 'Docs & Tools',
};

function nowTime(): string {
  return new Date().toLocaleTimeString('es-PE', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function SalesWorkspace() {
  const { theme, setTheme, toggleTheme } = useTheme();

  // Shell & Navigation state
  const [activeSection, setActiveSection] = useState<NavSectionId>('analysis');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [csvPanelOpen, setCsvPanelOpen] = useState(false);

  // Bottom Internal Process Console state
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [consoleTab, setConsoleTab] = useState<ConsoleTabId>('trace');

  // Analytical execution state
  const [query, setQuery] = useState(SAMPLE_PROMPTS[0].query);
  const [submitted, setSubmitted] = useState('');
  const [steps, setSteps] = useState<AgentStep[]>([]);
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [executionId, setExecutionId] = useState('');
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [sessionReports, setSessionReports] = useState<SessionReportEntry[]>([]);

  // Temporary in-memory CSV state
  const [csvText, setCsvText] = useState('');
  const [csvSummary, setCsvSummary] = useState<CsvPreviewSummary | null>(null);

  // Runtime backend config
  const [runtime, setRuntime] = useState<RuntimeConfig | null>(null);

  useEffect(() => {
    fetch('/api/config')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setRuntime(data);
      })
      .catch(() => {});
  }, []);

  // Global keyboard shortcuts (Ctrl+K search, Ctrl+` console)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if ((e.ctrlKey || e.metaKey) && e.key === '`') {
        e.preventDefault();
        setConsoleOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleSelectSection = useCallback((section: NavSectionId) => {
    if (section === 'runtime') {
      setConsoleOpen(true);
      setConsoleTab('trace');
      return;
    }
    if (section === 'datasets') {
      setActiveSection('analysis');
      setCsvPanelOpen(true);
      return;
    }
    setActiveSection(section);
  }, []);

  const handleNewAnalysis = useCallback(() => {
    setActiveSection('analysis');
    setResult(null);
    setError('');
    setSteps([]);
    setLogs([]);
    setSubmitted('');
    setExecutionId('');
  }, []);

  async function analyze(overrideQuery?: string) {
    const activeQuery = (overrideQuery ?? query).trim();
    if (busy || !activeQuery) return;
    if (overrideQuery) setQuery(overrideQuery);
    setActiveSection('analysis');

    if (csvSummary && !csvSummary.valid) {
      setError('Corrige o quita el archivo CSV temporal inválido antes de analizar.');
      setCsvPanelOpen(true);
      return;
    }

    setBusy(true);
    setSteps([]);
    setError('');
    setResult(null);
    setExecutionId('');
    setSubmitted(activeQuery);

    const runLogs: ActivityLogEntry[] = [
      {
        id: `log-start-${Date.now()}`,
        timestamp: nowTime(),
        stage: 'Workspace',
        status: 'info',
        message: `Enviando consulta: "${activeQuery}"`,
      },
    ];
    setLogs(runLogs);

    let localSteps: AgentStep[] = [];
    let finalExecId = '';

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: activeQuery,
          ...(csvText && csvSummary?.valid ? { csvText } : {}),
        }),
      });

      if (!response.ok || !response.body) {
        let msg = `Consulta no disponible (HTTP ${response.status}).`;
        try {
          const errJson = await response.json();
          if (errJson?.error) msg = errJson.error;
        } catch {
          /* ignore */
        }
        throw Error(msg);
      }

      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = '';
      let complete = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split('\n');
        buffer = lines.pop()!;

        for (const line of lines) {
          if (!line.trim()) continue;
          const item = JSON.parse(line);
          if (item.executionId) {
            finalExecId = item.executionId;
            setExecutionId(item.executionId);
          }

          if (item.type === 'error') {
            throw Error(item.message);
          }

          if (item.type === 'step') {
            localSteps = localSteps.some((s) => s.id === item.id)
              ? localSteps.map((s) => (s.id === item.id ? item : s))
              : [...localSteps, item];
            setSteps(localSteps);

            const entry: ActivityLogEntry = {
              id: `${item.id}-${item.status}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              timestamp: nowTime(),
              stage: item.label,
              status: item.status,
              message: item.detail || item.status,
              durationMs: item.durationMs,
              tokens: item.tokens,
            };
            runLogs.push(entry);
            setLogs([...runLogs]);
          }

          if (item.type === 'result') {
            setResult(item);
            complete = true;
            const doneEntry: ActivityLogEntry = {
              id: `done-${Date.now()}`,
              timestamp: nowTime(),
              stage: 'Resultado',
              status: 'completed',
              message: `Reporte publicado (${item.count} operaciones · ${formatPEN(item.total)})`,
              durationMs: item.telemetry?.durationMs,
            };
            runLogs.push(doneEntry);
            setLogs([...runLogs]);

            setSessionReports((prev) => [
              {
                executionId: finalExecId || `exec-${Date.now()}`,
                query: activeQuery,
                createdAt: nowTime(),
                result: item,
                steps: localSteps,
                logs: [...runLogs],
              },
              ...prev.slice(0, 19),
            ]);
          }
        }
      }

      if (!complete) throw Error('Se interrumpió el flujo de análisis.');
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Falló la consulta.';
      setError(msg);
      setLogs((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          timestamp: nowTime(),
          stage: 'Error',
          status: 'error',
          message: msg,
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function exportMarkdown() {
    if (!result?.report) return;
    const rep = result.report;
    const md = [
      `# ${rep.title}`,
      `*Ejecución: ${executionId} | Fuente: ${result.source} | Proveedor: ${rep.telemetry.provider}*`,
      '',
      '## Resumen Ejecutivo',
      rep.executiveSummary,
      '',
      '## Indicadores Clave',
      ...rep.kpiCards.map((k) => `- **${k.label}**: ${k.value} (${k.detail})`),
      '',
      '## Insights Verificados',
      ...rep.insights.map((i) => `- ${i}`),
      '',
      '## Recomendación',
      rep.recommendation,
      '',
      '## Limitaciones Metodológicas',
      ...rep.limitations.map((l) => `- ${l}`),
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `datalens-${executionId.slice(0, 8) || 'reporte'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportCsvTable() {
    if (!result?.report) return;
    const header = 'segment,amount_pen,margin_pct,operations,share_pct';
    const body = result.groups
      .map((g) =>
        [
          `"${g.label.replace(/"/g, '""')}"`,
          (g.cents / 100).toFixed(2),
          g.marginPct ?? '',
          g.count ?? '',
          result.total ? ((100 * g.cents) / result.total).toFixed(2) : '0.00',
        ].join(',')
      )
      .join('\n');
    const blob = new Blob([`${header}\n${body}\n`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `datalens-${executionId.slice(0, 8) || 'tabla'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const report = result?.report;
  const activeStep = steps.find((s) => s.status === 'in_progress');
  const datasetLabel = csvSummary?.valid ? `CSV: ${csvSummary.fileName}` : 'Demo 2026';
  const contextTitle = report?.title || (busy ? 'Ejecutando análisis...' : 'Workspace Comercial');

  return (
    <>
      <AppShell
        leftSidebar={
          <Sidebar
            activeSection={activeSection}
            onSelectSection={handleSelectSection}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
            onNewAnalysis={handleNewAnalysis}
            sessionReportsCount={sessionReports.length}
            hasCustomCsv={Boolean(csvSummary?.valid)}
            runtime={runtime}
          />
        }
        topbar={
          <Topbar
            sectionLabel={SECTION_LABELS[activeSection]}
            contextTitle={contextTitle}
            datasetLabel={datasetLabel}
            hasCustomCsv={Boolean(csvSummary?.valid)}
            providerLabel={report?.telemetry.provider || runtime?.provider || 'groq'}
            busy={busy}
            hasReport={Boolean(report)}
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenDatasets={() => {
              setActiveSection('analysis');
              setCsvPanelOpen((prev) => !prev);
            }}
            onExportMarkdown={exportMarkdown}
            onExportCsv={exportCsvTable}
          />
        }
        reportCanvas={
          <main className="flex-1 min-w-0 h-full overflow-y-auto bg-background px-4 sm:px-6 lg:px-8 py-6">
            <div className="max-w-6xl mx-auto space-y-5 pb-10">
              {/* Primary Analysis Workspace */}
              {activeSection === 'analysis' && (
                <>
                  <CsvUploadPanel
                    open={csvPanelOpen}
                    onClose={() => setCsvPanelOpen(false)}
                    summary={csvSummary}
                    onApplyCsv={(text, inspected) => {
                      setCsvText(text);
                      setCsvSummary(inspected);
                    }}
                    onClearCsv={() => {
                      setCsvText('');
                      setCsvSummary(null);
                    }}
                  />

                  <QueryComposer
                    query={query}
                    onQueryChange={setQuery}
                    onSubmit={analyze}
                    busy={busy}
                    samplePrompts={SAMPLE_PROMPTS}
                    csvSummary={csvSummary}
                    onToggleCsvPanel={() => setCsvPanelOpen((p) => !p)}
                  />

                  {error && <ErrorState message={error} onRetry={() => analyze()} />}

                  {busy && !result && <LoadingState activeStepLabel={activeStep?.label} />}

                  {!busy && !result && !error && (
                    <EmptyState prompts={SAMPLE_PROMPTS} onSelectPrompt={(q) => analyze(q)} />
                  )}

                  {result && report && (
                    <div className="space-y-5">
                      <AnalysisHeader
                        submittedQuery={submitted}
                        result={result}
                        report={report}
                        onOpenConsoleAudit={() => {
                          setConsoleTab('audit');
                          setConsoleOpen(true);
                        }}
                      />

                      <ExecutiveSummary
                        summary={report.executiveSummary}
                        objective={report.objective}
                      />

                      <KPIGrid cards={report.kpiCards} toolResults={result.toolResults} />

                      <ChartSection
                        charts={report.charts}
                        anomalies={result.toolResults?.anomaly_detection?.anomalies}
                        groups={result.groups}
                        groupLabel={report.table.groupLabel}
                        metricLabel={report.table.metricLabel}
                      />

                      <DataTableSection
                        groupLabel={report.table.groupLabel}
                        metricLabel={report.table.metricLabel}
                        rows={result.groups}
                        totalCents={result.total}
                        totalCount={result.count}
                      />

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <InsightsPanel insights={report.insights} />
                        <RecommendationPanel
                          recommendation={report.recommendation}
                          audit={report.auditSummary}
                          onInspectAudit={() => {
                            setConsoleTab('audit');
                            setConsoleOpen(true);
                          }}
                        />
                      </div>

                      <MethodologyPanel limitations={report.limitations} />
                    </div>
                  )}
                </>
              )}

              {/* Session Reports View (in-memory session history) */}
              {activeSection === 'reports' && (
                <section className="rounded-xl bg-surface border border-border p-5 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                        <FileSpreadsheet className="w-4 h-4 text-primary" />
                        <span>Reportes generados en esta sesión</span>
                      </h2>
                      <p className="text-xs text-muted mt-0.5">
                        Historial temporal en memoria del navegador (sin almacenamiento permanente).
                      </p>
                    </div>
                  </div>

                  {sessionReports.length === 0 ? (
                    <p className="text-xs text-muted py-8 text-center">
                      Aún no has ejecutado análisis en esta sesión.
                    </p>
                  ) : (
                    <div className="divide-y divide-border">
                      {sessionReports.map((entry) => (
                        <button
                          key={entry.executionId}
                          type="button"
                          onClick={() => {
                            setQuery(entry.query);
                            setSubmitted(entry.query);
                            setResult(entry.result);
                            setSteps(entry.steps);
                            setLogs(entry.logs);
                            setExecutionId(entry.executionId);
                            setError('');
                            setActiveSection('analysis');
                          }}
                          className="w-full py-3 px-2 hover:bg-surface-muted/50 rounded-lg flex items-center justify-between gap-4 text-left transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-foreground truncate">
                              {entry.result.report?.title || entry.query}
                            </div>
                            <div className="text-[11px] text-muted truncate mt-0.5">
                              “{entry.query}” · {entry.result.count} operaciones · {formatPEN(entry.result.total)}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 text-xs font-mono text-muted">
                            <span>{entry.createdAt}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-primary" />
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* Settings View */}
              {activeSection === 'settings' && (
                <section className="rounded-xl bg-surface border border-border p-5 shadow-xs space-y-5">
                  <div>
                    <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                      <SettingsIcon className="w-4 h-4 text-primary" />
                      <span>Configuración de interfaz y entorno activo</span>
                    </h2>
                    <p className="text-xs text-muted mt-0.5">
                      Las credenciales de IA se administran exclusivamente en el backend (<code>.env</code>).
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-surface-muted/40 border border-border space-y-2.5">
                      <div className="text-xs font-semibold text-foreground">Apariencia</div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setTheme('dark')}
                          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border text-xs font-medium ${
                            theme === 'dark'
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'bg-surface border-border text-muted hover:text-foreground'
                          }`}
                        >
                          <Moon className="w-3.5 h-3.5" />
                          <span>Dark Mode</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setTheme('light')}
                          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border text-xs font-medium ${
                            theme === 'light'
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'bg-surface border-border text-muted hover:text-foreground'
                          }`}
                        >
                          <Sun className="w-3.5 h-3.5" />
                          <span>Light Mode</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-surface-muted/40 border border-border space-y-2 text-xs">
                      <div className="font-semibold text-foreground flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5 text-primary" />
                        <span>Proveedor activo en servidor</span>
                      </div>
                      <div className="font-mono text-muted">
                        Proveedor: <strong className="text-foreground uppercase">{runtime?.provider || 'groq'}</strong>
                      </div>
                      <div className="font-mono text-muted truncate">
                        Modelo base: <strong className="text-foreground">{runtime?.defaultModel || 'openai/gpt-oss-20b'}</strong>
                      </div>
                      {runtime?.configured && (
                        <div className="flex items-center gap-2 flex-wrap pt-1">
                          {Object.entries(runtime.configured).map(([prov, ok]) => (
                            <span
                              key={prov}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono border ${
                                ok
                                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                                  : 'bg-surface border-border text-muted'
                              }`}
                            >
                              {ok && <CheckCircle2 className="w-2.5 h-2.5" />}
                              {prov}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              )}

              {/* Docs & Tools Reference View */}
              {activeSection === 'docs' && (
                <section className="rounded-xl bg-surface border border-border p-5 shadow-xs space-y-5">
                  <div>
                    <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                      <Wrench className="w-4 h-4 text-primary" />
                      <span>Registro de Herramientas Estadísticas Autorizadas</span>
                    </h2>
                    <p className="text-xs text-muted mt-0.5">
                      Los modelos LLM nunca ejecutan código arbitrario ni sumas manuales; seleccionan únicamente herramientas deterministas verificadas de este catálogo.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {(runtime?.tools || []).map((t) => (
                      <div key={t.id} className="p-4 rounded-xl bg-surface-muted/40 border border-border space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-foreground">{t.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-primary/10 text-primary">
                            {t.id}
                          </span>
                        </div>
                        <p className="text-xs text-muted leading-relaxed">{t.description}</p>
                        <div className="text-[10px] font-mono text-muted pt-1">
                          Muestra mínima: n ≥ {t.minRows} · {t.limitations}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 rounded-xl bg-surface-muted/40 border border-border text-xs space-y-2">
                    <div className="font-semibold text-foreground flex items-center gap-1.5">
                      <Keyboard className="w-3.5 h-3.5 text-primary" />
                      <span>Atajos de teclado</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-[11px] text-muted">
                      <div><kbd className="px-1.5 py-0.5 rounded bg-surface border border-border text-foreground">Ctrl + Enter</kbd> Ejecutar consulta</div>
                      <div><kbd className="px-1.5 py-0.5 rounded bg-surface border border-border text-foreground">Ctrl + K</kbd> Búsqueda rápida</div>
                      <div><kbd className="px-1.5 py-0.5 rounded bg-surface border border-border text-foreground">Ctrl + `</kbd> Consola interna</div>
                    </div>
                  </div>
                </section>
              )}
            </div>
          </main>
        }
        bottomConsole={
          <RuntimeConsole
            isOpen={consoleOpen}
            onToggle={() => setConsoleOpen((o) => !o)}
            activeTab={consoleTab}
            onTabChange={setConsoleTab}
            busy={busy}
            hasError={Boolean(error)}
            steps={steps}
            logs={logs}
            telemetry={report?.telemetry || result?.telemetry}
            audit={report?.auditSummary}
            source={result?.source}
            executionId={executionId}
            catalog={runtime?.tools}
          />
        }
      />

      <CommandSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        sampleQueries={SAMPLE_PROMPTS}
        tools={runtime?.tools || []}
        sessionReports={sessionReports}
        onRunQuery={(q) => analyze(q)}
        onSelectSessionReport={(entry) => {
          setQuery(entry.query);
          setSubmitted(entry.query);
          setResult(entry.result);
          setSteps(entry.steps);
          setLogs(entry.logs);
          setExecutionId(entry.executionId);
          setError('');
          setActiveSection('analysis');
        }}
        onToggleTheme={toggleTheme}
        onToggleConsole={() => setConsoleOpen((o) => !o)}
        onOpenCsvPanel={() => {
          setActiveSection('analysis');
          setCsvPanelOpen(true);
        }}
      />
    </>
  );
}
