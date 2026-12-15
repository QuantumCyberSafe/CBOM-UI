import { AlertTriangle, Inbox, Loader2, RefreshCw } from 'lucide-react'

/**
 * Loading / error / empty states for module pages and widgets backed by src/api services.
 * Same visual language as scanState.jsx. Returns null when data is ready so the caller renders content.
 *
 * @param {{ data, error, loading, reload }} state  result of useApi(...)
 * @param {{ title?: string, isEmpty?: (data) => boolean, emptyText?: string, compact?: boolean }} opts
 */
export function apiStateView({ data, error, loading, reload }, { title = 'data', isEmpty, emptyText, compact = false } = {}) {
  const pad = compact ? 'p-5' : 'p-8'
  if (loading && !data) {
    return (
      <div className={`flex items-center justify-center ${compact ? 'py-10' : 'py-24'}`} role="status" aria-live="polite">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        <span className="sr-only">Loading {title}</span>
      </div>
    )
  }
  if (error && !data) {
    return (
      <div className={`QuantumCyberSafe-card mx-auto max-w-xl rounded-2xl ${pad} text-center`} role="alert">
        <AlertTriangle className="mx-auto h-8 w-8 text-rose-500" />
        <p className="mt-3 font-display text-base font-bold text-[#0B2249]">Could not load {title}</p>
        <p className="mt-1 text-sm text-slate-600">{error.message}</p>
        <button
          type="button"
          onClick={() => reload()}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Retry
        </button>
      </div>
    )
  }
  if (isEmpty && isEmpty(data)) {
    return (
      <div className={`QuantumCyberSafe-card mx-auto max-w-xl rounded-2xl ${pad} text-center`}>
        <Inbox className="mx-auto h-8 w-8 text-blue-600" />
        <p className="mt-3 font-display text-base font-bold text-[#0B2249]">Nothing here yet</p>
        <p className="mt-1 text-sm text-slate-600">{emptyText || `The backend returned no ${title}.`}</p>
      </div>
    )
  }
  return null
}
