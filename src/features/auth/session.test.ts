import { afterEach, beforeEach, vi } from 'vitest'
import { authClient } from './auth-client'
import { completeSignOut, forgetSessionState, getSessionState, listenForSignOut, peekSessionState } from './session'

describe('Session check', () => {
  // setup.ts answers "signed out" before every test; start each of these from a clean slate.
  beforeEach(() => forgetSessionState())
  afterEach(() => vi.restoreAllMocks())

  it('asks once and shares the answer until it is forgotten', async () => {
    const spy = vi.spyOn(authClient, 'getSession').mockResolvedValue({ createdAt: new Date('2025-01-01') })
    expect(await getSessionState()).toEqual({ isSignedIn: true, isNewAccount: false })
    await getSessionState()
    expect(spy).toHaveBeenCalledTimes(1)

    forgetSessionState()
    await getSessionState()
    expect(spy).toHaveBeenCalledTimes(2)
  })

  it('counts an account made in the last half hour as new', async () => {
    vi.spyOn(authClient, 'getSession').mockResolvedValue({ createdAt: new Date() })
    expect(await getSessionState()).toEqual({ isSignedIn: true, isNewAccount: true })
  })

  it('treats a failed check as signed out without remembering it', async () => {
    const spy = vi
      .spyOn(authClient, 'getSession')
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ createdAt: null })
    expect(await getSessionState()).toEqual({ isSignedIn: false, isNewAccount: false })
    // The next page asks again instead of keeping the failure.
    expect(await getSessionState()).toEqual({ isSignedIn: true, isNewAccount: false })
    expect(spy).toHaveBeenCalledTimes(2)
  })

  it('clears a successful sign-out and notifies other open tabs', async () => {
    vi.spyOn(authClient, 'getSession').mockResolvedValue({ createdAt: new Date('2025-01-01') })
    await getSessionState()
    const onOtherTabSignOut = vi.fn<() => void>()
    const stopListening = listenForSignOut(onOtherTabSignOut)

    completeSignOut()
    expect(peekSessionState()).toBeUndefined()
    expect(localStorage.getItem('faithlink.auth.signedOut')).toBeTruthy()

    window.dispatchEvent(new StorageEvent('storage', { key: 'faithlink.auth.signedOut', newValue: 'other-tab' }))
    expect(onOtherTabSignOut).toHaveBeenCalledOnce()
    stopListening()
  })

  it('does not restore a signed-in answer from a request started before logout', async () => {
    let resolveSession!: (value: { createdAt: Date }) => void
    vi.spyOn(authClient, 'getSession').mockImplementation(() => new Promise((resolve) => { resolveSession = resolve }))
    const pending = getSessionState()

    completeSignOut()
    resolveSession({ createdAt: new Date('2025-01-01') })

    expect(await pending).toEqual({ isSignedIn: false, isNewAccount: false })
    expect(peekSessionState()).toBeUndefined()
  })
})
