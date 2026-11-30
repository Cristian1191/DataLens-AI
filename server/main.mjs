import { pathToFileURL } from 'node:url'
import http from 'node:http'
import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve, sep, extname } from 'node:path'
import { run } from './pipeline.mjs'
import { getActiveProviderInfo } from './provider.mjs'
import { getToolCatalog } from './tools.mjs'

const root = resolve('dist')
let busy = false
let starts = []

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
}

function parseTemporaryCsv(csvText) {
  const lines = csvText.replace(/^\uFEFF/, '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  if (lines.length < 2 || lines.length > 10001) {
    throw Error('El CSV temporal debe tener cabecera y entre 1 y 10,000 filas.')
  }
  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase())
  const required = ['month', 'product', 'region', 'revenue', 'cost']
  const indices = Object.fromEntries(required.map((k) => [k, headers.indexOf(k)]))
  if (required.some((k) => indices[k] === -1)) {
    throw Error('Cabecera CSV inválida. Columnas requeridas: month, product, region, revenue, cost.')
  }

  const rows = []
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim())
    const month = cols[indices.month]
    const product = cols[indices.product]
    const region = cols[indices.region]
    const revStr = cols[indices.revenue]
    const costStr = cols[indices.cost]

    if (!/^2026-(0[1-9]|1[0-2])$/.test(month)) {
      throw Error(`Fila ${i + 1}: mes inválido (${month}). Formato esperado: 2026-01 a 2026-12.`)
    }
    if (!product || product.length > 80 || !region || region.length > 80) {
      throw Error(`Fila ${i + 1}: producto o región inválidos.`)
    }
    if (!/^[0-9]{1,10}$/.test(revStr) || !/^[0-9]{1,10}$/.test(costStr)) {
      throw Error(`Fila ${i + 1}: revenue y cost deben ser enteros positivos en centavos.`)
    }
    rows.push({
      month,
      product,
      region,
      revenue: Number(revStr),
      cost: Number(costStr),
    })
  }
  return rows
}

export async function handle(req, res) {
  let url
  try {
    url = new URL(req.url, 'http://localhost')
  } catch {
    res.writeHead(400)
    return res.end()
  }

  if (url.pathname === '/api/health') return res.end('ok')

  if (req.method === 'GET' && url.pathname === '/api/config') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
    return res.end(
      JSON.stringify({
        ...getActiveProviderInfo(),
        source: process.env.DATALENS_SOURCE || 'demo',
        tools: getToolCatalog(),
      })
    )
  }

  if (req.method === 'POST' && url.pathname === '/api/analyze') {
    if (
      req.headers.origin &&
      !['http://' + req.headers.host, 'https://' + req.headers.host].includes(req.headers.origin)
    ) {
      res.writeHead(403)
      return res.end()
    }
    if (!req.headers['content-type']?.startsWith('application/json')) {
      res.writeHead(415)
      return res.end()
    }
    starts = starts.filter((t) => Date.now() - t < 60000)
    if (busy || starts.length >= 6) {
      res.writeHead(429)
      return res.end()
    }

    let query
    let customRows = null
    try {
      const chunks = []
      let size = 0
      const maxBytes = 524_288 // Allows optional temporary CSV up to ~500 KB
      for await (const chunk of req) {
        size += chunk.length
        if (size > maxBytes) throw Error('Payload demasiado grande.')
        chunks.push(chunk)
      }
      const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'))
      query = parsed.query
      if (typeof query !== 'string' || !query.trim() || query.length > 1200) throw Error('Consulta inválida.')
      if (parsed.csvText !== undefined && parsed.csvText !== null && parsed.csvText !== '') {
        if (typeof parsed.csvText !== 'string') throw Error('csvText inválido.')
        customRows = parseTemporaryCsv(parsed.csvText)
      }
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' })
      return res.end(JSON.stringify({ error: err.message || 'Solicitud inválida.' }))
    }

    if (busy || starts.length >= 6) {
      res.writeHead(429)
      return res.end()
    }

    busy = true
    starts.push(Date.now())
    const id = randomUUID()
    res.writeHead(200, {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Accel-Buffering': 'no',
    })
    const emit = (payload) => res.write(JSON.stringify({ ...payload, executionId: id }) + '\n')
    try {
      await run(query, emit, undefined, customRows ? { customRows } : {})
    } catch (error) {
      emit({ type: 'error', message: error.message })
    } finally {
      busy = false
      res.end()
    }
    return
  }

  if (req.method !== 'GET') {
    res.writeHead(405)
    return res.end()
  }

  try {
    const file = resolve(root, '.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname))
    if (!file.startsWith(root + sep)) throw Error()
    const bytes = await readFile(file)
    res.writeHead(200, {
      'Content-Type': mime[extname(file)] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
    })
    res.end(bytes)
  } catch {
    res.writeHead(404)
    res.end()
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 8787)
  const host = process.env.BIND_HOST || '127.0.0.1'
  http.createServer(handle).listen(port, host, () => {
    console.log(`[DataLens AI] Server listening on http://${host}:${port}`)
  })
}
