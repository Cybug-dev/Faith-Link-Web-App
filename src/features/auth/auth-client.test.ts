import { vi } from 'vitest'

const sdk = vi.hoisted(() => ({
  token: vi.fn<() => Promise<{ data: { token: string }; error: null }>>(),
  getSession: vi.fn<(options?: { fetchOptions: { onSuccess: (ctx: { response: Response }) => void } }) => Promise<{ data: { session: { token: string } } | null; error: unknown }>>(),
  adapter: vi.fn<(options: unknown) => object>(() => ({})),
  signOut: vi.fn<() => Promise<{ data: unknown; error: unknown }>>(),
}))

async function loadAuthClient() {
  vi.resetModules()
  vi.doMock('@neondatabase/auth', () => ({
    createAuthClient: () => sdk,
    isAuthError: () => false,
  }))
  vi.doMock('@neondatabase/auth/vanilla', () => ({ BetterAuthVanillaAdapter: sdk.adapter }))
  vi.stubEnv('VITE_NEON_AUTH_URL', 'https://development.example/auth')
  return (await vi.importActual<typeof import('./auth-client')>('./auth-client')).authClient
}

describe('Neon Auth API token', () => {
  beforeEach(() => vi.resetAllMocks())

  it('uses the SDK session JWT without requesting another token', async () => {
    sdk.getSession.mockResolvedValue({ data: { session: { token: 'header.payload.signature' } }, error: null })
    const authClient = await loadAuthClient()
    await expect(authClient.getApiToken()).resolves.toBe('header.payload.signature')
    expect(sdk.token).not.toHaveBeenCalled()
  })

  it('uses the signed response header when the session body is opaque', async () => {
    sdk.getSession.mockImplementation(async (options) => {
      options?.fetchOptions.onSuccess({ response: new Response(null, { headers: { 'set-auth-jwt': 'header.payload.signature' } }) })
      return { data: { session: { token: 'opaque-session' } }, error: null }
    })
    const authClient = await loadAuthClient()
    await expect(authClient.getApiToken()).resolves.toBe('header.payload.signature')
    expect(sdk.token).not.toHaveBeenCalled()
  })

  it('returns null only when no session exists', async () => {
    sdk.getSession.mockResolvedValue({ data: null, error: null })
    const authClient = await loadAuthClient()
    await expect(authClient.getApiToken()).resolves.toBeNull()
    expect(sdk.token).not.toHaveBeenCalled()
  })

  it('rejects auth failures instead of treating them as signed out', async () => {
    sdk.getSession.mockResolvedValue({ data: null, error: { code: 'failed' } })
    const authClient = await loadAuthClient()
    await expect(authClient.getApiToken()).rejects.toMatchObject({ code: 'UNKNOWN' })
    expect(sdk.token).not.toHaveBeenCalled()
  })

  it('rejects opaque fallback tokens', async () => {
    sdk.getSession.mockResolvedValue({ data: { session: { token: 'opaque-session' } }, error: null })
    sdk.token.mockResolvedValue({ data: { token: 'still-opaque' }, error: null })
    const authClient = await loadAuthClient()
    await expect(authClient.getApiToken()).rejects.toMatchObject({ code: 'UNKNOWN' })
  })

  it('uses the signed JWT endpoint instead of the opaque session token', async () => {
    sdk.token.mockResolvedValue({ data: { token: 'header.payload.signature' }, error: null })
    sdk.getSession.mockResolvedValue({ data: { session: { token: 'opaque-session' } }, error: null })

    const authClient = await loadAuthClient()
    await expect(authClient.getApiToken()).resolves.toBe('header.payload.signature')
    expect(sdk.token).toHaveBeenCalledOnce()
    expect(sdk.getSession).toHaveBeenCalledOnce()
    expect(sdk.adapter).toHaveBeenCalledWith({ fetchOptions: { credentials: 'include' } })
  })

  it('checks the server response before reporting sign-out success', async () => {
    const authClient = await loadAuthClient()
    sdk.signOut.mockResolvedValueOnce({ data: null, error: { code: 'failed' } })
    await expect(authClient.signOut()).rejects.toMatchObject({ code: 'UNKNOWN' })
    sdk.signOut.mockResolvedValueOnce({ data: { success: true }, error: null })
    await expect(authClient.signOut()).resolves.toBeUndefined()
  })
})
