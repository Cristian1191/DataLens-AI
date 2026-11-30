import { spawn } from 'node:child_process'
import { resolve } from 'node:path'

const isWin = process.platform === 'win32'
const viteBin = resolve('node_modules', '.bin', isWin ? 'vite.cmd' : 'vite')
const envFile = resolve('.env')

// Strip inherited AI env vars so DataLens AI/.env is always the sole source of truth
const cleanEnv = { ...process.env }
for (const key of Object.keys(cleanEnv)) {
  if (/^(DATALENS_|GEMINI_|DEEPSEEK_|OPENROUTER_|HF_TOKEN)/.test(key)) {
    delete cleanEnv[key]
  }
}

console.log('[DataLens AI] Starting local backend (http://127.0.0.1:8787) and frontend (http://localhost:5173)...')

const server = spawn(process.execPath, [`--env-file-if-exists=${envFile}`, 'server/main.mjs'], {
  stdio: 'inherit',
  env: cleanEnv,
})

const client = spawn(isWin ? 'cmd.exe' : viteBin, isWin ? ['/c', viteBin] : [], {
  stdio: 'inherit',
  env: { ...process.env },
})

let stopping = false
function shutdown(code = 0) {
  if (stopping) return
  stopping = true
  for (const proc of [client, server]) {
    if (proc && !proc.killed) {
      try { proc.kill() } catch { /* ignore */ }
    }
  }
  process.exit(code)
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))
server.on('exit', (code) => { if (!stopping) shutdown(code ?? 1) })
client.on('exit', (code) => { if (!stopping) shutdown(code ?? 0) })
