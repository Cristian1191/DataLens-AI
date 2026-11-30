import React from 'react';
import {
  Menu,
  Search,
  Database,
  Download,
  Sun,
  Moon,
  ChevronRight,
  Cpu,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import type { ThemeMode } from '../../lib/useTheme';

interface TopbarProps {
  sectionLabel: string;
  contextTitle: string;
  datasetLabel: string;
  hasCustomCsv: boolean;
  providerLabel: string;
  busy: boolean;
  hasReport: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
  onOpenDatasets: () => void;
  onExportMarkdown: () => void;
  onExportCsv: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  sectionLabel,
  contextTitle,
  datasetLabel,
  hasCustomCsv,
  providerLabel,
  busy,
  hasReport,
  theme,
  onToggleTheme,
  onOpenMobileMenu,
  onOpenSearch,
  onOpenDatasets,
  onExportMarkdown,
  onExportCsv,
}) => {
  return (
    <header className="h-14 shrink-0 px-4 lg:px-6 border-b border-border bg-surface flex items-center justify-between gap-3 z-10">
      {/* Left: Mobile Trigger + Breadcrumbs */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Abrir navegación"
          className="lg:hidden p-1.5 rounded-md text-muted hover:text-foreground hover:bg-surface-muted"
        >
          <Menu className="w-4 h-4" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs min-w-0">
          <span className="text-muted hidden sm:inline">Workspace</span>
          <ChevronRight className="w-3.5 h-3.5 text-muted/60 hidden sm:inline shrink-0" />
          <span className="text-muted font-medium shrink-0">{sectionLabel}</span>
          <ChevronRight className="w-3.5 h-3.5 text-muted/60 shrink-0" />
          <span className="font-semibold text-foreground truncate max-w-[180px] sm:max-w-[300px]">
            {contextTitle}
          </span>
        </nav>
      </div>

      {/* Right: Search, Dataset, Provider, Export, Theme */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Global Command Search */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="hidden md:flex items-center justify-between gap-4 h-8 px-2.5 rounded-lg bg-surface-muted hover:bg-surface-muted/80 border border-border text-xs text-muted hover:text-foreground transition-colors w-52 lg:w-64"
        >
          <span className="flex items-center gap-1.5 truncate">
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Buscar consultas o acciones...</span>
          </span>
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface border border-border text-muted">
            Ctrl K
          </kbd>
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Buscar"
          className="md:hidden p-1.5 rounded-lg bg-surface-muted border border-border text-muted hover:text-foreground"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Dataset Badge */}
        <button
          type="button"
          onClick={onOpenDatasets}
          title="Gestionar fuente de datos activa"
          className={`hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-xs font-medium transition-colors ${
            hasCustomCsv
              ? 'bg-primary/10 border-primary/30 text-primary'
              : 'bg-surface-muted border-border text-foreground hover:border-primary/40'
          }`}
        >
          <Database className="w-3.5 h-3.5 text-primary shrink-0" />
          <span className="max-w-[120px] truncate">{datasetLabel}</span>
        </button>

        {/* Provider + Execution Status Badge */}
        <div className="hidden xl:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-surface-muted border border-border text-xs font-mono text-muted">
          {busy ? (
            <Loader2 className="w-3.5 h-3.5 text-primary animate-spin" />
          ) : (
            <Cpu className="w-3.5 h-3.5 text-primary" />
          )}
          <span className="uppercase text-foreground font-semibold">{providerLabel}</span>
          {!busy && hasReport && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
        </div>

        {/* Export Actions */}
        {hasReport && (
          <div className="hidden sm:flex items-center rounded-lg border border-border bg-surface overflow-hidden">
            <button
              type="button"
              onClick={onExportMarkdown}
              title="Exportar reporte en Markdown"
              className="inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-medium text-foreground hover:bg-surface-muted transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-primary" />
              <span>MD</span>
            </button>
            <span className="w-px h-4 bg-border" />
            <button
              type="button"
              onClick={onExportCsv}
              title="Exportar tabla en CSV"
              className="inline-flex items-center h-8 px-2.5 text-xs font-medium text-muted hover:text-foreground hover:bg-surface-muted transition-colors"
            >
              CSV
            </button>
          </div>
        )}

        {/* Light / Dark Theme Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
          className="h-8 w-8 rounded-lg border border-border bg-surface hover:bg-surface-muted flex items-center justify-center text-muted hover:text-foreground transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
