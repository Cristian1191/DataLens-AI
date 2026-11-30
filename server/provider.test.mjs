import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { groq, gemini, deepseek, listProviders } from './provider.mjs'

const original = globalThis.fetch
afterEach(() => {
  globalThis.fetch = original
  delete process.env.DATALENS_API_KEY
  delete process.env.GEMINI_API_KEY
  delete process.env.DEEPSEEK_API_KEY
})

test('registro incluye groq, gemini, deepseek y local', () => {
  assert.deepEqual(listProviders(), ['groq', 'gemini', 'deepseek', 'local'])
})

test('autenticación rechazada sin propagar el cuerpo', async () => {
  process.env.DATALENS_API_KEY = 'test'
  globalThis.fetch = async () => new Response('detalle privado', { status: 401 })
  await assert.rejects(groq('REPORT', 'test', {}), { message: 'Groq devolvió HTTP 401' })
})

test('JSON inválido del proveedor', async () => {
  process.env.DATALENS_API_KEY = 'test'
  globalThis.fetch = async () => Response.json({ choices: [{ message: { content: '{invalid' } }] })
  await assert.rejects(groq('REPORT', 'test', {}), /inválido/)
})

test('429 transitorio y uso de tokens en Groq', async () => {
  process.env.DATALENS_API_KEY = 'test'
  let calls = 0
  globalThis.fetch = async () =>
    ++calls === 1
      ? new Response('', { status: 429 })
      : Response.json({ choices: [{ message: { content: '{"focus":"leader"}' } }], usage: { total_tokens: 17 } })
  const result = await groq('REPORT', 'test', {})
  assert.equal(result.provider, 'groq')
  assert.equal(result.retries, 1)
  assert.equal(result.tokens, 17)
})

test('adaptador Gemini procesa JSON y tokens', async () => {
  process.env.GEMINI_API_KEY = 'test'
  globalThis.fetch = async () =>
    Response.json({
      candidates: [{ content: { parts: [{ text: '{"focus":"laggard"}' }] } }],
      usageMetadata: { totalTokenCount: 25 },
    })
  const result = await gemini('REPORT', 'test', {})
  assert.equal(result.provider, 'gemini')
  assert.equal(result.value.focus, 'laggard')
  assert.equal(result.tokens, 25)
})

test('adaptador DeepSeek procesa JSON y tokens', async () => {
  process.env.DEEPSEEK_API_KEY = 'test'
  globalThis.fetch = async () =>
    Response.json({
      choices: [{ message: { content: '{"focus":"leader"}' } }],
      usage: { total_tokens: 31 },
    })
  const result = await deepseek('REPORT', 'test', {})
  assert.equal(result.provider, 'deepseek')
  assert.equal(result.value.focus, 'leader')
  assert.equal(result.tokens, 31)
})
