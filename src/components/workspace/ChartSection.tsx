import React, { useState } from 'react';
import { BarChart3, TrendingUp, ScatterChart, Activity, AlertCircle } from 'lucide-react';
import type { AnomalyItem, DynamicChartSpec, GroupRow } from '../../types/analytics';
import { formatCompactPEN, formatNumber, formatPEN, cn } from '../../lib/utils';

interface ChartSectionProps {
  charts: DynamicChartSpec[];
  anomalies?: AnomalyItem[];
  groups?: GroupRow[];
  groupLabel?: string;
  metricLabel?: string;
}

const TemporalChartCard: React.FC<{ chart: DynamicChartSpec; anomalies: AnomalyItem[] }> = ({
  chart,
  anomalies,
}) => {
  const data = chart.data || [];
  const [selected, setSelected] = useState<string>('');
  if (!data.length) return null;

  const anomalyMap = new Map(anomalies.map((a) => [a.label, a]));
  const active = data.find((d) => d.label === selected) || null;
  const activeAnomaly = active ? anomalyMap.get(active.label) : undefined;

  if (chart.type === 'line' && data.length >= 2) {
    const w = 720;
    const h = 210;
    const padL = 62;
    const padR = 20;
    const padT = 18;
    const padB = 30;
    const vals = data.map((d) => d.value);
    const minVal = Math.min(0, ...vals);
    const maxVal = Math.max(1, ...vals);
    const span = Math.max(1, maxVal - minVal);

    const coords = data.map((d, idx) => {
      const x = padL + (idx / (data.length - 1)) * (w - padL - padR);
      const y = h - padB - ((d.value - minVal) / span) * (h - padT - padB);
      return { x, y, ...d, anomaly: anomalyMap.get(d.label) };
    });

    const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ');
    const areaPath = `M ${coords[0].x},${h - padB} L ${coords
      .map((c) => `${c.x},${c.y}`)
      .join(' L ')} L ${coords[coords.length - 1].x},${h - padB} Z`;

    const ticks = [0, 0.5, 1].map((t) => {
      const v = minVal + t * span;
      const y = h - padB - t * (h - padT - padB);
      return { v, y };
    });

    return (
      <div className="rounded-xl bg-surface border border-border p-5 shadow-xs space-y-3">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              <span>{chart.title}</span>
            </h3>
            <p className="text-xs text-muted mt-0.5">{chart.subtitle}</p>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-mono">
            <span className="inline-flex items-center gap-1.5 text-muted">
              <span className="w-2.5 h-0.5 bg-primary inline-block" />
              Serie mensual
            </span>
            {anomalies.length > 0 && (
              <span className="inline-flex items-center gap-1 text-rose-500 font-semibold">
                <AlertCircle className="w-3 h-3" />
                {anomalies.length} anomalía(s)
              </span>
            )}
          </div>
        </div>

        {active && (
          <div className="px-3 py-1.5 rounded-lg bg-surface-muted border border-border flex items-center justify-between text-xs font-mono tabular-nums">
            <span className="font-semibold text-foreground">{active.label}</span>
            <div className="flex items-center gap-3">
              <span className="text-primary font-semibold">{formatPEN(active.value)}</span>
              {active.momGrowthPct != null && (
                <span className={active.momGrowthPct >= 0 ? 'text-emerald-500' : 'text-rose-500'}>
                  {active.momGrowthPct >= 0 ? '+' : ''}
                  {active.momGrowthPct}% MoM
                </span>
              )}
              {activeAnomaly && (
                <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-500 text-[10px]">
                  {activeAnomaly.reason} (z={activeAnomaly.zScore})
                </span>
              )}
            </div>
          </div>
        )}

        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-52 overflow-visible" role="img" aria-label={chart.title}>
          <defs>
            <linearGradient id={`area-${chart.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(var(--primary))" stopOpacity="0.22" />
              <stop offset="100%" stopColor="rgb(var(--primary))" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {ticks.map((tk, idx) => (
            <g key={idx}>
              <line
                x1={padL}
                x2={w - padR}
                y1={tk.y}
                y2={tk.y}
                stroke="rgb(var(--border))"
                strokeDasharray="3 3"
              />
              <text
                x={padL - 8}
                y={tk.y + 3}
                textAnchor="end"
                fontSize="10"
                fill="rgb(var(--muted))"
                className="font-mono"
              >
                {formatCompactPEN(tk.v)}
              </text>
            </g>
          ))}

          <path d={areaPath} fill={`url(#area-${chart.id})`} />
          <polyline
            fill="none"
            stroke="rgb(var(--primary))"
            strokeWidth="2.25"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={polyline}
          />

          {coords.map((c, idx) => {
            const isSelected = selected === c.label;
            const isAnomaly = Boolean(c.anomaly);
            const showLabel = data.length <= 6 || idx % 2 === 0 || idx === data.length - 1;
            return (
              <g
                key={c.label}
                onClick={() => setSelected(c.label)}
                onMouseEnter={() => setSelected(c.label)}
                className="cursor-pointer"
              >
                {isAnomaly && (
                  <circle cx={c.x} cy={c.y} r={9} fill="rgb(244 63 94 / 0.2)" />
                )}
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isSelected ? 5.5 : isAnomaly ? 5 : 3.75}
                  fill={isAnomaly ? '#F43F5E' : 'rgb(var(--primary))'}
                  stroke="rgb(var(--surface))"
                  strokeWidth="2"
                >
                  <title>{`${c.label}: ${formatPEN(c.value)}`}</title>
                </circle>
                {showLabel && (
                  <text
                    x={c.x}
                    y={h - 8}
                    textAnchor="middle"
                    fontSize="10"
                    fill="rgb(var(--muted))"
                    className="font-mono"
                  >
                    {c.label.slice(5)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  const maxAbs = Math.max(1, ...data.map((d) => Math.abs(d.value)));

  return (
    <div className="rounded-xl bg-surface border border-border p-5 shadow-xs space-y-3">
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div>
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary" />
            <span>{chart.title}</span>
          </h3>
          <p className="text-xs text-muted mt-0.5">{chart.subtitle}</p>
        </div>
        {active && (
          <span className="text-xs font-mono font-semibold text-primary tabular-nums">
            {active.label} · {formatPEN(active.value)}
          </span>
        )}
      </div>

      <div className="flex items-end gap-2 h-40 pt-4 border-b border-border">
        {data.map((m) => {
          const isAnomaly = anomalyMap.has(m.label);
          const isSelected = selected === m.label;
          return (
            <div key={m.label} className="flex-1 h-full flex flex-col justify-end items-center gap-1.5">
              <button
                type="button"
                title={`${m.label}: ${formatPEN(m.value)}`}
                aria-label={`${m.label} ${formatPEN(m.value)}`}
                onClick={() => setSelected(m.label)}
                onMouseEnter={() => setSelected(m.label)}
                className={cn(
                  'w-full rounded-t-md transition-all',
                  isAnomaly
                    ? 'bg-rose-500 hover:bg-rose-400'
                    : isSelected
                      ? 'bg-primary'
                      : 'bg-primary/75 hover:bg-primary'
                )}
                style={{ height: `${Math.max(6, (100 * Math.abs(m.value)) / maxAbs)}%` }}
              />
            </div>
          );
        })}
      </div>

      <div className="flex justify-between text-[10px] font-mono text-muted">
        <span>{data[0].label}</span>
        <span>Pasa el cursor o haz clic sobre una barra para ver el detalle</span>
        <span>{data[data.length - 1].label}</span>
      </div>
    </div>
  );
};

const SegmentComparisonCard: React.FC<{
  groups: GroupRow[];
  groupLabel: string;
  metricLabel: string;
}> = ({ groups, groupLabel, metricLabel }) => {
  if (!groups.length) return null;
  const maxVal = Math.max(1, ...groups.map((g) => Math.abs(g.cents)));

  return (
    <div className="rounded-xl bg-surface border border-border p-5 shadow-xs space-y-3.5">
      <div>
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-accent-violet" />
          <span>Comparativa por {groupLabel}</span>
        </h3>
        <p className="text-xs text-muted mt-0.5">
          Participación relativa y magnitud de {metricLabel.toLowerCase()}
        </p>
      </div>

      <div className="space-y-3 pt-1">
        {groups.slice(0, 8).map((g, idx) => {
          const widthPct = Math.max(3, (Math.abs(g.cents) / maxVal) * 100);
          return (
            <div key={g.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="font-medium text-foreground flex items-center gap-1.5 truncate">
                  <span className="text-[10px] font-mono text-muted">#{idx + 1}</span>
                  <span>{g.label}</span>
                </span>
                <span className="font-mono text-foreground font-semibold">
                  {formatPEN(g.cents)}
                  {typeof g.sharePct === 'number' && (
                    <span className="text-muted font-normal ml-1.5">({g.sharePct.toFixed(1)}%)</span>
                  )}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                <div
                  className={cn(
                    'h-full rounded-full transition-all',
                    idx === 0 ? 'bg-primary' : 'bg-accent-violet/75'
                  )}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const ScatterPlotCard: React.FC<{ chart: DynamicChartSpec }> = ({ chart }) => {
  const [hovered, setHovered] = useState<number | null>(null);
  const pts = chart.points || [];
  if (!pts.length) return null;

  const w = 640;
  const h = 195;
  const padL = 52;
  const padR = 20;
  const padT = 16;
  const padB = 28;

  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);

  const meanX = xs.reduce((a, b) => a + b, 0) / pts.length;
  const meanY = ys.reduce((a, b) => a + b, 0) / pts.length;
  const cxMean = padL + ((meanX - minX) / spanX) * (w - padL - padR);
  const cyMean = h - padB - ((meanY - minY) / spanY) * (h - padT - padB);

  const activePt = hovered !== null ? pts[hovered] : null;

  return (
    <div className="rounded-xl bg-surface border border-border p-5 shadow-xs space-y-3">
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div>
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <ScatterChart className="w-4 h-4 text-primary" />
            <span>{chart.title}</span>
          </h3>
          <p className="text-xs text-muted mt-0.5">{chart.subtitle}</p>
        </div>
        {activePt && (
          <span className="text-xs font-mono text-primary tabular-nums">
            {activePt.label}: X={formatNumber(activePt.x)} · Y={formatNumber(activePt.y)}
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-48 rounded-lg bg-surface-muted/40 border border-border"
        role="img"
        aria-label={chart.title}
      >
        <line
          x1={cxMean}
          x2={cxMean}
          y1={padT}
          y2={h - padB}
          stroke="rgb(var(--border))"
          strokeDasharray="4 4"
        />
        <line
          x1={padL}
          x2={w - padR}
          y1={cyMean}
          y2={cyMean}
          stroke="rgb(var(--border))"
          strokeDasharray="4 4"
        />
        {pts.map((p, i) => {
          const cx = padL + ((p.x - minX) / spanX) * (w - padL - padR);
          const cy = h - padB - ((p.y - minY) / spanY) * (h - padT - padB);
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={hovered === i ? 5.5 : 3.8}
              fill={hovered === i ? 'rgb(var(--accent-violet))' : 'rgb(var(--primary))'}
              fillOpacity={hovered === i ? 1 : 0.78}
              onMouseEnter={() => setHovered(i)}
              className="cursor-pointer transition-all"
            >
              <title>{`${p.label}: X=${formatNumber(p.x)}, Y=${formatNumber(p.y)}`}</title>
            </circle>
          );
        })}
      </svg>

      <div className="flex justify-between text-[10px] font-mono text-muted">
        <span>Eje X: {chart.xLabel}</span>
        <span>Líneas punteadas: medias muestrales ({pts.length} puntos)</span>
        <span>Eje Y: {chart.yLabel}</span>
      </div>
    </div>
  );
};

const DistributionCard: React.FC<{ chart: DynamicChartSpec }> = ({ chart }) => {
  const s = chart.stats;
  if (!s) return null;

  const span = Math.max(1, s.max - s.min);
  const q1Pct = ((s.q1 - s.min) / span) * 100;
  const q3Pct = ((s.q3 - s.min) / span) * 100;
  const medPct = ((s.median - s.min) / span) * 100;

  const statsItems = [
    { label: 'Media', value: `S/ ${formatNumber(s.mean)}` },
    { label: 'Mediana (P50)', value: `S/ ${formatNumber(s.median)}` },
    { label: 'Desv. Estándar', value: `S/ ${formatNumber(s.stdDev)}` },
    { label: 'Rango IQR (Q3–Q1)', value: `S/ ${formatNumber(s.iqr)}` },
    { label: 'Mín / Máx', value: `S/ ${formatNumber(s.min)} – ${formatNumber(s.max)}` },
    { label: 'Asimetría', value: `${s.skewness} (n=${s.n})` },
  ];

  return (
    <div className="rounded-xl bg-surface border border-border p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" />
            <span>{chart.title}</span>
          </h3>
          <p className="text-xs text-muted mt-0.5">Resumen de posición, dispersión y cuartiles</p>
        </div>
        <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/25">
          {chart.subtitle}
        </span>
      </div>

      {/* Visual Boxplot Range Bar */}
      <div className="pt-2 pb-1">
        <div className="relative h-6 flex items-center">
          <div className="w-full h-1 bg-surface-muted rounded-full border border-border" />
          <div
            className="absolute h-4 bg-primary/20 border border-primary rounded"
            style={{ left: `${q1Pct}%`, width: `${Math.max(2, q3Pct - q1Pct)}%` }}
            title={`Q1: S/ ${formatNumber(s.q1)} — Q3: S/ ${formatNumber(s.q3)}`}
          />
          <div
            className="absolute h-5 w-0.5 bg-primary"
            style={{ left: `${medPct}%` }}
            title={`Mediana: S/ ${formatNumber(s.median)}`}
          />
        </div>
        <div className="flex justify-between text-[10px] font-mono text-muted mt-1 tabular-nums">
          <span>Mín: S/ {formatNumber(s.min)}</span>
          <span>Q1: S/ {formatNumber(s.q1)} · Mediana: S/ {formatNumber(s.median)} · Q3: S/ {formatNumber(s.q3)}</span>
          <span>Máx: S/ {formatNumber(s.max)}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {statsItems.map((it) => (
          <div key={it.label} className="p-2.5 rounded-lg bg-surface-muted/50 border border-border">
            <div className="text-[10px] text-muted uppercase tracking-wider">{it.label}</div>
            <div className="text-xs font-mono font-semibold text-foreground mt-0.5 tabular-nums">
              {it.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ChartSection: React.FC<ChartSectionProps> = ({
  charts,
  anomalies = [],
  groups = [],
  groupLabel = 'segmento',
  metricLabel = 'Importe',
}) => {
  if (!charts.length && !groups.length) return null;

  const temporalOrPrimary = charts.filter((c) => c.type === 'line' || c.type === 'bar');
  const secondaryCharts = charts.filter((c) => c.type === 'scatter' || c.type === 'distribution');

  return (
    <section aria-label="Visualizaciones analíticas" className="space-y-4">
      <div
        className={cn(
          'grid grid-cols-1 gap-4',
          groups.length > 1 && groupLabel !== 'month' && temporalOrPrimary.length > 0 && 'lg:grid-cols-12'
        )}
      >
        {temporalOrPrimary.map((chart) => (
          <div
            key={chart.id}
            className={
              groups.length > 1 && groupLabel !== 'month' ? 'lg:col-span-7' : 'col-span-full'
            }
          >
            <TemporalChartCard chart={chart} anomalies={anomalies} />
          </div>
        ))}

        {groups.length > 1 && groupLabel !== 'month' && (
          <div className={temporalOrPrimary.length > 0 ? 'lg:col-span-5' : 'col-span-full'}>
            <SegmentComparisonCard
              groups={groups}
              groupLabel={groupLabel}
              metricLabel={metricLabel}
            />
          </div>
        )}
      </div>

      {secondaryCharts.length > 0 && (
        <div
          className={cn(
            'grid grid-cols-1 gap-4',
            secondaryCharts.length > 1 && 'lg:grid-cols-2'
          )}
        >
          {secondaryCharts.map((chart) =>
            chart.type === 'scatter' ? (
              <ScatterPlotCard key={chart.id} chart={chart} />
            ) : (
              <DistributionCard key={chart.id} chart={chart} />
            )
          )}
        </div>
      )}
    </section>
  );
};
