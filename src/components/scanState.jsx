import { Link } from 'react-router-dom'
import { AlertTriangle, Layers, Loader2, RefreshCw } from 'lucide-react'

/**
 * Loading / error / "no completed scan" states for pages built on the latest scan.
 * Returns null when data is ready so the caller renders its content.
 * `state` is the result of useApi(loadScanData).
 */
export function scanStateView({ data, error, loading, reload }) {
  if (loading && !data) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
      </div>
    )
  }
  if (error && !data) {
    return (
      <div className="QuantumCyberSafe-card mx-auto max-w-xl rounded-2xl p-8 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-rose-500" />
        <p className="mt-3 font-display text-base font-bold text-[#0B2249]">Could not load scan data</p>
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
  if (!data?.overview?.kpis) {
    return (
      <div className="QuantumCyberSafe-card mx-auto max-w-xl rounded-2xl p-8 text-center">
        <Layers className="mx-auto h-8 w-8 text-blue-600" />
        <p className="mt-3 font-display text-base font-bold text-[#0B2249]">No completed scan yet</p>
        <p className="mt-1 text-sm text-slate-600">Run one from Overview or Connectors.</p>
        <div className="mt-4 flex justify-center gap-2">
          <Link to="/" className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
            Go to Overview
          </Link>
          <Link
            to="/connectors"
            className="rounded-xl border border-blue-200 bg-white px-4 py-2 text-xs font-semibold text-[#0B2249] hover:bg-blue-50"
          >
            Connectors
          </Link>
        </div>
      </div>
    )
  }
  return null
}
