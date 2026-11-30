// Modo determinista explícito para pruebas y demostración sin proveedor externo.
export async function local(role, _instruction, data) {
  if (role === 'REPORT') {
    return { value: { focus: 'leader' }, provider: 'local', model: 'regla local', tokens: 0, retries: 0 }
  }

  const raw = String(data || '')
  const q = raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()

  // Rechazar consultas demasiado vagas o sin intención analítica clara
  if (q.length < 10) return { value: { clarify: true }, provider: 'local', model: 'gramática local', tokens: 0, retries: 0 }

  // 1. Detectar intención especializada (correlación, anomalías, tendencia, descriptiva, margen)
  const isCorrelation = /\b(correlacion|relacion)\b/.test(q)
  const isAnomaly = /\b(anomalia|anomalias|atipico|atipicos|outlier|outliers)\b/.test(q)
  const isTrend = /\b(tendencia|evolucion|crecimiento)\b/.test(q)
  const isDescriptive = /\b(estadistica|descriptiva|distribucion|mediana|promedio|media)\b/.test(q)
  const isMargin = /\b(margen|rentabilidad)\b/.test(q)

  // 2. Detectar métrica
  let metric = null
  if (isMargin) metric = 'margin'
  else if (/\b(utilidad|ganancia|beneficio)\b/.test(q)) metric = 'profit'
  else if (/\b(ingresos|ventas|facturacion)\b/.test(q)) metric = 'revenue'
  else if (/\b(costos|costo|gastos)\b/.test(q)) metric = 'cost'
  else if (isCorrelation || isAnomaly || isTrend || isDescriptive) metric = 'profit'

  // 3. Detectar dimensión
  let group = null
  if (/\b(producto|productos)\b/.test(q)) group = 'product'
  else if (/\b(region|regiones)\b/.test(q)) group = 'region'
  else if (/\b(mes|meses|mensual)\b/.test(q)) group = 'month'
  else if (isTrend || isAnomaly) group = 'month'
  else if (isCorrelation || isDescriptive) group = 'product'

  // 4. Detectar periodo
  let period = null
  if (/\b(ultimo trimestre|q4|cuarto trimestre)\b/.test(q)) period = 'last_quarter'
  else if (/\b(primer trimestre|q1)\b/.test(q)) period = 'q1'
  else if (/\b(segundo trimestre|q2)\b/.test(q)) period = 'q2'
  else if (/\b(tercer trimestre|q3)\b/.test(q)) period = 'q3'
  else if (/\b(2026|anual|ano)\b/.test(q)) period = 'year'
  else if (isCorrelation || isAnomaly || isTrend || isDescriptive || isMargin) period = 'year'

  if (!metric || !group || !period) {
    return { value: { clarify: true }, provider: 'local', model: 'gramática local', tokens: 0, retries: 0 }
  }

  // 5. Seleccionar herramientas autorizadas según intención
  const tools = ['financial_breakdown']
  if (isCorrelation) tools.push('correlation_analysis', 'descriptive_stats')
  else if (isAnomaly) tools.push('anomaly_detection', 'time_series_trend', 'descriptive_stats')
  else if (isTrend) tools.push('time_series_trend', 'descriptive_stats')
  else if (isDescriptive) tools.push('descriptive_stats', 'group_comparison')
  else tools.push('group_comparison', 'time_series_trend')

  // 6. Filtros opcionales
  const filters = {}
  if (/\bmonitor\b/.test(q)) filters.product = 'Monitor'
  else if (/\bteclado\b/.test(q)) filters.product = 'Teclado'
  else if (/\bcamara\b/.test(q)) filters.product = 'Cámara'
  if (/\bnorte\b/.test(q)) filters.region = 'Norte'
  else if (/\bsur\b/.test(q)) filters.region = 'Sur'
  else if (/\bcentro\b/.test(q)) filters.region = 'Centro'

  return {
    value: {
      objective: raw.trim(),
      metric,
      group,
      period,
      filters,
      tools,
    },
    provider: 'local',
    model: 'gramática local',
    tokens: 0,
    retries: 0,
  }
}
