import { useCallback, useEffect, useState } from 'react'
import { authApi } from '../api/auth.api'
import { IS_DEMO_MODE } from '../api/config'
import { SESSION_CHANGED_EVENT, SESSION_EXPIRED_EVENT, clearSession } from '../api/session'
import { AuthContext } from './useAuth'

// Live mode: the session is the bearer token returned by POST /auth/login, held by src/api/session.js
// (sessionStorage). A failed or unreachable login throws; no token or user is ever invented.
//
// Demo mode (VITE_APP_MODE=demo, sample data only): there is no backend to authenticate against, so signing in
// creates a local demo user flagged `demo: true`. It carries no access token and is never sent to a backend.
const DEMO_SESSION_KEY = 'QuantumCyberSafe.demo-user.v1'

function signedInAtNow() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function readDemoUser() {
  try {
    const raw = window.sessionStorage.getItem(DEMO_SESSION_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    return parsed && typeof parsed.email === 'string' ? parsed : null
  } catch {
    return null
  }
}

function readInitialUser() {
  // Remove the session format used by the previous client (it could hold a locally generated "offline" token).
  try {
    window.localStorage.removeItem('qcs_portal_session')
  } catch {
    // Ignore storage restrictions.
  }
  if (IS_DEMO_MODE) return readDemoUser()
  return authApi.isAuthenticated() ? authApi.currentUser() || { email: '' } : null
}

function toUiUser(user, fallbackEmail) {
  return {
    ...(user || {}),
    email: user?.email || fallbackEmail,
    signedInAt: signedInAtNow(),
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readInitialUser)

  // Live mode: drop the user when the token expires or the backend answers 401.
  useEffect(() => {
    if (IS_DEMO_MODE) return undefined
    const sync = () => {
      if (!authApi.isAuthenticated()) setUser(null)
    }
    window.addEventListener(SESSION_EXPIRED_EVENT, sync)
    window.addEventListener(SESSION_CHANGED_EVENT, sync)
    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, sync)
      window.removeEventListener(SESSION_CHANGED_EVENT, sync)
    }
  }, [])

  const login = useCallback(async ({ email, password, method }) => {
    const cleanEmail = String(email || '').trim()

    if (IS_DEMO_MODE) {
      const demoUser = { email: cleanEmail, method: method || 'Demo session', demo: true, signedInAt: signedInAtNow() }
      try {
        window.sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(demoUser))
      } catch {
        // Storage unavailable: keep the in-memory session.
      }
      setUser(demoUser)
      return demoUser
    }

    // Throws ApiError on bad credentials, network failure or a missing endpoint.
    const backendUser = await authApi.login({ email: cleanEmail, password })
    const nextUser = toUiUser(backendUser, cleanEmail)
    setUser(nextUser)
    return nextUser
  }, [])

  const logout = useCallback(() => {
    if (IS_DEMO_MODE) {
      try {
        window.sessionStorage.removeItem(DEMO_SESSION_KEY)
      } catch {
        // Ignore storage restrictions.
      }
    } else {
      clearSession('logout')
    }
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isDemoSession: Boolean(user?.demo),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
