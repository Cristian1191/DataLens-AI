import test from 'node:test'
import assert from 'node:assert/strict'
import { demo, summarize } from './analytics.mjs'
import { run } from './pipeline.mjs'
import { local } from './local.mjs'

test('sumas y ranking en centavos', () => {
  assert.deepEqual(
    summarize(
      [
        { product: 'A', revenue: 100, cost: 60 },
        { product: 'B', revenue: 180, cost: 80 },
        { product: 'A', revenue: 50, cost: 45 },
      ],
      { metric: 'profit', group: 'product' }
    ),
    [
      { label: 'B', cents: 100 },
      { label: 'A', cents: 45 },
    ]
  )
  assert.deepEqual(demo(), demo())
})

test('trimestre con siete etapas completas y evidencia conciliada', async () => {
  const events = []
  await run('Compara la utilidad por producto en el último trimestre.', (e) => events.push(e), local)
  assert.equal(events.filter((e) => e.status === 'completed').length, 7)
  const result = events.at(-1)
  assert.equal(result.count, 180)
  assert.equal(result.total, demo().slice(-180).reduce((n, r) => n + r.revenue - r.cost, 0))
  assert.ok(result.report.kpiCards.length >= 3)
  assert.ok(result.report.auditSummary.passed)
})

test('correlación y anomalías seleccionan herramientas y gráficos dinámicos', async () => {
  const corrEvents = []
  await run('Analiza la correlación entre ingresos y utilidad en 2026', (e) => corrEvents.push(e), local)
  const corrRes = corrEvents.at(-1)
  assert.ok(corrRes.telemetry.toolsExecuted.includes('correlation_analysis'))
  assert.ok(corrRes.report.charts.some((c) => c.type === 'scatter'))

  const anomEvents = []
  await run('Detecta anomalías en la utilidad mensual de 2026', (e) => anomEvents.push(e), local)
  const anomRes = anomEvents.at(-1)
  assert.ok(anomRes.telemetry.toolsExecuted.includes('anomaly_detection'))
  assert.ok(anomRes.report.charts.some((c) => c.type === 'line'))
})

test('CSV temporal en memoria se ejecuta sin persistencia', async () => {
  const events = []
  const customRows = [
    { month: '2026-10', product: 'Alpha', region: 'Norte', revenue: 50000, cost: 20000 },
    { month: '2026-11', product: 'Beta', region: 'Sur', revenue: 30000, cost: 15000 },
  ]
  await run('Compara la utilidad por producto en el último trimestre', (e) => events.push(e), local, { customRows })
  const res = events.at(-1)
  assert.equal(res.source, 'csv-temporal')
  assert.equal(res.total, 45000)
  assert.equal(res.count, 2)
})

test('ambigüedad y fallo del proveedor detienen el flujo', async () => {
  await assert.rejects(run('analiza', () => {}, local), /Especifica/)
  await assert.rejects(
    run('consulta', () => {}, () => {
      throw Error('HTTP 429')
    }),
    /429/
  )
})
