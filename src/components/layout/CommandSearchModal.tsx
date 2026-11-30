import React, { useMemo, useState } from 'react';
import { Search, Sparkles, Wrench, FileText, Terminal, SunMoon, Upload, X } from 'lucide-react';
import type { SessionReportEntry, ToolCatalogItem } from '../../types/analytics';

interface CommandSearchModalProps {
  open: boolean;
  onClose: () => void;
  sampleQueries: { label: string; category: string; query: string }[];
  tools: ToolCatalogItem[];
  sessionReports: SessionReportEntry[];
  onRunQuery: (query: string) => void;
  onSelectSessionReport: (entry: SessionReportEntry) => void;
  onToggleTheme: () => void;
  onToggleConsole: () => void;
  onOpenCsvPanel: () => void;
}

export const CommandSearchModal: React.FC<CommandSearchModalProps> = ({
  open,
  onClose,
  sampleQueries,
  tools,
  sessionReports,
  onRunQuery,
  onSelectSessionReport,
  onToggleTheme,
  onToggleConsole,
  onOpenCsvPanel,
}) => {
  const [term, setTerm] = useState('');

  const handleClose = () => {
    setTerm('');
    onClose();
  };

  const q = term.trim().toLowerCase();

  const filteredQueries = useMemo(
    () =>
      sampleQueries.filter(
        (s) => !q || s.label.toLowerCase().includes(q) || s.query.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
      ),
    [sampleQueries, q]
  );

  const filteredReports = useMemo(
    () => sessionReports.filter((r) => !q || r.query.toLowerCase().includes(q)),
    [sessionReports, q]
  );

  const filteredTools = useMemo(
    () =>
      tools.filter(
        (t) => !q || t.name.toLowerCase().includes(q) || t.id.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
      ),
    [tools, q]
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
      <div className="fixed inset-0 bg-black/50" onClick={handleClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Búsqueda rápida y comandos"
        className="relative z-10 w-full max-w-xl rounded-xl bg-surface border border-border shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-2.5 px-3.5 h-12 border-b border-border">
          <Search className="w-4 h-4 text-muted shrink-0" />
          <input
            type="text"
            autoFocus
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Buscar análisis sugeridos, reportes en sesión, herramientas o acciones..."
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar búsqueda"
            className="p-1 rounded text-muted hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2 space-y-3 text-xs">
          {/* Quick Actions */}
          <div>
            <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
              Acciones rápidas
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
              <button
                type="button"
                onClick={() => {
                  onOpenCsvPanel();
                  handleClose();
                }}
                className="flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-surface-muted text-foreground text-left"
              >
                <Upload className="w-3.5 h-3.5 text-primary" />
                <span>Cargar CSV temporal</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleConsole();
                  handleClose();
                }}
                className="flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-surface-muted text-foreground text-left"
              >
                <Terminal className="w-3.5 h-3.5 text-primary" />
                <span>Alternar consola</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleTheme();
                  handleClose();
                }}
                className="flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-surface-muted text-foreground text-left"
              >
                <SunMoon className="w-3.5 h-3.5 text-primary" />
                <span>Cambiar tema</span>
              </button>
            </div>
          </div>

          {/* Sample Queries */}
          {filteredQueries.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
                Ejecutar consulta analítica
              </div>
              <div className="space-y-0.5">
                {filteredQueries.map((sq) => (
                  <button
                    key={sq.label}
                    type="button"
                    onClick={() => {
                      onRunQuery(sq.query);
                      handleClose();
                    }}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-surface-muted text-left"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span className="text-foreground truncate">{sq.query}</span>
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-muted text-muted shrink-0">
                      {sq.category}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Session Reports */}
          {filteredReports.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
                Reportes de esta sesión
              </div>
              <div className="space-y-0.5">
                {filteredReports.map((rep) => (
                  <button
                    key={rep.executionId}
                    type="button"
                    onClick={() => {
                      onSelectSessionReport(rep);
                      handleClose();
                    }}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-surface-muted text-left"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <FileText className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span className="text-foreground truncate">{rep.query}</span>
                    </span>
                    <span className="text-[10px] font-mono text-muted shrink-0">{rep.createdAt}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Statistical Tools Reference */}
          {filteredTools.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
                Herramientas estadísticas registradas
              </div>
              <div className="space-y-0.5">
                {filteredTools.map((t) => (
                  <div key={t.id} className="px-2.5 py-1.5 rounded-lg bg-surface-muted/40 flex items-start gap-2">
                    <Wrench className="w-3.5 h-3.5 text-muted mt-0.5 shrink-0" />
                    <div>
                      <div className="font-medium text-foreground">
                        {t.name} <span className="font-mono text-[10px] text-primary">({t.id})</span>
                      </div>
                      <div className="text-[11px] text-muted">{t.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
