// Thin client for the QuantumCyberSafe CBOM backend (FastAPI, /api/v1).
// In dev the Vite server proxies /api to the backend (see vite.config.js). For a separately hosted
// backend set VITE_API_BASE_URL (e.g. https://QuantumCyberSafe.example.com) and add the frontend origin to the
// backend's CORS_ORIGINS.

import { mockApi, mockReports } from './mockBackend'

const API_BASE = `${(import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')}/api/v1`
const USE_LIVE_BACKEND = Boolean(import.meta.env.VITE_API_BASE_URL) || import.meta.env.VITE_USE_BACKEND === 'true'

export class ApiError extends Error {
  constructor(status, message, body) {
    super(message)
    this.status = status
    this.body = body
  }
}

function errorMessage(body, status) {
  if (!body) return `Request failed (${status})`
  if (typeof body === 'string') return body
  const detail = body.detail ?? body.error ?? body.message
  if (typeof detail === 'string') return detail
  // 422: surface the per-field messages ("access_keys requires access_key_id ...") instead of the generic one
  if (detail && Array.isArray(detail.details) && detail.details.length) {
    return detail.details
      .map((d) => String(d.msg || d.message || '').replace(/^Value error, /, ''))
      .filter(Boolean)
      .join('; ')
  }
  if (detail && typeof detail.message === 'string') return detail.message
  if (Array.isArray(detail)) {
    return detail.map((d) => d.msg || JSON.stringify(d)).join('; ')
  }
  return `Request failed (${status})`
}

async function request(path, { method = 'GET', body, query, raw = false } = {}) {
  const url = new URL(`${API_BASE}${path}`, window.location.origin)
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v)
    }
  }
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let res
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Cannot reach the QuantumCyberSafe backend. Is it running on port 8000?')
  }

  if (!res.ok) {
    let data = null
    try {
      data = await res.json()
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(res.status, errorMessage(data, res.status), data)
  }
  if (raw) return res
  if (res.status === 204) return null
  return res.json()
}

function filenameFrom(res, fallback) {
  const cd = res.headers.get('Content-Disposition') || ''
  const m = /filename="?([^";]+)"?/i.exec(cd)
  return m ? m[1] : fallback
}

/** Download an authenticated endpoint as a file (the browser cannot add the bearer token to a plain link). */
export async function downloadFile(path, fallbackName, query) {
  const res = await request(path, { raw: true, query })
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
    blob = await (await request(path, { raw: true })).blob()
  } catch (err) {
    win?.close()
    throw err
  }
  const url = URL.createObjectURL(new Blob([blob], { type: 'text/html' }))
  if (win) win.location.href = url
  else window.location.href = url
}

const enc = encodeURIComponent

async function withFallback(liveFn, mockFn) {
  if (!USE_LIVE_BACKEND) return mockFn()
  try {
    return await liveFn()
  } catch (err) {
    if (err instanceof ApiError && (err.status === 0 || err.status >= 500 || err.status === 404)) {
      return mockFn()
    }
    throw err
  }
}

export const api = {
  // shell / dashboard
  systemStatus: () => withFallback(() => request('/system/status'), () => mockApi.systemStatus()),
  overview: (scanId) => withFallback(() => request('/dashboard/overview', { query: { scan_id: scanId } }), () => mockApi.overview(scanId)),

  // scans
  listScans: (query) => withFallback(() => request('/scans', { query }), () => mockApi.listScans(query)),
  getScan: (id) => withFallback(() => request(`/scans/${enc(id)}`), () => mockApi.getScan(id)),
  scanStatus: (id) => withFallback(() => request(`/scans/${enc(id)}/status`), () => mockApi.scanStatus(id)),
  createScan: (payload) => withFallback(() => request('/scans', { method: 'POST', body: payload }), () => mockApi.createScan(payload)),
  cancelScan: (id) => withFallback(() => request(`/scans/${enc(id)}/cancel`, { method: 'POST' }), () => mockApi.cancelScan(id)),

  // results
  assets: (scanId, query) => withFallback(() => request(`/scans/${enc(scanId)}/assets`, { query }), () => mockApi.assets(scanId, query)),
  findings: (scanId, query) => withFallback(() => request(`/scans/${enc(scanId)}/findings`, { query }), () => mockApi.findings(scanId, query)),
  pqReadiness: (scanId) => withFallback(() => request(`/scans/${enc(scanId)}/pq-readiness`), () => mockApi.pqReadiness(scanId)),

  // configurations (saved connectors; credentials are encrypted server-side and never returned)
  listConfigurations: (query) =>
    withFallback(() => request('/scans/configurations', { query: { page_size: 100, ...query } }), () => mockApi.listConfigurations(query)),
  getConfiguration: (id) => withFallback(() => request(`/scans/configurations/${enc(id)}`), () => mockApi.getConfiguration(id)),
  createConfiguration: (payload) =>
    withFallback(() => request('/scans/configurations', { method: 'POST', body: payload }), () => mockApi.createConfiguration(payload)),
  updateConfiguration: (id, payload) =>
    withFallback(() => request(`/scans/configurations/${enc(id)}`, { method: 'PUT', body: payload }), () => mockApi.updateConfiguration(id, payload)),
  deleteConfiguration: (id) =>
    withFallback(() => request(`/scans/configurations/${enc(id)}`, { method: 'DELETE' }), () => mockApi.deleteConfiguration(id)),
  /** body: { provider_config } (inline) or { configuration_id, provider_config_id } (stored) */
  validateCredentials: (body) =>
    withFallback(() => request('/scans/validate-credentials', { method: 'POST', body }), () => mockApi.validateCredentials(body)),

  // audit trail
  auditLogs: (query) => withFallback(() => request('/audit-logs', { query }), () => mockApi.auditLogs(query)),
}

export const reports = {
  cbom: (scanId) => withFallback(() => downloadFile(`/scans/${enc(scanId)}/cbom`, 'cbom.cdx.json', { download: true }), () => mockReports.cbom(scanId)),
  summary: (scanId) =>
    withFallback(() => downloadFile(`/scans/${enc(scanId)}/reports/summary`, 'summary.json', { download: true }), () => mockReports.summary(scanId)),
  findingsCsv: (scanId) =>
    withFallback(() => downloadFile(`/scans/${enc(scanId)}/reports/findings.csv`, 'cbom-findings.csv'), () => mockReports.findingsCsv(scanId)),
  findingsJson: (scanId) =>
    withFallback(
      () => downloadFile(`/scans/${enc(scanId)}/reports/findings.json`, 'cbom-findings.json', { download: true }),
      () => mockReports.findingsJson(scanId)
    ),
  html: (scanId) => withFallback(() => openHtml(`/scans/${enc(scanId)}/reports/html`), () => mockReports.html(scanId)),
}
