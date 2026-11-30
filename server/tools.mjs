/**
 * DataLens AI — Authorized Statistical Tool Registry
 *
 * Deterministic, exact analytical tools selectable by the Query Interpreter
 * via validated JSON contracts. Zero arbitrary code execution.
 * All financial totals are computed in exact integer cents.
 */

import { summarize } from './analytics.mjs'

export function metricValueCents(row, metric) {
  if (metric === 'cost') return row.cost
  if (metric === 'profit' || metric === 'margin') return row.revenue - row.cost
  return row.revenue
}

export function summarizeMetric(rows, group, metric) {
  if (metric === 'revenue' || metric === 'profit') {
    return summarize(rows, { group, metric })
  }
  const map = new Map()
  for (const row of rows) {
    const key = row[group]
    const prev = map.get(key) || { revenue: 0, cost: 0, profit: 0, count: 0 }
    prev.revenue += row.revenue
    prev.cost += row.cost
    prev.profit += row.revenue - row.cost
    prev.count += 1
    map.set(key, prev)
  }
  return [...map]
    .map(([label, agg]) => ({
      label,
      cents: metric === 'cost' ? agg.cost : agg.profit,
      revenueCents: agg.revenue,
      costCents: agg.cost,
      marginPct: agg.revenue > 0 ? Number(((agg.profit / agg.revenue) * 100).toFixed(2)) : 0,
      count: agg.count,
    }))
    .sort((a, b) => (metric === 'margin' ? b.marginPct - a.marginPct : b.cents - a.cents))
}

function quantile(sorted, q) {
  if (!sorted.length) return 0
  const pos = (sorted.length - 1) * q
  const base = Math.floor(pos)
  const rest = pos - base
  return sorted[base + 1] !== undefined
    ? sorted[base] + rest * (sorted[base + 1] - sorted[base])
    : sorted[base]
}

function runFinancialBreakdown(rows, plan) {
  const groups = summarizeMetric(rows, plan.group, plan.metric)
  const monthly = summarizeMetric(rows, 'month', plan.metric).sort((a, b) =>
    a.label.localeCompare(b.label)
  )
  let totalRevenue = 0
  let totalCost = 0
  for (const r of rows) {
    totalRevenue += r.revenue
    totalCost += r.cost
  }
  const totalProfit = totalRevenue - totalCost
  const marginPct = totalRevenue > 0 ? Number(((totalProfit / totalRevenue) * 100).toFixed(2)) : 0
  const totalCents =
    plan.metric === 'cost' ? totalCost : plan.metric === 'revenue' ? totalRevenue : totalProfit

  // Enrich each group with count, revenue, cost, marginPct for rich tables
  const statsByGroup = new Map()
  for (const r of rows) {
    const key = r[plan.group]
    const s = statsByGroup.get(key) || { count: 0, revenue: 0, cost: 0 }
    s.count += 1
    s.revenue += r.revenue
    s.cost += r.cost
    statsByGroup.set(key, s)
  }
  const enrichedGroups = groups.map((g) => {
    const s = statsByGroup.get(g.label) || { count: 0, revenue: 0, cost: 0 }
    const prof = s.revenue - s.cost
    return {
      label: g.label,
      cents: g.cents,
      count: s.count,
      avgCents: s.count ? Math.round(g.cents / s.count) : 0,
      marginPct: s.revenue > 0 ? Number(((prof / s.revenue) * 100).toFixed(2)) : 0,
      sharePct: totalCents > 0 ? Number(((g.cents / totalCents) * 100).toFixed(2)) : 0,
    }
  })

  return {
    groups: enrichedGroups,
    monthly: monthly.map((m) => ({ label: m.label, cents: m.cents, marginPct: m.marginPct })),
    totalCents,
    totalRevenueCents: totalRevenue,
    totalCostCents: totalCost,
    totalProfitCents: totalProfit,
    marginPct,
    count: rows.length,
  }
}

function runDescriptiveStats(rows, plan) {
  const values = rows.map((r) => metricValueCents(r, plan.metric) / 100).sort((a, b) => a - b)
  const n = values.length
  if (n < 3) throw Error('Estadística descriptiva requiere al menos 3 observaciones.')
  const sum = values.reduce((a, b) => a + b, 0)
  const mean = sum / n
  const median = quantile(values, 0.5)
  const q1 = quantile(values, 0.25)
  const q3 = quantile(values, 0.75)
  const iqr = q3 - q1
  const variance = values.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (n - 1)
  const stdDev = Math.sqrt(variance)
  const skewness =
    stdDev > 0
      ? values.reduce((acc, v) => acc + ((v - mean) / stdDev) ** 3, 0) / n
      : 0

  return {
    n,
    unit: 'PEN',
    mean: Number(mean.toFixed(2)),
    median: Number(median.toFixed(2)),
    stdDev: Number(stdDev.toFixed(2)),
    variance: Number(variance.toFixed(2)),
    min: Number(values[0].toFixed(2)),
    max: Number(values[n - 1].toFixed(2)),
    q1: Number(q1.toFixed(2)),
    q3: Number(q3.toFixed(2)),
    iqr: Number(iqr.toFixed(2)),
    skewness: Number(skewness.toFixed(3)),
    distributionShape:
      Math.abs(skewness) < 0.5
        ? 'Distribución simétrica'
        : skewness > 0
          ? 'Sesgo positivo (cola derecha)'
          : 'Sesgo negativo (cola izquierda)',
  }
}

function runGroupComparison(rows, plan) {
  const breakdown = runFinancialBreakdown(rows, plan)
  const groups = breakdown.groups
  if (groups.length < 2) {
    return {
      groupCount: groups.length,
      comparable: false,
      leader: groups[0] || null,
      laggard: groups[0] || null,
      spreadCents: 0,
      spreadPct: 0,
    }
  }
  const leader = groups[0]
  const laggard = groups[groups.length - 1]
  const spreadCents = leader.cents - laggard.cents
  const spreadPct =
    laggard.cents !== 0 ? Number(((spreadCents / Math.abs(laggard.cents)) * 100).toFixed(2)) : 0
  return {
    groupCount: groups.length,
    comparable: true,
    leader,
    laggard,
    spreadCents,
    spreadPct,
    groups,
  }
}

function runTimeSeriesTrend(rows, plan) {
  const monthly = summarizeMetric(rows, 'month', plan.metric).sort((a, b) =>
    a.label.localeCompare(b.label)
  )
  const series = monthly.map((m, idx) => {
    const prev = idx > 0 ? monthly[idx - 1].cents : null
    const momGrowthPct =
      prev !== null && prev !== 0 ? Number((((m.cents - prev) / Math.abs(prev)) * 100).toFixed(2)) : null
    return { label: m.label, cents: m.cents, momGrowthPct }
  })
  const growths = series.map((s) => s.momGrowthPct).filter((v) => v !== null)
  const avgMomGrowthPct = growths.length
    ? Number((growths.reduce((a, b) => a + b, 0) / growths.length).toFixed(2))
    : 0
  const peak = [...series].sort((a, b) => b.cents - a.cents)[0] || null
  const trough = [...series].sort((a, b) => a.cents - b.cents)[0] || null
  const direction =
    avgMomGrowthPct > 1 ? 'Creciente' : avgMomGrowthPct < -1 ? 'Decreciente' : 'Estable'

  return {
    months: series.length,
    series,
    avgMomGrowthPct,
    peak,
    trough,
    direction,
  }
}

function runCorrelationAnalysis(rows, plan) {
  const n = rows.length
  if (n < 10) throw Error('El análisis de correlación requiere al menos 10 observaciones.')
  const xLabel = 'Ingresos (PEN)'
  const yLabel = plan.metric === 'cost' ? 'Costos (PEN)' : 'Utilidad (PEN)'
  const xs = rows.map((r) => r.revenue / 100)
  const ys = rows.map((r) => (plan.metric === 'cost' ? r.cost : r.revenue - r.cost) / 100)

  const meanX = xs.reduce((a, b) => a + b, 0) / n
  const meanY = ys.reduce((a, b) => a + b, 0) / n
  let num = 0
  let denX = 0
  let denY = 0
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX
    const dy = ys[i] - meanY
    num += dx * dy
    denX += dx * dx
    denY += dy * dy
  }
  const r = denX > 0 && denY > 0 ? num / Math.sqrt(denX * denY) : 0
  const rClamped = Math.max(-1, Math.min(1, r))
  const rSquared = rClamped * rClamped
  const absR = Math.abs(rClamped)
  const strength = absR >= 0.7 ? 'fuerte' : absR >= 0.4 ? 'moderada' : 'débil'
  const sign = rClamped >= 0 ? 'positiva' : 'negativa'

  // Deterministic evenly-spaced sample for scatter plot (max 60 points)
  const step = Math.max(1, Math.floor(n / 60))
  const points = []
  for (let i = 0; i < n && points.length < 60; i += step) {
    points.push({ x: Number(xs[i].toFixed(2)), y: Number(ys[i].toFixed(2)), label: rows[i].product })
  }

  return {
    n,
    xLabel,
    yLabel,
    pearsonR: Number(rClamped.toFixed(4)),
    rSquared: Number(rSquared.toFixed(4)),
    interpretation: `Correlación ${strength} ${sign} (r = ${rClamped.toFixed(3)}, R² = ${(rSquared * 100).toFixed(1)}%).`,
    points,
  }
}

function runAnomalyDetection(rows, plan) {
  const monthly = summarizeMetric(rows, 'month', plan.metric).sort((a, b) =>
    a.label.localeCompare(b.label)
  )
  const values = monthly.map((m) => m.cents / 100)
  const n = values.length
  const sorted = [...values].sort((a, b) => a - b)
  const q1 = quantile(sorted, 0.25)
  const q3 = quantile(sorted, 0.75)
  const iqr = q3 - q1
  const lowerBound = q1 - 1.5 * iqr
  const upperBound = q3 + 1.5 * iqr

  const mean = values.reduce((a, b) => a + b, 0) / Math.max(1, n)
  const std =
    n > 1 ? Math.sqrt(values.reduce((a, v) => a + (v - mean) ** 2, 0) / (n - 1)) : 0

  const anomalies = []
  for (let i = 0; i < n; i++) {
    const val = values[i]
    const z = std > 0 ? (val - mean) / std : 0
    const isOutlier = val < lowerBound || val > upperBound || Math.abs(z) >= 2.0
    if (isOutlier) {
      anomalies.push({
        label: monthly[i].label,
        cents: monthly[i].cents,
        zScore: Number(z.toFixed(2)),
        reason: val > upperBound || z >= 2 ? 'Pico inusual superior' : 'Caída inusual inferior',
      })
    }
  }

  return {
    periodsEvaluated: n,
    lowerBound: Number(lowerBound.toFixed(2)),
    upperBound: Number(upperBound.toFixed(2)),
    anomaliesCount: anomalies.length,
    anomalies,
  }
}

export const TOOL_REGISTRY = Object.freeze({
  financial_breakdown: {
    id: 'financial_breakdown',
    name: 'Desglose Financiero Exacto',
    description: 'Agrega ingresos, costos, utilidad y margen de rentabilidad en centavos enteros.',
    minRows: 1,
    limitations: 'Métricas monetarias expresadas en PEN; el margen se calcula sobre ingresos brutos del período.',
    run: runFinancialBreakdown,
  },
  descriptive_stats: {
    id: 'descriptive_stats',
    name: 'Estadística Descriptiva',
    description: 'Calcula media, mediana, desviación estándar, cuartiles, IQR y asimetría.',
    minRows: 3,
    limitations: 'Requiere al menos 3 operaciones válidas; sensible a valores extremos en la media.',
    run: runDescriptiveStats,
  },
  group_comparison: {
    id: 'group_comparison',
    name: 'Comparación entre Segmentos',
    description: 'Identifica líder, rezagado, brecha absoluta y relativa, promedio por operación y participación.',
    minRows: 2,
    limitations: 'Compara agregados observados sin inferir causalidad.',
    run: runGroupComparison,
  },
  time_series_trend: {
    id: 'time_series_trend',
    name: 'Tendencia Temporal Mensual',
    description: 'Calcula serie mensual, variación intermensual (MoM %), pico, valle y dirección.',
    minRows: 2,
    limitations: 'Requiere al menos 2 meses para evaluar variación intermensual.',
    run: runTimeSeriesTrend,
  },
  correlation_analysis: {
    id: 'correlation_analysis',
    name: 'Correlación de Pearson',
    description: 'Evalúa relación lineal (r y R²) entre ingresos y utilidad o costos.',
    minRows: 10,
    limitations: 'La correlación lineal no implica causalidad; requiere n >= 10.',
    run: runCorrelationAnalysis,
  },
  anomaly_detection: {
    id: 'anomaly_detection',
    name: 'Detección de Anomalías (IQR / Z-Score)',
    description: 'Detecta meses atípicos mediante rango intercuartílico (1.5×IQR) y puntaje Z (|z| >= 2).',
    minRows: 3,
    limitations: 'Con pocos periodos (p. ej., 3 meses de un trimestre), la potencia estadística de detección es limitada.',
    run: runAnomalyDetection,
  },
})

export const AUTHORIZED_TOOL_IDS = Object.freeze(Object.keys(TOOL_REGISTRY))

export function getToolCatalog() {
  return Object.values(TOOL_REGISTRY).map(({ id, name, description, minRows, limitations }) => ({
    id,
    name,
    description,
    minRows,
    limitations,
  }))
}

export function executeAuthorizedTools(toolIds, rows, plan) {
  const uniqueIds = [...new Set(['financial_breakdown', ...toolIds])].filter((id) =>
    Object.prototype.hasOwnProperty.call(TOOL_REGISTRY, id)
  )
  const results = {}
  const executed = []
  const skipped = []

  for (const id of uniqueIds) {
    const tool = TOOL_REGISTRY[id]
    if (rows.length < tool.minRows) {
      skipped.push({ id, reason: `Muestra insuficiente (n=${rows.length}, mínimo ${tool.minRows}).` })
      continue
    }
    results[id] = tool.run(rows, plan)
    executed.push({ id, name: tool.name, limitations: tool.limitations })
  }

  return { results, executed, skipped }
}
