import React from 'react';
import { TrendingUp, TrendingDown, Minus, Info } from 'lucide-react';
import type { KpiCard, ToolResultsPayload } from '../../types/analytics';
import { cn, formatPct } from '../../lib/utils';

interface KPIGridProps {
  cards: KpiCard[];
  toolResults?: ToolResultsPayload;
  periodLabel?: string;
}

interface HonestBadge {
  text: string;
  tone: 'positive' | 'negative' | 'neutral';
  tooltip: string;
}

function resolveHonestComparison(card: KpiCard, toolResults?: ToolResultsPayload): HonestBadge | null {
  if (!toolResults) return null;

  if (card.id === 'total' && toolResults.time_series_trend) {
    const g = toolResults.time_series_trend.avgMomGrowthPct;
    return {
      text: `${formatPct(g, true)} MoM`,
      tone: g > 0.5 ? 'positive' : g < -0.5 ? 'negative' : 'neutral',
      tooltip: 'Variación promedio intermensual calculada sobre la serie del período',
    };
  }

  if (card.id === 'leader' && toolResults.group_comparison?.comparable) {
    const sp = toolResults.group_comparison.spreadPct;
    return {
      text: `+${sp.toFixed(1)}% vs rezagado`,
      tone: 'positive',
      tooltip: 'Brecha relativa exacta frente al segmento de menor importe',
    };
  }

  if (card.id === 'trend' && toolResults.time_series_trend) {
    const dir = toolResults.time_series_trend.direction;
    return {
      text: dir,
      tone: dir === 'Creciente' ? 'positive' : dir === 'Decreciente' ? 'negative' : 'neutral',
      tooltip: 'Dirección determinada por la tasa media intermensual',
    };
  }

  if (card.id === 'anomalies' && toolResults.anomaly_detection) {
    const n = toolResults.anomaly_detection.anomaliesCount;
    return {
      text: n === 0 ? 'Estable' : 'Atípico',
      tone: n === 0 ? 'positive' : 'negative',
      tooltip: 'Criterio estadístico 1.5×IQR y |z| >= 2.0',
    };
  }

  return null;
}

export const KPIGrid: React.FC<KPIGridProps> = ({ cards, toolResults }) => {
  if (!cards.length) return null;

  return (
    <section aria-label="Indicadores clave de rendimiento" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
      {cards.map((card) => {
        const badge = resolveHonestComparison(card, toolResults);
        return (
          <div
            key={card.id}
            className={cn(
              'rounded-xl bg-surface border p-4 shadow-xs flex flex-col justify-between transition-colors',
              card.accent ? 'border-primary/40' : 'border-border hover:border-primary/30'
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-muted truncate">{card.label}</span>
              {badge ? (
                <span
                  title={badge.tooltip}
                  className={cn(
                    'inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-semibold shrink-0 tabular-nums',
                    badge.tone === 'positive' && 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
                    badge.tone === 'negative' && 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
                    badge.tone === 'neutral' && 'bg-surface-muted text-muted'
                  )}
                >
                  {badge.tone === 'positive' && <TrendingUp className="w-3 h-3" />}
                  {badge.tone === 'negative' && <TrendingDown className="w-3 h-3" />}
                  {badge.tone === 'neutral' && <Minus className="w-3 h-3" />}
                  {badge.text}
                </span>
              ) : (
                <span title={card.detail} className="text-muted/60">
                  <Info className="w-3.5 h-3.5" />
                </span>
              )}
            </div>

            <div className="text-2xl font-bold tracking-tight text-foreground tabular-nums my-2 truncate" title={card.value}>
              {card.value}
            </div>

            <p className="text-[11px] text-muted leading-snug line-clamp-2">{card.detail}</p>
          </div>
        );
      })}
    </section>
  );
};
