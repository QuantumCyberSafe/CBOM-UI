import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileJson,
  FileSpreadsheet,
  FileText,
  Loader2,
  RefreshCw,
} from 'lucide-react'
import { api, reports } from '../api/client'
import { formatDateTime, formatNumber, SCAN_STATUS_STYLES, titleCase } from '../api/format'
import { useApi } from '../api/useApi'
import { RevealSection, SpotlightCard, StaggerContainer, StaggerItem } from '../components/animations'

const FINISHED = new Set(['completed', 'partial', 'failed', 'cancelled'])
const HAS_REPORTS = new Set(['completed', 'partial'])

const REPORT_TYPES = [
  {
    id: 'html',
    title: 'Standalone HTML Report',
    format: 'HTML',
    summary: 'Executive and technical report with readiness, findings and remediation guidance.',
    action: reports.html,
    icon: Eye,
    verb: 'Open',
  },
  {
    id: 'cbom',
    title: 'CycloneDX 1.6 CBOM',
    format: 'JSON',
    summary: 'Machine-readable, schema-validated Cryptographic Bill of Materials (cbom.cdx.json).',
    action: reports.cbom,
    icon: FileJson,
    verb: 'Download',
  },
  {
    id: 'csv',
    title: 'Findings Register',
    format: 'CSV',
    summary: 'Every finding with severity, evidence and recommendation for audit spreadsheets.',
    action: reports.findingsCsv,
    icon: FileSpreadsheet,
    verb: 'Download',
  },
  {
    id: 'json',
    title: 'Detailed Findings',
    format: 'JSON',
    summary: 'Full findings with evidence, references and CWE mapping.',
    action: reports.findingsJson,
    icon: FileJson,
    verb: 'Download',
  },
  {
    id: 'summary',
    title: 'Scan Summary',
    format: 'JSON',
    summary: 'Totals, distributions and post-quantum readiness figures (summary.json).',
    action: reports.summary,
    icon: FileText,
    verb: 'Download',
  },
]

export default function AuditReports() {
  const [page, setPage] = useState(1)
  const [notice, setNotice] = useState(null)
  const [busy, setBusy] = useState('')
  const { data: scans, loading, error, reload } = useApi(() => api.listScans({ page, page_size: 10 }), [page])

  const anyRunning = scans?.items?.some((s) => !FINISHED.has(s.status))
  useEffect(() => {
    if (!anyRunning) return undefined
    const t = window.setInterval(() => reload({ silent: true }), 3000)
    return () => window.clearInterval(t)
  }, [anyRunning, reload])

  const latest = scans?.items?.find((s) => HAS_REPORTS.has(s.status))

  function flash(kind, text) {
    setNotice({ kind, text })
    window.setTimeout(() => setNotice(null), 4000)
  }

  async function run(report, scan) {
    const key = `${report.id}:${scan.id}`
    setBusy(key)
    try {
      const name = await report.action(scan.id)
      flash('ok', report.id === 'html' ? `Opened report for ${scan.name || scan.id}` : `Downloaded ${name}`)
    } catch (err) {
      flash('error', err.message)
    } finally {
      setBusy('')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
            <span>Governance</span>
            <span className="h-1 w-1 rounded-full bg-blue-600" />
            <span>Attestations &amp; Exports</span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
              <FileText className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2249] sm:text-3xl">
              Audit &amp; Reports
            </h1>
          </div>
          <p className="max-w-2xl text-sm text-slate-600">
            Download the reports generated for each scan: CycloneDX CBOM, findings registers and the standalone HTML
            report.
          </p>
        </div>

        <button
          type="button"
          onClick={() => reload()}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0B2249] transition hover:bg-blue-50 lg:self-center"
        >
          <RefreshCw className="h-4 w-4 text-blue-600" />
          <span>Refresh</span>
        </button>
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
            notice.kind === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          {notice.kind === 'ok' ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertTriangle className="h-4 w-4" />}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Latest scan report cards */}
      {latest && (
        <div>
          <h2 className="mb-3 font-display text-base font-bold text-[#0B2249]">
            Latest results: <span className="text-blue-700">{latest.name || latest.id}</span>{' '}
            <span className="text-xs font-normal text-slate-500">({formatDateTime(latest.finished_at)})</span>
          </h2>
          <StaggerContainer className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-5">
            {REPORT_TYPES.map((report) => {
              const Icon = report.icon
              const key = `${report.id}:${latest.id}`
              return (
                <StaggerItem key={report.id}>
                  <SpotlightCard className="QuantumCyberSafe-card flex h-full flex-col justify-between rounded-2xl p-5 transition hover:border-blue-300">
                    <div className="relative">
                      <div className="flex items-center justify-between gap-2">
                        <Icon className="h-4 w-4 text-blue-600" />
                        <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-blue-700">
                          {report.format}
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-sm font-bold text-[#0B2249]">{report.title}</h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">{report.summary}</p>
                    </div>
                    <button
                      type="button"
                      disabled={busy === key}
                      onClick={() => run(report, latest)}
                      className="relative mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                    >
                      {busy === key && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {report.verb}
                    </button>
                  </SpotlightCard>
                </StaggerItem>
              )
            })}
          </StaggerContainer>
        </div>
      )}

      {/* Scan history */}
      <RevealSection as="div" className="QuantumCyberSafe-card rounded-2xl p-5">
        <div className="flex items-center justify-between border-b border-blue-100 pb-3.5">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B2249]">
            Scan History ({formatNumber(scans?.total)})
            {loading && <Loader2 className="h-4 w-4 animate-spin text-blue-600" />}
          </h2>
        </div>

        {error ? (
          <div className="my-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{error.message}</div>
        ) : scans?.items?.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">No scans yet. Start one from the Overview page.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead>
                <tr className="border-b border-blue-100 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="pb-3">Scan</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Providers</th>
                  <th className="pb-3">Assets / Findings</th>
                  <th className="pb-3">Finished</th>
                  <th className="pb-3 text-right">Reports</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-50">
                {(scans?.items || []).map((scan) => (
                  <tr key={scan.id}>
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-[#0B2249]">{scan.name || 'Unnamed scan'}</div>
                      <div className="font-mono text-[10.5px] text-slate-400">{scan.id}</div>
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${
                          SCAN_STATUS_STYLES[scan.status] || SCAN_STATUS_STYLES.cancelled
                        }`}
                      >
                        {!FINISHED.has(scan.status) && <Loader2 className="h-3 w-3 animate-spin" />}
                        {titleCase(scan.status)}
                        {!FINISHED.has(scan.status) && ` ${Math.round(scan.progress_pct)}%`}
                      </span>
                      {scan.error_summary && <div className="mt-1 max-w-[220px] text-[10.5px] text-rose-600">{scan.error_summary}</div>}
                    </td>
                    <td className="py-3 pr-3 text-slate-700">{scan.providers.map(titleCase).join(', ') || '—'}</td>
                    <td className="py-3 pr-3 font-mono text-slate-700">
                      {scan.totals ? `${formatNumber(scan.totals.assets)} / ${formatNumber(scan.totals.findings)}` : '—'}
                    </td>
                    <td className="py-3 pr-3 text-slate-600">{formatDateTime(scan.finished_at)}</td>
                    <td className="py-3 text-right">
                      {HAS_REPORTS.has(scan.status) ? (
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          {REPORT_TYPES.map((report) => (
                            <button
                              key={report.id}
                              type="button"
                              title={report.title}
                              disabled={busy === `${report.id}:${scan.id}`}
                              onClick={() => run(report, scan)}
                              className="rounded-lg border border-blue-200 bg-blue-50 px-2 py-1 text-[10.5px] font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
                            >
                              {report.id === 'html' ? 'HTML' : report.id === 'cbom' ? 'CBOM' : report.id === 'csv' ? 'CSV' : report.id === 'json' ? 'Findings' : 'Summary'}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {scans?.pages > 1 && (
          <div className="mt-4 flex items-center justify-between text-xs text-slate-600">
            <span>
              Page {scans.page} of {scans.pages}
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
                disabled={page >= scans.pages}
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
