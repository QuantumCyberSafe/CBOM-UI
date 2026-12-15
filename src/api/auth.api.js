// Authentication service. Backend: POST /auth/login (returns access_token, expires_in and the user) and
// GET /auth/me. Tokens are stateless JWTs: there is no refresh or logout endpoint, so refresh() re-validates
// the current token via /auth/me and logout() clears the local session only.
// There is no sign-in screen yet; these functions are ready for one. Live mode only: demo mode never
// fakes a signed-in user.
//
// Token handling: the access token is stored by src/api/session.js and attached as
// "Authorization: Bearer <token>" by src/api/client.js on every request. The refresh token is expected
// as an HttpOnly cookie set by the backend, hence `credentials: 'include'` on login/refresh/logout.

import { apiRequest } from './client'
import { ENDPOINTS } from './endpoints'
import { clearSession, getSessionUser, isAuthenticated, setSession, setSessionUser } from './session'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Client-side checks before calling POST /auth/login. Returns { field: message } or null. */
export function validateLogin({ email, password } = {}) {
  const errors = {}
  if (!EMAIL_RE.test(String(email || '').trim())) errors.email = 'Enter a valid email address.'
  if (!password) errors.password = 'Enter your password.'
  return Object.keys(errors).length ? errors : null
}

export const authApi = {
  /** POST /auth/login -> stores the access token; resolves to the signed-in user. */
  async login({ email, password }) {
    const res = await apiRequest(ENDPOINTS.auth.login, {
      method: 'POST',
      body: { email: String(email).trim(), password },
      auth: false,
      credentials: 'include',
    })
    setSession(res)
    return res.user || null
  },

  /** Re-validate the current access token (GET /auth/me); clears the session when it is no longer valid. */
  async refresh() {
    try {
      return await this.me()
    } catch (err) {
      clearSession('refresh_failed')
      throw err
    }
  },

  /** Clears the local session (stateless JWT: nothing to revoke server-side). */
  async logout() {
    clearSession('logout')
  },

  /** GET /auth/me */
  async me() {
    const user = await apiRequest(ENDPOINTS.auth.me)
    setSessionUser(user)
    return user
  },

  isAuthenticated,
  currentUser: getSessionUser,
}
