// Client-side session state for bearer-token authentication.
//
// Security notes:
// - The access token is kept in sessionStorage (cleared when the tab closes), never in localStorage
//   and never in source code or VITE_* variables.
// - Refresh tokens must NOT be stored here. The backend should issue them as an HttpOnly, Secure,
//   SameSite cookie; POST /auth/refresh then works with `credentials: 'include'`.
// - Tokens are dropped automatically when they expire and when the backend answers 401.

const STORAGE_KEY = 'QuantumCyberSafe.session.v1'
/** Treat tokens as expired slightly early to avoid using a token that expires in flight. */
const EXPIRY_SKEW_MS = 30 * 1000

export const SESSION_EXPIRED_EVENT = 'qcs:session-expired'
export const SESSION_CHANGED_EVENT = 'qcs:session-changed'

let memory = null

function read() {
  if (memory) return memory
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    memory = raw ? JSON.parse(raw) : null
  } catch {
    memory = null
  }
  return memory
}

function emit(name, detail) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(name, { detail }))
}

/**
 * Store the token returned by POST /auth/login or /auth/refresh.
 * @param {{ access_token: string, token_type?: string, expires_in?: number, user?: object }} tokenResponse
 */
export function setSession(tokenResponse) {
  if (!tokenResponse?.access_token) throw new Error('Login response did not include an access token.')
  memory = {
    accessToken: tokenResponse.access_token,
    tokenType: tokenResponse.token_type || 'bearer',
    expiresAt: tokenResponse.expires_in ? Date.now() + Number(tokenResponse.expires_in) * 1000 : null,
    user: tokenResponse.user || null,
  }
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(memory))
  } catch {
    /* storage unavailable: keep the in-memory session */
  }
  emit(SESSION_CHANGED_EVENT, { authenticated: true })
}

export function clearSession(reason) {
  const had = Boolean(read())
  memory = null
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore */
  }
  if (had) emit(SESSION_CHANGED_EVENT, { authenticated: false, reason })
}

function isExpired(session) {
  return Boolean(session?.expiresAt && Date.now() >= session.expiresAt - EXPIRY_SKEW_MS)
}

/** Current access token, or null when signed out / expired. */
export function getAccessToken() {
  const s = read()
  if (!s) return null
  if (isExpired(s)) {
    clearSession('expired')
    emit(SESSION_EXPIRED_EVENT, { reason: 'expired' })
    return null
  }
  return s.accessToken
}

export function getSessionUser() {
  const s = read()
  return s && !isExpired(s) ? s.user : null
}

export function isAuthenticated() {
  return Boolean(getAccessToken())
}

export function setSessionUser(user) {
  const s = read()
  if (!s) return
  memory = { ...s, user }
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(memory))
  } catch {
    /* ignore */
  }
}

/** Called by the API client when the backend rejects the token. */
export function handleUnauthorized() {
  const had = Boolean(read())
  clearSession('unauthorized')
  if (had) emit(SESSION_EXPIRED_EVENT, { reason: 'unauthorized' })
}
