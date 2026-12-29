import { authClient, type AuthSession } from './auth-client'

/** An account this young counts as new, so a first Google sign-in also gets onboarding. */
const NEW_ACCOUNT_WINDOW_MS = 30 * 60 * 1000
/** A session check that hangs longer than this counts as failed, so the page is never stuck blank. */
const SESSION_TIMEOUT_MS = 8000

export type SessionState = { isSignedIn: boolean; isNewAccount: boolean }

const SIGNED_OUT: SessionState = { isSignedIn: false, isNewAccount: false }
const SIGN_OUT_STORAGE_KEY = 'faithlink.auth.signedOut'

let cached: Promise<SessionState> | null = null
/** The last definite answer, readable without waiting (cleared with the cache). */
let known: SessionState | undefined
let generation = 0

function toState(session: AuthSession | null): SessionState {
  if (!session) return SIGNED_OUT
  const age = session.createdAt ? Date.now() - session.createdAt.getTime() : Infinity
  return { isSignedIn: true, isNewAccount: age < NEW_ACCOUNT_WINDOW_MS }
}

function withTimeout<T>(promise: Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Session check timed out')), SESSION_TIMEOUT_MS)
    promise.then(resolve, reject).finally(() => clearTimeout(timer))
  })
}

/**
 * Whether someone is signed in, asked once per page load and shared by every route guard,
 * so moving between pages never waits on the network again. A failed or hung check counts
 * as signed out for that moment but is not remembered, so the next page asks again.
 */
export function getSessionState(): Promise<SessionState> {
  if (cached) return cached
  const checkGeneration = generation
  const attempt = withTimeout(authClient.getSession()).then(
    (session) => {
      if (checkGeneration !== generation) return SIGNED_OUT
      const state = toState(session)
      if (cached === attempt) known = state
      return state
    },
    () => {
      if (cached === attempt) cached = null
      return SIGNED_OUT
    },
  )
  cached = attempt
  return attempt
}

/** The answer if it is already known, so a page can render at once instead of waiting. */
export function peekSessionState(): SessionState | undefined {
  return known
}

/** Call right after signing in or out, so the next guard asks again instead of using the old answer. */
export function forgetSessionState(): void {
  generation += 1
  cached = null
  known = undefined
}

/** Forget this tab's route answer and tell other FaithLink tabs to leave protected screens. */
export function completeSignOut(): void {
  forgetSessionState()
  try {
    localStorage.setItem(SIGN_OUT_STORAGE_KEY, globalThis.crypto?.randomUUID?.() ?? String(Date.now()))
  } catch {
    // Storage can be disabled; the server session and this tab are already signed out.
  }
}

/** React to a successful sign-out in another tab; the caller replaces its protected view. */
export function listenForSignOut(onSignOut: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== SIGN_OUT_STORAGE_KEY || !event.newValue) return
    forgetSessionState()
    onSignOut()
  }
  window.addEventListener('storage', onStorage)
  return () => window.removeEventListener('storage', onStorage)
}
