import React from 'react';
import { Play, Loader2, Upload, Database, CornerDownLeft, Sparkles } from 'lucide-react';
import type { CsvPreviewSummary } from '../../types/analytics';
import { cn } from '../../lib/utils';

export interface SamplePromptItem {
  label: string;
  category: string;
  query: string;
}

interface QueryComposerProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSubmit: (overrideQuery?: string) => void;
  busy: boolean;
  samplePrompts: SamplePromptItem[];
  csvSummary: CsvPreviewSummary | null;
  onToggleCsvPanel: () => void;
}

export const QueryComposer: React.FC<QueryComposerProps> = ({
  query,
  onQueryChange,
  onSubmit,
  busy,
  samplePrompts,
  csvSummary,
  onToggleCsvPanel,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <section className="rounded-xl bg-surface border border-border shadow-xs overflow-hidden">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        {/* Top Composer Header */}
        <div className="px-4 pt-3 pb-1.5 flex items-center justify-between gap-2">
          <label
            htmlFor="query"
            className="text-xs font-semibold text-foreground flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>Consulta empresarial</span>
          </label>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleCsvPanel}
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors',
                csvSummary?.valid
                  ? 'bg-primary/10 border-primary/30 text-primary'
                  : 'bg-surface-muted border-border text-muted hover:text-foreground'
              )}
            >
              {csvSummary?.valid ? (
                <>
                  <Database className="w-3 h-3" />
                  <span>
                    {csvSummary.fileName} ({csvSummary.rowCount} reg.)
                  </span>
                </>
              ) : (
                <>
                  <Upload className="w-3 h-3" />
                  <span>Fuente: Demo 2026 · Cargar CSV</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Textarea Input */}
        <div className="px-4 py-1.5">
          <textarea
            id="query"
            rows={2}
            value={query}
            disabled={busy}
            maxLength={1200}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe la métrica, dimensión, periodo o análisis estadístico que necesitas (ej. utilidad por producto, correlación, anomalías)..."
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted resize-none focus:outline-none leading-relaxed disabled:opacity-60"
          />
        </div>

        {/* Bottom Action & Prompt Bar */}
        <div className="px-4 py-2.5 bg-surface-muted/50 border-t border-border flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {samplePrompts.map((sp) => (
              <button
                key={sp.label}
                type="button"
                disabled={busy}
                onClick={() => onSubmit(sp.query)}
                className="px-2.5 py-1 rounded-md bg-surface hover:bg-surface-muted border border-border text-[11px] font-medium text-muted hover:text-foreground transition-colors disabled:opacity-50"
              >
                {sp.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono text-muted">
              <CornerDownLeft className="w-3 h-3" />
              Ctrl+Enter
            </span>
            <button
              type="submit"
              disabled={busy || !query.trim()}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-primary hover:opacity-95 text-primary-foreground text-xs font-semibold shadow-xs transition-all disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              {busy ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Analizando...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Analizar</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
};
