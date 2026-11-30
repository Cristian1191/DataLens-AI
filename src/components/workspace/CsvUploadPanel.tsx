import React, { useRef, useState } from 'react';
import {
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Trash2,
  RefreshCw,
  X,
  Info,
} from 'lucide-react';
import type { CsvPreviewSummary } from '../../types/analytics';
import { inspectCsvText, cn } from '../../lib/utils';

interface CsvUploadPanelProps {
  open: boolean;
  onClose: () => void;
  summary: CsvPreviewSummary | null;
  onApplyCsv: (csvText: string, summary: CsvPreviewSummary) => void;
  onClearCsv: () => void;
}

export const CsvUploadPanel: React.FC<CsvUploadPanelProps> = ({
  open,
  onClose,
  summary,
  onApplyCsv,
  onClearCsv,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState('');

  if (!open) return null;

  const processFile = (file?: File) => {
    if (!file) return;
    setLocalError('');
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setLocalError('Selecciona un archivo con extensión .csv.');
      return;
    }
    if (file.size > 500_000) {
      setLocalError('El archivo CSV temporal supera el límite de 500 KB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      const inspected = inspectCsvText(file.name, file.size, content);
      onApplyCsv(inspected.valid ? content : '', inspected);
    };
    reader.onerror = () => {
      setLocalError('No se pudo leer el archivo seleccionado.');
    };
    reader.readAsText(file, 'utf-8');
  };

  return (
    <section
      aria-label="Panel de carga de CSV temporal en memoria"
      className="rounded-xl bg-surface border border-border p-4 sm:p-5 shadow-xs space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">
              Dataset CSV temporal en memoria
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-surface-muted border border-border text-muted">
              Sin persistencia en disco
            </span>
          </div>
          <p className="text-xs text-muted mt-1">
            Carga datos propios para analizarlos con el mismo pipeline multiagente, o utiliza el dataset sintético reproducible Demo 2026 (720 operaciones).
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar panel de dataset"
          className="p-1 rounded-md text-muted hover:text-foreground hover:bg-surface-muted"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Dropzone / Current File Summary */}
        <div className="lg:col-span-7">
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              processFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          {!summary ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                processFile(e.dataTransfer.files?.[0]);
              }}
              onClick={() => inputRef.current?.click()}
              className={cn(
                'h-full min-h-[140px] rounded-xl border border-dashed p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-colors',
                dragging
                  ? 'border-primary bg-primary/5'
                  : 'border-border bg-surface-muted/40 hover:border-primary/50 hover:bg-surface-muted/70'
              )}
            >
              <Upload className="w-6 h-6 text-primary mb-2" />
              <div className="text-xs font-semibold text-foreground">
                Haz clic para seleccionar un archivo CSV o arrástralo aquí
              </div>
              <div className="text-[11px] text-muted mt-1">
                Máximo 500 KB · hasta 10,000 registros · codificación UTF-8
              </div>
            </div>
          ) : (
            <div
              className={cn(
                'rounded-xl border p-4 space-y-3',
                summary.valid
                  ? 'bg-emerald-500/5 border-emerald-500/30'
                  : 'bg-rose-500/5 border-rose-500/30'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {summary.valid ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  )}
                  <div className="truncate">
                    <div className="text-xs font-semibold text-foreground truncate">
                      {summary.fileName}
                    </div>
                    <div className="text-[11px] text-muted tabular-nums">
                      {(summary.sizeBytes / 1024).toFixed(1)} KB · {summary.rowCount.toLocaleString('es-PE')} registros detectados
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-surface border border-border text-[11px] font-medium text-foreground hover:bg-surface-muted"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Reemplazar</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClearCsv}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-surface border border-border text-[11px] font-medium text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Quitar</span>
                  </button>
                </div>
              </div>

              {summary.error ? (
                <p className="text-xs text-rose-500 font-medium">{summary.error}</p>
              ) : (
                <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
                  <div className="p-2 rounded-lg bg-surface border border-border">
                    <div className="text-[10px] text-muted">Periodo</div>
                    <div className="font-mono font-semibold text-foreground mt-0.5">
                      {summary.periodSpan || '2026'}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-surface border border-border">
                    <div className="text-[10px] text-muted">Productos</div>
                    <div className="font-mono font-semibold text-foreground mt-0.5 tabular-nums">
                      {summary.distinctProducts}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-surface border border-border">
                    <div className="text-[10px] text-muted">Regiones</div>
                    <div className="font-mono font-semibold text-foreground mt-0.5 tabular-nums">
                      {summary.distinctRegions}
                    </div>
                  </div>
                </div>
              )}

              {summary.detectedColumns.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap text-[10px] font-mono">
                  <span className="text-muted">Columnas detectadas:</span>
                  {summary.detectedColumns.map((col) => (
                    <span
                      key={col}
                      className="px-1.5 py-0.5 rounded bg-surface border border-border text-foreground"
                    >
                      {col}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {localError && (
            <p className="text-xs text-rose-500 mt-2 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{localError}</span>
            </p>
          )}
        </div>

        {/* Schema Documentation Box */}
        <div className="lg:col-span-5 rounded-xl bg-surface-muted/50 border border-border p-3.5 text-xs space-y-2">
          <div className="flex items-center gap-1.5 font-semibold text-foreground">
            <Info className="w-3.5 h-3.5 text-primary" />
            <span>Esquema soportado</span>
          </div>
          <p className="text-[11px] text-muted leading-relaxed">
            Cabecera obligatoria con importes expresados en <strong>centavos enteros</strong> para garantizar conciliación contable exacta:
          </p>
          <pre className="p-2.5 rounded-lg bg-surface border border-border font-mono text-[10px] text-foreground overflow-x-auto">
{`month,product,region,revenue,cost
2026-10,Monitor,Norte,65000,48000
2026-11,Teclado,Sur,24000,13000`}
          </pre>
        </div>
      </div>
    </section>
  );
};
