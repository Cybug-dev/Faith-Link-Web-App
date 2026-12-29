import { vi } from 'vitest'

const sdk = vi.hoisted(() => ({
  token: vi.fn<() => Promise<{ data: { token: string }; error: null }>>(),
  getSession: vi.fn<() => Promise<{ data: { session: { token: string } }; error: null }>>(),
  signOut: vi.fn<() => Promise<{ data: unknown; error: unknown }>>(),
}))

async function loadAuthClient() {
  vi.resetModules()
  vi.doMock('@neondatabase/auth', () => ({
    createAuthClient: () => sdk,
    isAuthError: () => false,
  }))
  vi.doMock('@neondatabase/auth/vanilla', () => ({ BetterAuthVanillaAdapter: () => ({}) }))
  vi.stubEnv('VITE_NEON_AUTH_URL', 'https://development.example/auth')
  return (await vi.importActual<typeof import('./auth-client')>('./auth-client')).authClient
}

describe('Neon Auth API token', () => {
  it('uses the signed JWT endpoint instead of the opaque session token', async () => {
    sdk.token.mockResolvedValue({ data: { token: 'header.payload.signature' }, error: null })
    sdk.getSession.mockResolvedValue({ data: { session: { token: 'opaque-session' } }, error: null })

    const authClient = await loadAuthClient()
    await expect(authClient.getApiToken()).resolves.toBe('header.payload.signature')
    expect(sdk.token).toHaveBeenCalledOnce()
    expect(sdk.getSession).not.toHaveBeenCalled()
  })

  it('checks the server response before reporting sign-out success', async () => {
    const authClient = await loadAuthClient()
    sdk.signOut.mockResolvedValueOnce({ data: null, error: { code: 'failed' } })
    await expect(authClient.signOut()).rejects.toMatchObject({ code: 'UNKNOWN' })
    sdk.signOut.mockResolvedValueOnce({ data: { success: true }, error: null })
    await expect(authClient.signOut()).resolves.toBeUndefined()
  })
})
