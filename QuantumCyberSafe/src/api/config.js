// Environment-based API configuration. Every API service resolves URLs through this module,
// so switching environments never requires editing individual service files.
//
//   VITE_API_BASE_URL  Backend origin WITHOUT the /api/v1 prefix.
//                      development: http://localhost:8000   production: http://43.227.181.13
//                      (switch to https:// once SSL is configured). Empty = same origin
//                      (the Vite dev/preview proxy forwards /api to the backend).
//   VITE_APP_MODE      'live' -> real backend only; errors are shown, never replaced by sample data.
//                      'demo' -> the in-browser sample backend (src/api/mockBackend.js, mockModules.js).
//                      If unset: 'live' when VITE_API_BASE_URL or VITE_USE_BACKEND=true is set, else 'demo'.
//   VITE_API_TIMEOUT_MS  Optional request timeout (default 30000).
//
// Never put secrets (API keys, cloud credentials, private keys) in VITE_* variables: they are
// embedded in the public JavaScript bundle.

export const API_PREFIX = '/api/v1'

function normaliseBaseUrl(raw) {
  let base = String(raw || '').trim().replace(/\/+$/, '')
  // Accept a base URL that already includes the prefix without producing /api/v1/api/v1.
  if (base.toLowerCase().endsWith(API_PREFIX)) base = base.slice(0, -API_PREFIX.length)
  return base
}

const env = import.meta.env

export const API_BASE_URL = normaliseBaseUrl(env.VITE_API_BASE_URL)

/** Full API root, e.g. "http://43.227.181.13/api/v1" or "/api/v1" (same origin). */
export const API_ROOT = `${API_BASE_URL}${API_PREFIX}`

function resolveMode() {
  const explicit = String(env.VITE_APP_MODE || '').trim().toLowerCase()
  if (explicit === 'live' || explicit === 'demo') return explicit
  if (explicit) console.warn(`[QuantumCyberSafe] Unknown VITE_APP_MODE "${explicit}"; expected "live" or "demo".`)
  return API_BASE_URL || env.VITE_USE_BACKEND === 'true' ? 'live' : 'demo'
}

export const APP_MODE = resolveMode()
export const IS_DEMO_MODE = APP_MODE === 'demo'
export const IS_LIVE_MODE = APP_MODE === 'live'

const timeout = Number(env.VITE_API_TIMEOUT_MS)
export const REQUEST_TIMEOUT_MS = Number.isFinite(timeout) && timeout > 0 ? timeout : 30000
export const DOWNLOAD_TIMEOUT_MS = Math.max(REQUEST_TIMEOUT_MS, 120000)

/** Human-readable backend location for error messages. */
export const BACKEND_LABEL = API_BASE_URL || (typeof window !== 'undefined' ? window.location.origin : 'the same origin')

if (typeof window !== 'undefined' && IS_LIVE_MODE && window.location.protocol === 'https:' && API_BASE_URL.startsWith('http://')) {
  console.warn(
    '[QuantumCyberSafe] The page is served over HTTPS but VITE_API_BASE_URL uses http://. Browsers block these ' +
      'mixed-content requests; configure SSL on the backend and use an https:// base URL.'
  )
}
