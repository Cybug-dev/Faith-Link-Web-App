import { vi } from 'vitest'

const sdk = vi.hoisted(() => ({
  token: vi.fn<() => Promise<{ data: { token: string }; error: null }>>(),
  getSession: vi.fn<() => Promise<{ data: { session: { token: string } }; error: null }>>(),
}))

describe('Neon Auth API token', () => {
  it('uses the signed JWT endpoint instead of the opaque session token', async () => {
    vi.resetModules()
    vi.doMock('@neondatabase/auth', () => ({
      createAuthClient: () => sdk,
      isAuthError: () => false,
    }))
    vi.doMock('@neondatabase/auth/vanilla', () => ({ BetterAuthVanillaAdapter: () => ({}) }))
    vi.stubEnv('VITE_NEON_AUTH_URL', 'https://development.example/auth')
    sdk.token.mockResolvedValue({ data: { token: 'header.payload.signature' }, error: null })
    sdk.getSession.mockResolvedValue({ data: { session: { token: 'opaque-session' } }, error: null })

    const { authClient } = await vi.importActual<typeof import('./auth-client')>('./auth-client')
    await expect(authClient.getApiToken()).resolves.toBe('header.payload.signature')
    expect(sdk.token).toHaveBeenCalledOnce()
    expect(sdk.getSession).not.toHaveBeenCalled()
  })
})
