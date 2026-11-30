import React from 'react';
import {
  BarChart2,
  FileSpreadsheet,
  Database,
  Terminal,
  Settings,
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Layers,
  Cpu,
  X,
} from 'lucide-react';
import type { NavSectionId, RuntimeConfig } from '../../types/analytics';
import { cn } from '../../lib/utils';

interface SidebarProps {
  activeSection: NavSectionId;
  onSelectSection: (section: NavSectionId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNewAnalysis: () => void;
  sessionReportsCount: number;
  hasCustomCsv: boolean;
  runtime: RuntimeConfig | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onNewAnalysis,
  sessionReportsCount,
  hasCustomCsv,
  runtime,
}) => {
  const primaryItems: { id: NavSectionId; label: string; icon: React.ReactNode; badge?: string | number }[] = [
    { id: 'analysis', label: 'Analysis', icon: <BarChart2 className="w-4 h-4" /> },
    {
      id: 'reports',
      label: 'Reports',
      icon: <FileSpreadsheet className="w-4 h-4" />,
      badge: sessionReportsCount > 0 ? sessionReportsCount : undefined,
    },
    {
      id: 'datasets',
      label: 'Datasets',
      icon: <Database className="w-4 h-4" />,
      badge: hasCustomCsv ? 'CSV' : 'Demo',
    },
  ];

  const systemItems: { id: NavSectionId; label: string; icon: React.ReactNode }[] = [
    { id: 'runtime', label: 'Activity / Runtime', icon: <Terminal className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
    { id: 'docs', label: 'Docs / Tools', icon: <BookOpen className="w-4 h-4" /> },
  ];

  const renderContent = (isMobile = false) => {
    const isNarrow = collapsed && !isMobile;
    return (
      <div className="flex flex-col h-full bg-surface border-r border-border select-none">
        {/* Brand Header */}
        <div className="h-14 px-3.5 flex items-center justify-between border-b border-border">
          {!isNarrow ? (
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-7 h-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shadow-xs shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div className="truncate">
                <div className="text-sm font-semibold tracking-tight text-foreground leading-none">
                  DataLens <span className="text-primary">AI</span>
                </div>
                <div className="text-[10px] text-muted font-mono mt-0.5">Enterprise GenBI</div>
              </div>
            </div>
          ) : (
            <div className="mx-auto w-7 h-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Cerrar menú lateral"
              className="p-1.5 rounded-md text-muted hover:text-foreground hover:bg-surface-muted"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            !isNarrow && (
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Colapsar barra lateral"
                aria-label="Colapsar barra lateral"
                className="p-1.5 rounded-md text-muted hover:text-foreground hover:bg-surface-muted transition-colors"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {/* New Query CTA */}
        <div className="p-3">
          <button
            type="button"
            onClick={() => {
              onNewAnalysis();
              if (isMobile) onCloseMobile();
            }}
            title="Nuevo análisis"
            className={cn(
              'w-full flex items-center justify-center gap-2 rounded-lg bg-primary hover:opacity-95 text-primary-foreground text-xs font-medium py-2 px-3 shadow-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
              isNarrow && 'px-0'
            )}
          >
            <Plus className="w-4 h-4 shrink-0" />
            {!isNarrow && <span>Nuevo análisis</span>}
          </button>
        </div>

        {/* Navigation Modules */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-1 space-y-5">
          <div>
            {!isNarrow && (
              <div className="px-2 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted">
                Workspace
              </div>
            )}
            <div className="space-y-0.5">
              {primaryItems.map((item) => {
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    onClick={() => {
                      onSelectSection(item.id);
                      if (isMobile) onCloseMobile();
                    }}
                    className={cn(
                      'w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors',
                      active
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted hover:text-foreground hover:bg-surface-muted',
                      isNarrow && 'justify-center px-0'
                    )}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      {item.icon}
                      {!isNarrow && <span className="truncate">{item.label}</span>}
                    </span>
                    {!isNarrow && item.badge !== undefined && (
                      <span
                        className={cn(
                          'text-[10px] font-mono px-1.5 py-0.5 rounded-md tabular-nums',
                          active ? 'bg-primary/15 text-primary' : 'bg-surface-muted text-muted'
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            {!isNarrow && (
              <div className="px-2 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted">
                Platform
              </div>
            )}
            <div className="space-y-0.5">
              {systemItems.map((item) => {
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    onClick={() => {
                      onSelectSection(item.id);
                      if (isMobile) onCloseMobile();
                    }}
                    className={cn(
                      'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors',
                      active
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted hover:text-foreground hover:bg-surface-muted',
                      isNarrow && 'justify-center px-0'
                    )}
                  >
                    {item.icon}
                    {!isNarrow && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Footer Runtime Indicator */}
        <div className="p-3 border-t border-border bg-surface-muted/40">
          {isNarrow ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Expandir barra lateral"
              aria-label="Expandir barra lateral"
              className="w-full flex justify-center p-1.5 rounded-md text-muted hover:text-foreground hover:bg-surface-muted"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-foreground">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span className="uppercase">{runtime?.provider || 'groq'}</span>
                </div>
                <div className="text-[10px] font-mono text-muted truncate mt-0.5">
                  {runtime?.defaultModel || 'openai/gpt-oss-20b'}
                </div>
              </div>
              <Cpu className="w-4 h-4 text-muted shrink-0" />
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:block h-full shrink-0 transition-all duration-200',
          collapsed ? 'w-16' : 'w-60'
        )}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={onCloseMobile} />
          <aside className="relative w-64 max-w-[80vw] h-full z-10 shadow-xl">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
