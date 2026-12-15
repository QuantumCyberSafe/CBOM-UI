// Mapping of backend enums to the labels / badge variants used by the UI.

export const CLASSIFICATIONS = {
  quantum_vulnerable: { label: 'Quantum Vulnerable', variant: 'danger' },
  classical: { label: 'Classical (Shor-Resistant)', variant: 'success' },
  post_quantum: { label: 'Post-Quantum', variant: 'pqc' },
  unknown: { label: 'Unknown', variant: 'neutral' },
  not_assessed: { label: 'Not Assessed', variant: 'neutral' },
}

export function classification(value) {
  return CLASSIFICATIONS[value] || { label: value ? titleCase(value) : 'Unknown', variant: 'neutral' }
}

const RISK = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  informational: 'Low',
  none: 'None',
  unknown: 'Unknown',
}

export function riskLevel(value) {
  return RISK[value] || 'Unknown'
}

export function titleCase(value) {
  return String(value ?? '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

/** Backend timestamps are UTC; older rows may lack the trailing Z. */
export function parseUtc(value) {
  if (!value) return null
  const s = /[zZ]|[+-]\d\d:?\d\d$/.test(value) ? value : `${value}Z`
  const d = new Date(s)
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatDateTime(value) {
  const d = parseUtc(value)
  return d ? d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—'
}

export function formatRelative(value) {
  const d = parseUtc(value)
  if (!d) return '—'
  const sec = Math.round((Date.now() - d.getTime()) / 1000)
  if (sec < 60) return 'just now'
  const min = Math.round(sec / 60)
  if (min < 60) return `${min}m ago`
  const hr = Math.round(min / 60)
  if (hr < 48) return `${hr}h ago`
  return `${Math.round(hr / 24)}d ago`
}

export function formatNumber(value) {
  return typeof value === 'number' ? value.toLocaleString() : '—'
}

export function formatPct(value) {
  return typeof value === 'number' ? `${value}%` : '—'
}

export function formatDelta(value, suffix = '') {
  if (typeof value !== 'number' || value === 0) return null
  return `${value > 0 ? '+' : ''}${value}${suffix}`
}

/** One readable location string from the backend's location object. */
export function formatLocation(loc, provider) {
  if (!loc) return provider || '—'
  const parts = [
    provider,
    loc.account || loc.subscription || loc.project,
    loc.region,
    loc.service,
    loc.cluster && `cluster ${loc.cluster}`,
    loc.namespace,
    loc.host || loc.ip_address,
    loc.port && `:${loc.port}`,
    loc.repository,
    loc.file_path && `${loc.file_path}${loc.line_number ? `:${loc.line_number}` : ''}`,
    loc.database,
  ].filter(Boolean)
  return parts.join(' / ').replace(' / :', ':') || '—'
}

export const SCAN_STATUS_STYLES = {
  completed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  partial: 'border-amber-200 bg-amber-50 text-amber-700',
  running: 'border-blue-200 bg-blue-50 text-blue-700',
  queued: 'border-blue-200 bg-blue-50 text-blue-700',
  failed: 'border-rose-200 bg-rose-50 text-rose-700',
  cancelled: 'border-slate-200 bg-slate-50 text-slate-600',
}

/** Parse an ISO datetime (UTC) or a date-only "YYYY-MM-DD" (local calendar day). */
function parseDateish(value) {
  if (!value) return null
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value))
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return parseUtc(value)
}

/** "Dec 9, 2026" */
export function formatShortDate(value) {
  const d = parseDateish(value)
  return d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
}

/** "Dec 9, 2026 • 14:32" (the stamp style used across the dashboard) */
export function formatStamp(value) {
  const d = parseDateish(value)
  if (!d) return '—'
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })
  return `${formatShortDate(value)} • ${time}`
}
