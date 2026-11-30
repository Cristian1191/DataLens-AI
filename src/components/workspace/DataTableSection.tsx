import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Search, SlidersHorizontal, Copy, Check } from 'lucide-react';
import type { GroupRow } from '../../types/analytics';
import { formatPEN, cn } from '../../lib/utils';

type SortKey = 'label' | 'cents' | 'marginPct' | 'count' | 'avgCents';

interface DataTableSectionProps {
  groupLabel: string;
  metricLabel: string;
  rows: GroupRow[];
  totalCents: number;
  totalCount: number;
}

export const DataTableSection: React.FC<DataTableSectionProps> = ({
  groupLabel,
  metricLabel,
  rows,
  totalCents,
  totalCount,
}) => {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('cents');
  const [ascending, setAscending] = useState(false);
  const [showAvg, setShowAvg] = useState(true);
  const [showMargin, setShowMargin] = useState(true);
  const [copied, setCopied] = useState(false);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setAscending(!ascending);
    } else {
      setSortKey(key);
      setAscending(false);
    }
  };

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = rows.filter((r) => !q || r.label.toLowerCase().includes(q));
    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'label') cmp = a.label.localeCompare(b.label);
      else cmp = (a[sortKey] ?? 0) - (b[sortKey] ?? 0);
      return ascending ? cmp : -cmp;
    });
    return sorted;
  }, [rows, search, sortKey, ascending]);

  const copyTsv = () => {
    const header = ['Segmento', metricLabel, 'Margen %', 'Operaciones', 'Promedio/Op', 'Aporte %'].join('\t');
    const body = filteredAndSorted
      .map((r) =>
        [
          r.label,
          (r.cents / 100).toFixed(2),
          r.marginPct ?? '',
          r.count ?? '',
          r.avgCents ? (r.avgCents / 100).toFixed(2) : '',
          totalCents ? ((100 * r.cents) / totalCents).toFixed(1) : '0.0',
        ].join('\t')
      )
      .join('\n');
    navigator.clipboard.writeText(`${header}\n${body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      aria-label="Tabla de desglose analítico"
      className="rounded-xl bg-surface border border-border overflow-hidden shadow-xs"
    >
      {/* Toolbar */}
      <div className="p-4 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Desglose por {groupLabel} ({metricLabel})
          </h3>
          <p className="text-xs text-muted mt-0.5 tabular-nums">
            Mostrando {filteredAndSorted.length} de {rows.length} segmentos · Conciliado en centavos enteros
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar segmento..."
              className="h-8 pl-8 pr-2.5 rounded-lg bg-surface-muted border border-border text-xs text-foreground placeholder:text-muted focus:outline-none focus:border-primary w-40 sm:w-48"
            />
          </div>

          {/* Column toggles */}
          <div className="hidden sm:flex items-center gap-1 px-2 h-8 rounded-lg bg-surface-muted border border-border text-[11px] text-muted">
            <SlidersHorizontal className="w-3 h-3 mr-1 text-primary" />
            <button
              type="button"
              onClick={() => setShowMargin(!showMargin)}
              className={cn(
                'px-1.5 py-0.5 rounded transition-colors',
                showMargin ? 'bg-surface text-foreground font-medium shadow-xs' : 'hover:text-foreground'
              )}
            >
              Margen
            </button>
            <button
              type="button"
              onClick={() => setShowAvg(!showAvg)}
              className={cn(
                'px-1.5 py-0.5 rounded transition-colors',
                showAvg ? 'bg-surface text-foreground font-medium shadow-xs' : 'hover:text-foreground'
              )}
            >
              Promedio
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setSortKey('cents');
              setAscending(!ascending);
            }}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-surface-muted hover:bg-surface-muted/80 border border-border text-xs font-medium text-foreground transition-colors"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-primary" />
            <span>Ordenar de {ascending ? 'mayor a menor' : 'menor a mayor'}</span>
          </button>

          <button
            type="button"
            onClick={copyTsv}
            title="Copiar tabla para Excel / Sheets"
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-surface-muted hover:bg-surface-muted/80 border border-border text-xs font-medium text-muted hover:text-foreground transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copied ? 'Copiado' : 'Copiar'}</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-border bg-surface-muted/60 text-muted uppercase text-[10px] tracking-wider font-semibold">
              <th className="py-2.5 px-4">
                <button type="button" onClick={() => toggleSort('label')} className="hover:text-foreground">
                  Segmento
                </button>
              </th>
              <th className="py-2.5 px-4 text-right">
                <button type="button" onClick={() => toggleSort('cents')} className="hover:text-foreground">
                  Importe
                </button>
              </th>
              {showMargin && (
                <th className="py-2.5 px-4 text-right">
                  <button type="button" onClick={() => toggleSort('marginPct')} className="hover:text-foreground">
                    Margen %
                  </button>
                </th>
              )}
              <th className="py-2.5 px-4 text-right">
                <button type="button" onClick={() => toggleSort('count')} className="hover:text-foreground">
                  Operaciones
                </button>
              </th>
              {showAvg && (
                <th className="py-2.5 px-4 text-right">
                  <button type="button" onClick={() => toggleSort('avgCents')} className="hover:text-foreground">
                    Ticket / Op
                  </button>
                </th>
              )}
              <th className="py-2.5 px-4">Aporte al total</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border/70 text-foreground tabular-nums">
            {filteredAndSorted.length > 0 ? (
              filteredAndSorted.map((g) => {
                const share = totalCents > 0 ? (100 * g.cents) / totalCents : 0;
                return (
                  <tr key={g.label} className="hover:bg-surface-muted/40 transition-colors">
                    <td className="py-3 px-4 font-medium">{g.label}</td>
                    <td className="py-3 px-4 text-right font-mono font-semibold">{formatPEN(g.cents)}</td>
                    {showMargin && (
                      <td className="py-3 px-4 text-right font-mono">
                        {typeof g.marginPct === 'number' ? (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px]">
                            {g.marginPct.toFixed(1)}%
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                    )}
                    <td className="py-3 px-4 text-right font-mono text-muted">
                      {g.count?.toLocaleString('es-PE') ?? '—'}
                    </td>
                    {showAvg && (
                      <td className="py-3 px-4 text-right font-mono text-muted">
                        {typeof g.avgCents === 'number' ? formatPEN(g.avgCents) : '—'}
                      </td>
                    )}
                    <td className="py-3 px-4 min-w-[160px]">
                      <div className="flex items-center gap-2.5">
                        <div className="w-24 h-1.5 rounded-full bg-surface-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${Math.max(0, Math.min(100, share))}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-muted w-12 text-right">
                          {totalCents ? `${share.toFixed(1)}%` : 'Sin base'}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="py-8 text-center text-muted">
                  Ningún segmento coincide con “{search}”.
                </td>
              </tr>
            )}
          </tbody>

          <tfoot>
            <tr className="border-t border-border bg-surface-muted/40 font-semibold text-foreground tabular-nums">
              <td className="py-2.5 px-4">Total consolidado</td>
              <td className="py-2.5 px-4 text-right font-mono">{formatPEN(totalCents)}</td>
              {showMargin && <td className="py-2.5 px-4 text-right font-mono text-muted">—</td>}
              <td className="py-2.5 px-4 text-right font-mono text-muted">
                {totalCount.toLocaleString('es-PE')}
              </td>
              {showAvg && (
                <td className="py-2.5 px-4 text-right font-mono text-muted">
                  {totalCount > 0 ? formatPEN(Math.round(totalCents / totalCount)) : '—'}
                </td>
              )}
              <td className="py-2.5 px-4 font-mono text-[11px] text-muted">100.0%</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
};
