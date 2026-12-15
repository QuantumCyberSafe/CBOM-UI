// HTTP client for the QuantumCyberSafe FastAPI backend (/api/v1).
//
// - URLs come from src/api/config.js (VITE_API_BASE_URL) and paths from src/api/endpoints.js.
// - The bearer token comes from src/api/session.js (sessionStorage); a 401 clears the session.
// - Mode is decided once by VITE_APP_MODE (config.js):
//     live -> the real backend only. Failures surface as ApiError; they are NEVER replaced by sample data.
//     demo -> the in-browser sample backend (mockBackend.js / mockModules.js); no network requests.
//
// In dev the Vite server proxies /api to the backend (vite.config.js). For a separately hosted backend set
// VITE_API_BASE_URL and add the frontend origin to the backend's CORS_ORIGINS.

import { API_ROOT, BACKEND_LABEL, DOWNLOAD_TIMEOUT_MS, IS_DEMO_MODE, REQUEST_TIMEOUT_MS } from './config'
import { ENDPOINTS } from './endpoints'
import { mockApi, mockReports } from './mockBackend'
import { getAccessToken, handleUnauthorized } from './session'

export { API_ROOT, APP_MODE, IS_DEMO_MODE, IS_LIVE_MODE } from './config'

export class ApiError extends Error {
  constructor(status, message, body, { fieldErrors = null, code = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
    this.fieldErrors = fieldErrors
    this.code = code
  }
}

const STATUS_MESSAGES = {
  401: 'Your session has expired or you are not signed in. Please sign in again.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested resource was not found on the server.',
  413: 'The request is too large.',
  429: 'Too many requests. Please wait a moment and try again.',
}

function errorCode(status) {
  if (status === 401) return 'unauthorized'
  if (status === 403) return 'forbidden'
  if (status === 404) return 'not_found'
  if (status === 422 || status === 400) return 'validation'
  if (status >= 500) return 'server'
  return 'http'
}

/** FastAPI 422 body -> { field: message } */
function fieldErrorsFrom(body) {
  const details = Array.isArray(body?.detail)
    ? body.detail
    : Array.isArray(body?.detail?.details)
      ? body.detail.details
      : null
  if (!details) return null
  const errors = {}
  for (const d of details) {
    const loc = Array.isArray(d.loc) ? d.loc.filter((p) => p !== 'body' && p !== 'query' && p !== 'path') : []
    const key = loc.length ? loc.join('.') : d.field || '_'
    const msg = String(d.msg || d.message || '').replace(/^Value error, /, '')
    if (msg && !errors[key]) errors[key] = msg
  }
  return Object.keys(errors).length ? errors : null
}

function errorMessage(body, status) {
  if (!body) return STATUS_MESSAGES[status] || `Request failed (${status})`
  if (typeof body === 'string') return status >= 500 ? `The server encountered an error (${status}).` : body
  const detail = body.detail ?? body.error ?? body.message
  if (status === 404 && detail === 'Not Found') {
    return 'This feature is not available on the connected backend yet (404 Not Found).'
  }
  if (typeof detail === 'string') return detail
  // 422: surface the per-field messages instead of the generic one
  if (detail && Array.isArray(detail.details) && detail.details.length) {
    return detail.details
      .map((d) => String(d.msg || d.message || '').replace(/^Value error, /, ''))
      .filter(Boolean)
      .join('; ')
  }
  if (detail && typeof detail.message === 'string') return detail.message
  if (Array.isArray(detail)) {
    return detail
      .map((d) => {
        const loc = Array.isArray(d.loc) ? d.loc.filter((p) => p !== 'body').join('.') : ''
        const msg = String(d.msg || '').replace(/^Value error, /, '')
        return loc && msg ? `${loc}: ${msg}` : msg || JSON.stringify(d)
      })
      .join('; ')
  }
  return STATUS_MESSAGES[status] || (status >= 500 ? `The server encountered an error (${status}).` : `Request failed (${status})`)
}

/**
 * Call the backend. `path` is relative to API_ROOT (see endpoints.js).
 * Options: method, body (JSON), query, raw (return the Response), auth (attach the bearer token, default true),
 * timeoutMs, credentials, signal.
 * Throws ApiError (status 0 = network error / timeout).
 */
export async function apiRequest(
  path,
  { method = 'GET', body, query, raw = false, auth = true, timeoutMs = REQUEST_TIMEOUT_MS, credentials, signal } = {}
) {
  const url = new URL(`${API_ROOT}${path}`, window.location.origin)
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v === undefined || v === null || v === '') continue
      if (Array.isArray(v)) v.forEach((item) => url.searchParams.append(k, item))
      else url.searchParams.set(k, v)
    }
  }

  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (auth) {
    const token = getAccessToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort('timeout'), timeoutMs)
  const onAbort = () => controller.abort(signal.reason)
  signal?.addEventListener('abort', onAbort, { once: true })

  let res
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
      ...(credentials ? { credentials } : {}),
    })
  } catch (err) {
    if (controller.signal.aborted && controller.signal.reason === 'timeout') {
      throw new ApiError(0, `The QuantumCyberSafe backend did not respond within ${Math.round(timeoutMs / 1000)}s.`, null, {
        code: 'timeout',
      })
    }
    if (signal?.aborted) throw err
    throw new ApiError(0, `Cannot reach the QuantumCyberSafe backend at ${BACKEND_LABEL}. Check that it is running and reachable.`, null, {
      code: 'network',
    })
  } finally {
    window.clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }

  if (!res.ok) {
    let data = null
    try {
      data = await res.json()
    } catch {
      /* non-JSON error body */
    }
    if (res.status === 401 && auth) handleUnauthorized()
    throw new ApiError(res.status, errorMessage(data, res.status), data, {
      fieldErrors: res.status === 422 || res.status === 400 ? fieldErrorsFrom(data) : null,
      code: errorCode(res.status),
    })
  }
  if (raw) return res
  if (res.status === 204) return null
  const text = await res.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    throw new ApiError(res.status, 'The server returned an unexpected (non-JSON) response.', text, { code: 'server' })
  }
}

/**
 * Demo mode -> the sample implementation; live mode -> the real backend.
 * Live errors propagate unchanged: they are never replaced by sample data.
 */
export function liveOrMock(liveFn, mockFn) {
  return IS_DEMO_MODE ? mockFn() : liveFn()
}

function filenameFrom(res, fallback) {
  const cd = res.headers.get('Content-Disposition') || ''
  const m = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(cd)
  return m ? decodeURIComponent(m[1]).replace(/[/\\]/g, '_') : fallback
}

/** Download an authenticated endpoint as a file (the browser cannot add the bearer token to a plain link). */
export async function downloadFile(path, fallbackName, query) {
  const res = await apiRequest(path, { raw: true, query, timeoutMs: DOWNLOAD_TIMEOUT_MS })
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filenameFrom(res, fallbackName)
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
  return a.download
}

/** Open an authenticated HTML report in a new tab. */
export async function openHtml(path) {
  const win = window.open('', '_blank') // open synchronously so popup blockers allow it
  let blob
  try {
    blob = await (await apiRequest(path, { raw: true, timeoutMs: DOWNLOAD_TIMEOUT_MS })).blob()
  } catch (err) {
    win?.close()
    throw err
  }
  const url = URL.createObjectURL(new Blob([blob], { type: 'text/html' }))
  if (win) win.location.href = url
  else window.location.href = url
}

const S = ENDPOINTS.scans
const C = ENDPOINTS.configurations

export const api = {
  // shell / dashboard
  systemStatus: () => liveOrMock(() => apiRequest(ENDPOINTS.system.status), () => mockApi.systemStatus()),
  overview: (scanId) =>
    liveOrMock(() => apiRequest(ENDPOINTS.dashboard.overview, { query: { scan_id: scanId } }), () => mockApi.overview(scanId)),

  // scans
  listScans: (query) => liveOrMock(() => apiRequest(S.list, { query }), () => mockApi.listScans(query)),
  getScan: (id) => liveOrMock(() => apiRequest(S.detail(id)), () => mockApi.getScan(id)),
  scanStatus: (id) => liveOrMock(() => apiRequest(S.status(id)), () => mockApi.scanStatus(id)),
  createScan: (payload) => liveOrMock(() => apiRequest(S.create, { method: 'POST', body: payload }), () => mockApi.createScan(payload)),
  cancelScan: (id) => liveOrMock(() => apiRequest(S.cancel(id), { method: 'POST' }), () => mockApi.cancelScan(id)),

  // results
  assets: (scanId, query) => liveOrMock(() => apiRequest(S.assets(scanId), { query }), () => mockApi.assets(scanId, query)),
  findings: (scanId, query) => liveOrMock(() => apiRequest(S.findings(scanId), { query }), () => mockApi.findings(scanId, query)),
  pqReadiness: (scanId) => liveOrMock(() => apiRequest(S.pqReadiness(scanId)), () => mockApi.pqReadiness(scanId)),

  // configurations (saved connectors; credentials are encrypted server-side and never returned)
  listConfigurations: (query) =>
    liveOrMock(() => apiRequest(C.list, { query: { page_size: 100, ...query } }), () => mockApi.listConfigurations(query)),
  getConfiguration: (id) => liveOrMock(() => apiRequest(C.detail(id)), () => mockApi.getConfiguration(id)),
  createConfiguration: (payload) =>
    liveOrMock(() => apiRequest(C.create, { method: 'POST', body: payload }), () => mockApi.createConfiguration(payload)),
  updateConfiguration: (id, payload) =>
    liveOrMock(() => apiRequest(C.detail(id), { method: 'PUT', body: payload }), () => mockApi.updateConfiguration(id, payload)),
  deleteConfiguration: (id) => liveOrMock(() => apiRequest(C.detail(id), { method: 'DELETE' }), () => mockApi.deleteConfiguration(id)),
  /** body: { provider_config } (inline) or { configuration_id, provider_config_id } (stored) */
  validateCredentials: (body) =>
    liveOrMock(() => apiRequest(C.validateCredentials, { method: 'POST', body }), () => mockApi.validateCredentials(body)),

  // audit trail
  auditLogs: (query) => liveOrMock(() => apiRequest(ENDPOINTS.auditLogs.list, { query }), () => mockApi.auditLogs(query)),
}

export const reports = {
  cbom: (scanId) =>
    liveOrMock(() => downloadFile(S.cbom(scanId), 'cbom.cdx.json', { download: true }), () => mockReports.cbom(scanId)),
  summary: (scanId) =>
    liveOrMock(() => downloadFile(S.reportSummary(scanId), 'summary.json', { download: true }), () => mockReports.summary(scanId)),
  findingsCsv: (scanId) =>
    liveOrMock(() => downloadFile(S.reportFindingsCsv(scanId), 'cbom-findings.csv'), () => mockReports.findingsCsv(scanId)),
  findingsJson: (scanId) =>
    liveOrMock(
      () => downloadFile(S.reportFindingsJson(scanId), 'cbom-findings.json', { download: true }),
      () => mockReports.findingsJson(scanId)
    ),
  html: (scanId) => liveOrMock(() => openHtml(S.reportHtml(scanId)), () => mockReports.html(scanId)),
}
