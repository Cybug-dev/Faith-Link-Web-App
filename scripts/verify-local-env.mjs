import { readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'

try {
  const local = parseEnv(readFileSync('.env.local', 'utf8'))
  const api = new URL(local.VITE_API_BASE_URL || 'http://invalid')
  if (api.origin !== 'http://localhost:8787' && api.origin !== 'http://127.0.0.1:8787') {
    throw new Error('Local frontend API must use the guarded backend on port 8787')
  }
  if (!local.VITE_NEON_AUTH_URL) {
    throw new Error('Development Neon Auth is not configured; production Auth must not be used locally')
  }
  const auth = new URL(local.VITE_NEON_AUTH_URL)
  if (auth.protocol !== 'https:' || !auth.hostname.startsWith('ep-sparkling-lab-b4kyicwm.') ||
      !auth.hostname.includes('.neonauth.')) {
    throw new Error('Local frontend Auth must use the verified development branch')
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Invalid local frontend configuration')
  process.exitCode = 1
}
