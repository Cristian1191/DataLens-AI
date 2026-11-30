import test from 'node:test'
import assert from 'node:assert/strict'
import { demo } from './analytics.mjs'
import { executeAuthorizedTools, getToolCatalog } from './tools.mjs'

test('catálogo de herramientas expone metadatos sin ejecución arbitraria', () => {
  const catalog = getToolCatalog()
  assert.equal(catalog.length, 6)
  assert.ok(catalog.every((t) => t.id && t.name && t.description && t.limitations))
})

test('herramientas estadísticas producen cálculos exactos sobre dataset 2026', () => {
  const q4 = demo().filter((r) => r.month >= '2026-10')
  const { results, executed, skipped } = executeAuthorizedTools(
    ['financial_breakdown', 'descriptive_stats', 'group_comparison', 'time_series_trend', 'correlation_analysis', 'anomaly_detection'],
    q4,
    { metric: 'profit', group: 'product', period: 'last_quarter' }
  )

  assert.equal(skipped.length, 0)
  assert.equal(executed.length, 6)

  // Benchmark financiero conocido (Q4 2026 = 180 ops, S/ 123,745.00 utilidad)
  assert.equal(results.financial_breakdown.count, 180)
  assert.equal(results.financial_breakdown.totalCents, 12374500)
  assert.equal(results.group_comparison.leader.label, 'Monitor')
  assert.equal(results.group_comparison.laggard.label, 'Teclado')

  // Descriptiva
  assert.equal(results.descriptive_stats.n, 180)
  assert.ok(results.descriptive_stats.mean > 0)
  assert.ok(results.descriptive_stats.iqr >= 0)

  // Serie temporal
  assert.equal(results.time_series_trend.months, 3)

  // Correlación Pearson dentro de [-1, 1]
  assert.ok(results.correlation_analysis.pearsonR >= -1 && results.correlation_analysis.pearsonR <= 1)
  assert.ok(results.correlation_analysis.points.length <= 60)

  // Anomalías
  assert.equal(results.anomaly_detection.periodsEvaluated, 3)
})

test('herramientas no autorizadas son ignoradas y muestra insuficiente se omite con aviso', () => {
  const tiny = [
    { month: '2026-01', product: 'A', region: 'Sur', revenue: 1000, cost: 600 },
    { month: '2026-02', product: 'B', region: 'Norte', revenue: 2000, cost: 1100 },
  ]
  const { results, executed, skipped } = executeAuthorizedTools(
    ['eval_arbitrary_code', 'correlation_analysis', 'descriptive_stats'],
    tiny,
    { metric: 'profit', group: 'product', period: 'year' }
  )
  assert.equal(results.eval_arbitrary_code, undefined)
  assert.deepEqual(executed.map((e) => e.id), ['financial_breakdown'])
  assert.equal(skipped.length, 2)
})
