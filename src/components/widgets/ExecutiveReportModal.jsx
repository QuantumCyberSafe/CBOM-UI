import { useEffect, useState } from 'react'
import {
  Award,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  X,
} from 'lucide-react'
import { complianceApi } from '../../api/compliance.api'
import { formatNumber } from '../../api/format'
import { useApi } from '../../api/useApi'
import { useMigration } from '../../context/useMigration'
import { apiStateView } from '../apiState'

export default function ExecutiveReportModal({ isOpen, onClose }) {
  const { progressPercent } = useMigration()
  const [downloadStatus, setDownloadStatus] = useState(null) // { kind: 'ok' | 'error', text }
  const [downloading, setDownloading] = useState('')
  const reportState = useApi(
    () => (isOpen ? complianceApi.getExecutiveReport() : Promise.resolve(null)),
    [isOpen]
  )
  const report = reportState.data
  const migrationPct = progressPercent ?? report?.migrationProgressPercent

  useEffect(() => {
    if (!isOpen) return undefined
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  async function handleDownload(format) {
    if (downloading) return
    setDownloading(format)
    try {
      const res = await complianceApi.downloadExecutiveReport(format, {
        report,
        migrationProgressPercent: progressPercent,
      })
      setDownloadStatus({
        kind: 'ok',
        text: res.simulated
          ? `Demo mode: PDF generation needs the backend (${res.filename} not created).`
          : `Downloaded ${res.filename}`,
      })
    } catch (err) {
      setDownloadStatus({ kind: 'error', text: `Download failed: ${err.message}` })
    } finally {
      setDownloading('')
      window.setTimeout(() => setDownloadStatus(null), 4500)
    }
  }

  const stateView = apiStateView(reportState, { title: 'the executive report', compact: true })

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="executive-report-title"
    >
      <div
        className="QuantumCyberSafe-card-glow relative w-full max-w-2xl overflow-hidden rounded-2xl border border-blue-200 bg-white p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-blue-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50">
              <Award className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <h2
                id="executive-report-title"
                className="font-display text-lg font-bold text-[#0B2249]"
              >
                Executive Security Report Preview
              </h2>
              <p className="text-xs text-slate-500">
                QuantumCyberSafe Posture &amp; NIST Compliance Attestation &bull;{' '}
                {report?.generatedAt ?? '—'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-blue-200 bg-[#F8FAFF] p-1.5 text-slate-500 transition hover:border-blue-400 hover:text-[#0B2249]"
            aria-label="Close report modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Report Body */}
        {stateView ? <div className="mt-5">{stateView}</div> : (
          <div className="mt-5 max-h-[58vh] space-y-4 overflow-y-auto pr-1">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                <p className="text-[11px] font-medium text-slate-600">
                  Compliance Score
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-emerald-600">
                  {report.complianceScore}%
                </p>
                <p className="text-[11px] text-slate-500">
                  NIST PQC &amp; CNSA 2.0
                </p>
              </div>
              <div className="rounded-xl border border-blue-200 bg-[#F4F8FF] p-3.5">
                <p className="text-[11px] font-medium text-slate-600">
                  Overall Readiness
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-[#0B2249]">
                  {report.readinessPercent ?? '—'}%
                </p>
                <p className="text-[11px] text-blue-700">
                  {report.readinessStatus}
                  {report.readinessDelta ? ` (${report.readinessDelta})` : ''}
                </p>
              </div>
              <div className="rounded-xl border border-blue-200 bg-[#F4F8FF] p-3.5">
                <p className="text-[11px] font-medium text-slate-600">
                  Migration Complete
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-blue-600">
                  {migrationPct ?? '—'}%
                </p>
                <p className="text-[11px] text-slate-500">
                  {report.totalAssets !== null ? `${formatNumber(report.totalAssets)} Crypto Assets` : 'Asset count unavailable'}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Control &amp; Standard Breakdown
              </h3>
              <div className="mt-3 space-y-2.5">
                {report.controls.map((ctrl) => (
                  <div
                    key={ctrl.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-blue-100 bg-white px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0B2249]">
                        {ctrl.framework}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {ctrl.control}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono font-bold text-emerald-600">
                      {ctrl.coverage}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        )}

        {/* Download Status Banner */}
        {downloadStatus && (
          <div
            role={downloadStatus.kind === 'ok' ? 'status' : 'alert'}
            className={`mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium ${
              downloadStatus.kind === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            <CheckCircle2 className={`h-4 w-4 shrink-0 ${downloadStatus.kind === 'ok' ? 'text-emerald-600' : 'text-rose-500'}`} />
            <span>{downloadStatus.text}</span>
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-blue-100 pt-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleDownload('pdf')}
              disabled={Boolean(downloading) || !report}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-sky-600"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownload('csv')}
              disabled={Boolean(downloading) || !report}
              className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 transition hover:border-blue-400 hover:bg-blue-100"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <Download className="h-3.5 w-3.5" />
              <span>Download CSV</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-blue-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-blue-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
