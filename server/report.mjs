/**
 * DataLens AI — Dynamic Generative Business Intelligence Report Builder
 *
 * Adapts KPI cards, charts (bar, line, scatter, distribution), tables,
 * insights, and limitations strictly from verified deterministic tool outputs.
 * Never invents numbers or executes arbitrary HTML/JS from an LLM.
 */

const formatPEN = (cents) =>
  new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(cents / 100)

const formatNum = (val) =>
  new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val)

const METRIC_LABELS = {
  revenue: 'Ingresos',
  profit: 'Utilidad',
  cost: 'Costos',
  margin: 'Margen de rentabilidad',
}

const PERIOD_LABELS = {
  year: 'Año 2026',
  q1: 'Q1 2026 (Ene–Mar)',
  q2: 'Q2 2026 (Abr–Jun)',
  q3: 'Q3 2026 (Jul–Sep)',
  q4: 'Q4 2026 (Oct–Dic)',
  last_quarter: 'Oct–Dic 2026',
}

export function buildDynamicReport({
  plan,
  source,
  toolResults,
  executedTools,
  audit,
  focus,
  llmSummary,
  telemetry,
}) {
  const fb = toolResults.financial_breakdown
  const desc = toolResults.descriptive_stats
  const comp = toolResults.group_comparison
  const trend = toolResults.time_series_trend
  const corr = toolResults.correlation_analysis
  const anom = toolResults.anomaly_detection

  const metricLabel = METRIC_LABELS[plan.metric] || 'Utilidad'
  const periodLabel = PERIOD_LABELS[plan.period] || '2026'

  // 1. Dynamic KPI Cards
  const kpiCards = [
    {
      id: 'total',
      label: `${metricLabel} total`,
      value: plan.metric === 'margin' ? `${fb.marginPct}%` : formatPEN(fb.totalCents),
      detail: `${fb.count} operaciones · ${periodLabel}`,
      accent: true,
    },
    {
      id: 'margin',
      label: 'Margen neto global',
      value: `${fb.marginPct}%`,
      detail: `Utilidad ${formatPEN(fb.totalProfitCents)} / Ingresos ${formatPEN(fb.totalRevenueCents)}`,
    },
  ]

  if (comp?.leader) {
    kpiCards.push({
      id: 'leader',
      label: `Líder (${plan.group})`,
      value: comp.leader.label,
      detail: `${formatPEN(comp.leader.cents)} (${comp.leader.sharePct}% del total)`,
    })
  } else if (fb.groups[0]) {
    kpiCards.push({
      id: 'leader',
      label: `Segmento principal`,
      value: fb.groups[0].label,
      detail: `${formatPEN(fb.groups[0].cents)} (${fb.groups[0].sharePct}% del total)`,
    })
  }

  if (corr) {
    kpiCards.push({
      id: 'correlation',
      label: 'Correlación Pearson (r)',
      value: `${corr.pearsonR}`,
      detail: `R² = ${(corr.rSquared * 100).toFixed(1)}% (n = ${corr.n})`,
    })
  } else if (anom) {
    kpiCards.push({
      id: 'anomalies',
      label: 'Anomalías detectadas',
      value: `${anom.anomaliesCount}`,
      detail: `Evaluados ${anom.periodsEvaluated} periodos (IQR / Z-Score)`,
    })
  } else if (trend) {
    kpiCards.push({
      id: 'trend',
      label: 'Tendencia intermensual',
      value: `${trend.avgMomGrowthPct >= 0 ? '+' : ''}${trend.avgMomGrowthPct}%`,
      detail: `${trend.direction} · Pico: ${trend.peak?.label ?? 'N/A'}`,
    })
  } else if (desc) {
    kpiCards.push({
      id: 'median',
      label: 'Mediana por operación',
      value: `S/ ${formatNum(desc.median)}`,
      detail: `Media: S/ ${formatNum(desc.mean)} · DE: S/ ${formatNum(desc.stdDev)}`,
    })
  }

  // 2. Dynamic Charts (adapted to executed tools)
  const charts = []

  if (trend && trend.series.length > 0) {
    charts.push({
      id: 'trend-line',
      type: 'line',
      title: `Evolución mensual de ${metricLabel.toLowerCase()}`,
      subtitle: `${trend.direction} · Crecimiento medio mensual: ${trend.avgMomGrowthPct >= 0 ? '+' : ''}${trend.avgMomGrowthPct}%`,
      data: trend.series.map((s) => ({
        label: s.label,
        value: s.cents,
        momGrowthPct: s.momGrowthPct,
      })),
    })
  } else if (fb.monthly.length > 0) {
    charts.push({
      id: 'monthly-bar',
      type: 'bar',
      title: `Evolución mensual de ${metricLabel.toLowerCase()}`,
      subtitle: `${fb.monthly[0].label} a ${fb.monthly[fb.monthly.length - 1].label}`,
      data: fb.monthly.map((m) => ({ label: m.label, value: m.cents })),
    })
  }

  if (corr && corr.points.length > 0) {
    charts.push({
      id: 'correlation-scatter',
      type: 'scatter',
      title: `Dispersión: ${corr.xLabel} vs ${corr.yLabel}`,
      subtitle: corr.interpretation,
      xLabel: corr.xLabel,
      yLabel: corr.yLabel,
      points: corr.points,
    })
  }

  if (desc) {
    charts.push({
      id: 'distribution-summary',
      type: 'distribution',
      title: `Distribución estadística por operación (${metricLabel})`,
      subtitle: desc.distributionShape,
      stats: desc,
    })
  }

  // 3. Evidence-backed Insights
  const insights = []
  if (fb.groups.length > 0) {
    const top = fb.groups[0]
    insights.push(
      `${top.label} lidera en ${metricLabel.toLowerCase()} con ${formatPEN(top.cents)} (${top.sharePct}% del total, margen ${top.marginPct}%).`
    )
  }
  if (comp?.comparable) {
    insights.push(
      `La brecha entre ${comp.leader.label} y ${comp.laggard.label} es de ${formatPEN(comp.spreadCents)} (+${comp.spreadPct}%).`
    )
  }
  if (trend?.peak && trend?.trough) {
    insights.push(
      `Tendencia ${trend.direction.toLowerCase()} (variación media mensual ${trend.avgMomGrowthPct >= 0 ? '+' : ''}${trend.avgMomGrowthPct}%): pico en ${trend.peak.label} (${formatPEN(trend.peak.cents)}) y valle en ${trend.trough.label} (${formatPEN(trend.trough.cents)}).`
    )
  }
  if (corr) {
    insights.push(corr.interpretation)
  }
  if (anom) {
    insights.push(
      anom.anomaliesCount > 0
        ? `Se detectaron ${anom.anomaliesCount} periodo(s) atípico(s): ${anom.anomalies.map((a) => `${a.label} (z=${a.zScore})`).join(', ')}.`
        : `No se detectaron anomalías estadísticas en los ${anom.periodsEvaluated} periodos evaluados (rango normal IQR: S/ ${formatNum(anom.lowerBound)} – S/ ${formatNum(anom.upperBound)}).`
    )
  }
  if (desc) {
    insights.push(
      `Por operación: media S/ ${formatNum(desc.mean)}, mediana S/ ${formatNum(desc.median)}, IQR S/ ${formatNum(desc.iqr)} (${desc.distributionShape}).`
    )
  }

  // 4. Grounded Recommendation & Executive Summary
  const focusSegment = focus === 'leader' ? fb.groups[0] : fb.groups[fb.groups.length - 1]
  const recommendation =
    'Revisar el segmento ' +
    focusSegment.label +
    ' y contrastar su aporte con los demás segmentos antes de reasignar recursos.'

  const executiveSummary =
    typeof llmSummary === 'string' && llmSummary.trim().length >= 15 && llmSummary.trim().length <= 420
      ? llmSummary.trim()
      : `Análisis de ${metricLabel.toLowerCase()} por ${plan.group} (${periodLabel}) sobre ${fb.count} operaciones (${formatPEN(fb.totalCents)}, margen global ${fb.marginPct}%). ${insights[0] || ''}`

  // 5. Methodological Limitations
  const limitations = [...new Set(executedTools.map((t) => t.limitations))]
  if (source === 'demo') {
    limitations.unshift('Datos basados en el dataset sintético reproducible de ventas 2026 (fines de demostración).')
  }

  return {
    title: `${metricLabel} por ${plan.group} · ${periodLabel}`,
    objective: plan.objective || `${metricLabel} por ${plan.group} (${periodLabel})`,
    executiveSummary,
    kpiCards,
    charts,
    table: {
      groupLabel: plan.group,
      metricLabel,
      rows: fb.groups,
    },
    insights,
    recommendation,
    limitations,
    auditSummary: audit,
    telemetry,
  }
}
