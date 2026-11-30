import { local } from './local.mjs'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function fetchJsonWithRetry(url, init, providerLabel) {
  for (let attempt = 0; attempt < 2; attempt++) {
    let response
    try {
      response = await fetch(url, { ...init, signal: AbortSignal.timeout(15000) })
    } catch {
      throw Error(`${providerLabel} no respondió dentro del plazo o la conexión falló.`)
    }
    if (attempt === 0 && (response.status === 429 || response.status >= 500)) {
      await sleep(1000)
      continue
    }
    if (!response.ok) throw Error(`${providerLabel} devolvió HTTP ${response.status}`)
    return { response, attempt }
  }
}

const cleanKey = (val) => (val || '').trim().replace(/^["']|["']$/g, '')

export async function groq(role, instruction, data) {
  const key = cleanKey(process.env.DATALENS_API_KEY)
  if (!key) throw Error('Falta DATALENS_API_KEY en el servidor.')
  const model =
    process.env['DATALENS_' + role + '_MODEL'] ||
    process.env.DATALENS_DEFAULT_MODEL ||
    'openai/gpt-oss-20b'

  const { response, attempt } = await fetchJsonWithRetry(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        temperature: 0,
        max_completion_tokens: 1024,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: instruction },
          { role: 'user', content: JSON.stringify(data) },
        ],
      }),
    },
    'Groq'
  )

  try {
    const body = await response.json()
    return {
      value: JSON.parse(body.choices[0].message.content),
      provider: 'groq',
      model,
      tokens: body.usage?.total_tokens,
      retries: attempt,
    }
  } catch {
    throw Error('Groq devolvió un JSON inválido.')
  }
}

export async function gemini(role, instruction, data) {
  const key = cleanKey(process.env.GEMINI_API_KEY)
  if (!key) throw Error('Falta GEMINI_API_KEY en el servidor.')
  const model =
    process.env['DATALENS_' + role + '_MODEL'] ||
    process.env.GEMINI_MODEL ||
    'gemini-2.0-flash'

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`
  const { response, attempt } = await fetchJsonWithRetry(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instruction }] },
        contents: [{ role: 'user', parts: [{ text: JSON.stringify(data) }] }],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: 1024,
          responseMimeType: 'application/json',
        },
      }),
    },
    'Gemini'
  )

  try {
    const body = await response.json()
    const text = body.candidates?.[0]?.content?.parts?.[0]?.text
    return {
      value: JSON.parse(text),
      provider: 'gemini',
      model,
      tokens: body.usageMetadata?.totalTokenCount,
      retries: attempt,
    }
  } catch {
    throw Error('Gemini devolvió un JSON inválido.')
  }
}

export async function deepseek(role, instruction, data) {
  const key = cleanKey(process.env.DEEPSEEK_API_KEY)
  if (!key) throw Error('Falta DEEPSEEK_API_KEY en el servidor.')
  const model =
    process.env['DATALENS_' + role + '_MODEL'] ||
    process.env.DEEPSEEK_MODEL ||
    'deepseek-chat'

  const { response, attempt } = await fetchJsonWithRetry(
    'https://api.deepseek.com/chat/completions',
    {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        temperature: 0,
        max_tokens: 1024,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: instruction },
          { role: 'user', content: JSON.stringify(data) },
        ],
      }),
    },
    'DeepSeek'
  )

  try {
    const body = await response.json()
    return {
      value: JSON.parse(body.choices[0].message.content),
      provider: 'deepseek',
      model,
      tokens: body.usage?.total_tokens,
      retries: attempt,
    }
  } catch {
    throw Error('DeepSeek devolvió un JSON inválido.')
  }
}

const providers = new Map([
  ['groq', groq],
  ['gemini', gemini],
  ['deepseek', deepseek],
  ['local', local],
])

export function listProviders() {
  return [...providers.keys()]
}

export function getActiveProviderInfo() {
  const active = process.env.DATALENS_AI_PROVIDER || 'groq'
  const defaultModel =
    active === 'gemini'
      ? process.env.GEMINI_MODEL || 'gemini-2.0-flash'
      : active === 'deepseek'
        ? process.env.DEEPSEEK_MODEL || 'deepseek-chat'
        : active === 'local'
          ? 'gramática local'
          : process.env.DATALENS_DEFAULT_MODEL || 'openai/gpt-oss-20b'
  return {
    provider: active,
    defaultModel,
    availableProviders: listProviders(),
    configured: {
      groq: Boolean(process.env.DATALENS_API_KEY),
      gemini: Boolean(process.env.GEMINI_API_KEY),
      deepseek: Boolean(process.env.DEEPSEEK_API_KEY),
      local: true,
    },
  }
}

export function route(...args) {
  const name = process.env.DATALENS_AI_PROVIDER || 'groq'
  const provider = providers.get(name)
  if (!provider) throw Error('Proveedor sin configurar.')
  return provider(...args)
}
