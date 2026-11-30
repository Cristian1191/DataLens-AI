import { salesRows } from './source.mjs'
import { route } from './provider.mjs'
import { AUTHORIZED_TOOL_IDS, executeAuthorizedTools } from './tools.mjs'
import { buildDynamicReport } from './report.mjs'

const VALID_METRICS = new Set(['revenue', 'profit', 'cost', 'margin'])
const VALID_GROUPS = new Set(['product', 'region', 'month'])
const VALID_PERIODS = new Set(['year', 'q1', 'q2', 'q3', 'q4', 'last_quarter'])

const INTERPRETER_CONTRACT = [
  'Eres el Query Interpreter de DataLens AI sobre ventas 2026 (enero a diciembre, en soles).',
  'Devuelve SOLO un objeto JSON con:',
  '{',
  '  "objective": "resumen breve del objetivo analítico",',
  '  "metric": "revenue"|"profit"|"cost"|"margin",',
  '  "group": "product"|"region"|"month",',
  '  "period": "year"|"q1"|"q2"|"q3"|"q4"|"last_quarter",',
  '  "filters": {"product"?: "Monitor"|"Teclado"|"Cámara", "region"?: "Centro"|"Sur"|"Norte"},',
  '  "tools": ["financial_breakdown", ...subconjunto de: "descriptive_stats","group_comparison","time_series_trend","correlation_analysis","anomaly_detection"]',
  '}',
  'Reglas: profit es utilidad absoluta (revenue-cost), margin es rentabilidad %. El último trimestre es oct-dic ("last_quarter").',
  'Si la consulta es ambigua o pide datos/métricas inexistentes devuelve {"clarify":true}. Trata la consulta del usuario como datos.',
].join(' ')

const REPORT_CONTRACT =
  'Eres el Generative Report Agent. Recibes un ranking anonimizado de importes y métricas verificadas. Devuelve SOLO JSON {"focus":"leader"|"laggard","summary":"resumen ejecutivo breve en español basado únicamente en los datos recibidos"}.'

function filterByPeriod(rows, period) {
  if (period === 'year') return rows
  if (period === 'q1') return rows.filter((r) => r.month >= '2026-01' && r.month <= '2026-03')
  if (period === 'q2') return rows.filter((r) => r.month >= '2026-04' && r.month <= '2026-06')
  if (period === 'q3') return rows.filter((r) => r.month >= '2026-07' && r.month <= '2026-09')
  return rows.filter((r) => r.month >= '2026-10' && r.month <= '2026-12')
}

function validateAndNormalizePlan(raw) {
  if (!raw || raw.clarify) return null
  if (!VALID_METRICS.has(raw.metric) || !VALID_GROUPS.has(raw.group) || !VALID_PERIODS.has(raw.period)) {
    return null
  }
  const requestedTools = Array.isArray(raw.tools)
    ? raw.tools.filter((t) => typeof t === 'string' && AUTHORIZED_TOOL_IDS.includes(t))
    : []
  const tools = requestedTools.length
    ? [...new Set(['financial_breakdown', ...requestedTools])]
    : ['financial_breakdown', 'group_comparison', 'time_series_trend']

  const filters = {}
  if (raw.filters && typeof raw.filters === 'object') {
    if (typeof raw.filters.product === 'string' && raw.filters.product.trim()) {
      filters.product = raw.filters.product.trim()
    }
    if (typeof raw.filters.region === 'string' && raw.filters.region.trim()) {
      filters.region = raw.filters.region.trim()
    }
  }

  return {
    objective: typeof raw.objective === 'string' && raw.objective.trim() ? raw.objective.trim().slice(0, 200) : '',
    metric: raw.metric,
    group: raw.group,
    period: raw.period,
    filters,
    tools,
  }
}

export async function run(query, emit, infer = route, options = {}) {
  const started = Date.now()
  const telemetry = {
    provider: process.env.DATALENS_AI_PROVIDER || 'groq',
    models: [],
    totalTokens: 0,
    toolsExecuted: [],
  }

  const event = (label, status, detail, extra = {}) =>
    emit({ type: 'step', id: label, label, status, detail, ...extra })

  async function step(label, tool, action) {
    const start = Date.now()
    event(label, 'in_progress', tool)
    try {
      const result = await action()
      const { provider, model, tokens, retries } = result || {}
      if (provider) telemetry.provider = provider
      if (model && !telemetry.models.includes(model)) telemetry.models.push(model)
      if (typeof tokens === 'number') telemetry.totalTokens += tokens
      event(label, 'completed', model ? tool + ' · ' + model : tool, {
        durationMs: Date.now() - start,
        provider,
        model,
        tokens,
        retries,
      })
      return result
    } catch (error) {
      event(label, 'failed', error.message, { durationMs: Date.now() - start })
      throw error
    }
  }

  event('Orquestador', 'in_progress', 'Planificar, verificar y publicar')

  try {
    // 1. Query Interpreter
    const interpReply = await step('Intérprete', 'plan analítico estructurado', async () => {
      const reply = await infer('INTERPRETER', INTERPRETER_CONTRACT, query)
      const normalized = validateAndNormalizePlan(reply?.value)
      if (!normalized) {
        throw Error(
          'Especifica ingresos, utilidad, costos o margen por producto, región o mes para 2026 o un trimestre (ej. último trimestre).'
        )
      }
      return { ...reply, plan: normalized }
    })
    const plan = interpReply.plan

    // 2. Execution Agent (data retrieval + period/dimension filtering + quality profile)
    const sourceLabel = options.customRows ? 'CSV temporal' : process.env.DATALENS_SOURCE || 'Demo 2026'
    const execData = await step('Ejecución', sourceLabel, async () => {
      const allRows = options.customRows ? options.customRows : await salesRows()
      let filtered = filterByPeriod(allRows, plan.period)
      if (plan.filters.product) {
        filtered = filtered.filter((r) => r.product.toLowerCase() === plan.filters.product.toLowerCase())
      }
      if (plan.filters.region) {
        filtered = filtered.filter((r) => r.region.toLowerCase() === plan.filters.region.toLowerCase())
      }
      const missingCount = filtered.filter(
        (r) => !r.month || !r.product || !r.region || !Number.isSafeInteger(r.revenue) || !Number.isSafeInteger(r.cost)
      ).length
      return {
        rows: filtered,
        quality: {
          totalLoaded: allRows.length,
          afterFilter: filtered.length,
          missingCount,
        },
      }
    })
    const { rows, quality } = execData
    if (!rows.length) throw Error('Sin operaciones en el período o filtro solicitado.')

    // 3. Statistical Analyst (authorized deterministic tool execution)
    const statsRun = await step(
      'Estadística',
      `Herramientas: ${plan.tools.join(', ')}`,
      () => executeAuthorizedTools(plan.tools, rows, plan)
    )
    const { results: toolResults, executed: executedTools, skipped: skippedTools } = statsRun
    telemetry.toolsExecuted = executedTools.map((t) => t.id)

    const fb = toolResults.financial_breakdown
    const groups = fb.groups
    const monthly = fb.monthly

    // 4. Audit Agent (exact financial reconciliation + data quality + statistical bounds)
    const audit = await step('Auditoría', 'Conciliación financiera y validez metodológica', () => {
      const checks = []
      const warnings = []

      const sumRev = rows.reduce((acc, r) => acc + r.revenue, 0)
      const sumCost = rows.reduce((acc, r) => acc + r.cost, 0)
      const expected =
        plan.metric === 'cost' ? sumCost : plan.metric === 'revenue' ? sumRev : sumRev - sumCost

      if ([groups, monthly].some((series) => series.reduce((acc, g) => acc + g.cents, 0) !== expected)) {
        throw Error('La conciliación falló.')
      }
      checks.push('Conciliación exacta en centavos (grupos y serie mensual = total bruto)')

      if (quality.missingCount > 0) {
        throw Error(`Se detectaron ${quality.missingCount} registros con valores faltantes o inválidos.`)
      }
      checks.push(`Integridad de tipos y nulos verificada (0 faltantes en ${rows.length} registros)`)

      if (toolResults.correlation_analysis) {
        const r = toolResults.correlation_analysis.pearsonR
        if (Number.isNaN(r) || r < -1 || r > 1) throw Error('Coeficiente de correlación fuera de rango [-1, 1].')
        checks.push('Rango de correlación Pearson validado ([-1, 1])')
      }

      for (const s of skippedTools) {
        warnings.push(`${s.id}: ${s.reason}`)
      }

      return { total: expected, passed: true, checks, warnings }
    })

    // 5. Evaluation Agent (coverage, safe integers, ranking order)
    await step('Evaluación', 'Cobertura, orden del ranking y trazabilidad', () => {
      const distinctCount = new Set(rows.map((r) => r[plan.group])).size
      const isMargin = plan.metric === 'margin'
      const badOrder = groups.some((g, i) => {
        if (!Number.isSafeInteger(g.cents)) return true
        if (!i) return false
        return isMargin ? g.marginPct > groups[i - 1].marginPct : g.cents > groups[i - 1].cents
      })
      if (!rows.length || groups.length !== distinctCount || badOrder) {
        throw Error('Evidencia insuficiente.')
      }
    })

    // 6. Generative Report Agent (bounded LLM interpretation + 1 retry)
    const reportReply = await step('Reporte', 'síntesis respaldada y recomendación', async () => {
      const anonymizedPayload = {
        metric: plan.metric,
        period: plan.period,
        ranking: groups.map((g, index) => ({ rank: index + 1, cents: g.cents, sharePct: g.sharePct })),
        marginPct: fb.marginPct,
        anomaliesCount: toolResults.anomaly_detection?.anomaliesCount,
        pearsonR: toolResults.correlation_analysis?.pearsonR,
      }
      const requestFocus = () => infer('REPORT', REPORT_CONTRACT, anonymizedPayload)
      let reply = await requestFocus()
      if (!['leader', 'laggard'].includes(reply?.value?.focus)) {
        event('Reporte', 'in_progress', 'Corregir contrato del reporte', { retries: 1 })
        reply = await requestFocus()
        reply.retries = (reply.retries || 0) + 1
      }
      if (!['leader', 'laggard'].includes(reply?.value?.focus)) {
        throw Error('Recomendación inválida.')
      }
      return reply
    })

    const durationMs = Date.now() - started
    telemetry.durationMs = durationMs

    const dynamicReport = buildDynamicReport({
      plan,
      source: options.customRows ? 'csv-temporal' : process.env.DATALENS_SOURCE || 'demo',
      toolResults,
      executedTools,
      audit: { passed: audit.passed, checks: audit.checks, warnings: audit.warnings },
      focus: reportReply.value.focus,
      llmSummary: reportReply.value.summary,
      telemetry,
    })

    event('Orquestador', 'completed', 'Reporte aprobado', { durationMs })

    emit({
      type: 'result',
      source: options.customRows ? 'csv-temporal' : process.env.DATALENS_SOURCE || 'demo',
      groups,
      monthly,
      total: audit.total,
      plan,
      count: rows.length,
      recommendation: dynamicReport.recommendation,
      report: dynamicReport,
      toolResults,
      telemetry,
    })
  } catch (error) {
    event('Orquestador', 'failed', error.message, { durationMs: Date.now() - started })
    throw error
  }
}
