import { useState } from 'react'
import { Activity, ChevronLeft, ChevronRight, Download, Loader2, RefreshCw, Search, X } from 'lucide-react'
import { api } from '../api/client'
import { formatDateTime } from '../api/format'
import { useApi } from '../api/useApi'
import { RevealSection } from '../components/animations'

const PAGE_SIZE = 50

// Backend action prefixes (see audit(...) calls in the QuantumCyberSafe backend)
const CATEGORIES = [
  ['', 'All'],
  ['scan.', 'Scans'],
  ['configuration.', 'Connectors'],
  ['credentials.', 'Credential checks'],
  ['auth.', 'Sign-ins'],
  ['user.', 'Users'],
  ['recommendations.', 'Recommendations'],
  ['license.', 'Licence'],
]

const ACTION_LABELS = {
  'auth.login': 'Signed in',
  'tenant.register': 'Organisation created',
  'tenant.provision': 'Organisation provisioned',
  'configuration.create': 'Connector configuration created',
  'configuration.update': 'Connector configuration updated',
  'configuration.delete': 'Connector configuration deleted',
  'credentials.validate': 'Credentials tested',
  'scan.create': 'Scan started',
  'scan.cancel': 'Scan cancellation requested',
  'scan.delete': 'Scan deleted',
  'scan.purged_retention': 'Scan purged (retention)',
  'recommendations.generate': 'Recommendations generated',
  'user.create': 'User added',
  'user.deactivate': 'User deactivated',
  'license.activate': 'Licence activated',
}

const STYLE_BY_PREFIX = [
  ['scan.delete', 'border-rose-200 bg-rose-50 text-rose-700'],
  ['configuration.delete', 'border-rose-200 bg-rose-50 text-rose-700'],
  ['user.deactivate', 'border-rose-200 bg-rose-50 text-rose-700'],
  ['scan.', 'border-blue-200 bg-blue-50 text-blue-700'],
  ['credentials.', 'border-amber-200 bg-amber-50 text-amber-700'],
  ['configuration.', 'border-sky-200 bg-sky-50 text-sky-700'],
  ['', 'border-slate-200 bg-slate-50 text-slate-600'],
]

const styleFor = (action) => STYLE_BY_PREFIX.find(([p]) => action.startsWith(p))[1]

function describeDetails(entry) {
  const d = entry.details || {}
  const parts = []
  if (Array.isArray(d.providers)) parts.push(`providers: ${d.providers.join(', ')}`)
  if (d.provider) parts.push(`provider: ${d.provider}`)
  if (d.status) parts.push(`result: ${d.status}`)
  if (d.role) parts.push(`role: ${d.role}`)
  if (d.plan) parts.push(`plan: ${d.plan}`)
  if (d.rows_deleted !== undefined) parts.push(`${d.rows_deleted} rows deleted`)
  for (const [k, v] of Object.entries(d)) {
    if (['providers', 'provider', 'status', 'role', 'plan', 'rows_deleted'].includes(k)) continue
    if (v !== null && typeof v !== 'object') parts.push(`${k}: ${v}`)
  }
  return parts.join(' · ')
}

function toCsv(items) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const rows = items.map((e) =>
    [e.at, e.action, ACTION_LABELS[e.action] || e.action, e.user_email || e.user_id || 'system', e.target_type, e.target_id, describeDetails(e)]
      .map(esc)
      .join(',')
  )
  return ['Timestamp (UTC),Action,Description,Actor,Target type,Target ID,Details', ...rows].join('\n')
}

export default function ActivityLogs() {
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')

  const { data, loading, error, reload } = useApi(
    () => api.auditLogs({ page, page_size: PAGE_SIZE, action: category }),
    [page, category]
  )

  const q = search.trim().toLowerCase()
  const items = (data?.items || []).filter(
    (e) =>
      !q ||
      [e.action, ACTION_LABELS[e.action], e.user_email, e.target_type, e.target_id, describeDetails(e)]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
  )

  function exportCsv() {
    const blob = new Blob([toCsv(items)], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'QuantumCyberSafe-activity-logs.csv'
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
            <span>Governance</span>
            <span className="h-1 w-1 rounded-full bg-blue-600" />
            <span>Audit Trail</span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
              <Activity className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2249] sm:text-3xl">Activity Logs</h1>
          </div>
          <p className="max-w-2xl text-sm text-slate-600">
            Audit trail recorded by the QuantumCyberSafe backend: sign-ins, connector changes, credential checks and scans.
            Secrets are never logged.
          </p>
        </div>

        <div className="flex gap-2 self-start lg:self-center">
          <button
            type="button"
            onClick={() => reload()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0B2249] hover:bg-blue-50"
          >
            <RefreshCw className="h-3.5 w-3.5 text-blue-600" /> Refresh
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={!items.length}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:from-blue-700 hover:to-sky-600 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" /> Export page (CSV)
          </button>
        </div>
      </div>

      <div className="QuantumCyberSafe-card flex flex-col gap-3 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter this page by action, user, target..."
                className="h-10 w-full rounded-xl border border-blue-200 bg-[#F8FAFF] pl-10 pr-9 text-xs focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              {search && (
                <button type="button" onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400" aria-label="Clear">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map(([value, label]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setCategory(value)
                    setPage(1)
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    category === value ? 'bg-blue-600 text-white' : 'border border-blue-200 bg-white text-slate-600 hover:text-blue-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <RevealSection as="div" className="QuantumCyberSafe-card rounded-2xl p-5">
            <h2 className="flex items-center gap-2 border-b border-blue-100 pb-3 font-display text-base font-bold text-[#0B2249]">
              Events ({data?.total ?? '—'})
              {loading && <Loader2 className="h-4 w-4 animate-spin text-blue-600" />}
            </h2>
            {error ? (
              <div className="my-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{error.message}</div>
            ) : items.length === 0 && !loading ? (
              <p className="py-10 text-center text-sm text-slate-500">No events.</p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-blue-100 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="pb-2.5">Time</th>
                      <th className="pb-2.5">Event</th>
                      <th className="pb-2.5">Actor</th>
                      <th className="pb-2.5">Target</th>
                      <th className="pb-2.5">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blue-50">
                    {items.map((e) => (
                      <tr key={e.id}>
                        <td className="whitespace-nowrap py-2.5 pr-3 text-slate-600">{formatDateTime(e.at)}</td>
                        <td className="py-2.5 pr-3">
                          <span className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${styleFor(e.action)}`}>
                            {ACTION_LABELS[e.action] || e.action}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 text-slate-700">{e.user_email || (e.user_id ? 'deactivated user' : 'system')}</td>
                        <td className="py-2.5 pr-3 font-mono text-[10.5px] text-slate-500">
                          {e.target_type ? `${e.target_type} ${e.target_id ? e.target_id.slice(0, 8) : ''}` : '—'}
                        </td>
                        <td className="py-2.5 text-[11px] text-slate-600">{describeDetails(e) || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {data?.pages > 1 && (
              <div className="mt-4 flex items-center justify-between text-xs text-slate-600">
                <span>
                  Page {data.page} of {data.pages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 font-semibold disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Prev
                  </button>
                  <button
                    type="button"
                    disabled={page >= data.pages}
                    onClick={() => setPage((p) => p + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 font-semibold disabled:opacity-40"
                  >
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </RevealSection>
    </div>
  )
}
