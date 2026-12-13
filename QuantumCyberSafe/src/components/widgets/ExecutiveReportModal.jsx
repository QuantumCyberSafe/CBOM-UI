import { useEffect, useState } from 'react'
import {
  Award,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  X,
} from 'lucide-react'
import { useMigration } from '../../context/useMigration'
import {
  COMPLIANCE_STATUS_SUMMARY,
  HERO_POSTURE,
  NIST_COMPLIANCE_CONTROLS,
  OVERVIEW_KPI_CARDS,
} from '../../data/mockData'

function downloadCsvReport(progressPercent) {
  const rows = [
    ['Section', 'Metric / Control', 'Value / Coverage', 'Status'],
    [
      'Executive Posture',
      'Overall Quantum Readiness',
      `${HERO_POSTURE.readinessPercent}%`,
      HERO_POSTURE.readinessStatus,
    ],
    [
      'Executive Posture',
      'PQC Migration Progress',
      `${progressPercent}%`,
      'Active',
    ],
    [
      'Compliance',
      'Overall Compliance Score',
      `${COMPLIANCE_STATUS_SUMMARY.score}%`,
      COMPLIANCE_STATUS_SUMMARY.label,
    ],
    ...OVERVIEW_KPI_CARDS.map((kpi) => [
      'KPI',
      kpi.title,
      kpi.value,
      kpi.subtitle,
    ]),
    ...NIST_COMPLIANCE_CONTROLS.map((ctrl) => [
      ctrl.framework,
      ctrl.control,
      ctrl.coverage,
      ctrl.status,
    ]),
  ]

  const csv = rows
    .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n')

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'QuantumCyberSafe-executive-security-report.csv'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export default function ExecutiveReportModal({ isOpen, onClose }) {
  const { progressPercent } = useMigration()
  const [downloadStatus, setDownloadStatus] = useState('')

  useEffect(() => {
    if (!isOpen) return undefined
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  function handleDownloadCsv() {
    downloadCsvReport(progressPercent)
    setDownloadStatus('Downloaded QuantumCyberSafe-executive-security-report.csv')
    window.setTimeout(() => setDownloadStatus(''), 3500)
  }

  function handleDownloadPdf() {
    setDownloadStatus(
      'Generated QuantumCyberSafe-executive-security-report.pdf (Simulated Executive Brief)'
    )
    window.setTimeout(() => setDownloadStatus(''), 3500)
  }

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
                QuantumCyberSafe Posture &amp; NIST Compliance Attestation &bull;
                Dec 9, 2026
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
        <div className="mt-5 max-h-[58vh] space-y-4 overflow-y-auto pr-1">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
              <p className="text-[11px] font-medium text-slate-600">
                Compliance Score
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-emerald-600">
                {COMPLIANCE_STATUS_SUMMARY.score}%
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
                {HERO_POSTURE.readinessPercent}%
              </p>
              <p className="text-[11px] text-blue-700">
                {HERO_POSTURE.readinessStatus} ({HERO_POSTURE.readinessDelta})
              </p>
            </div>
            <div className="rounded-xl border border-blue-200 bg-[#F4F8FF] p-3.5">
              <p className="text-[11px] font-medium text-slate-600">
                Migration Complete
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-blue-600">
                {progressPercent}%
              </p>
              <p className="text-[11px] text-slate-500">1,248 Crypto Assets</p>
            </div>
          </div>

          <div className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Control &amp; Standard Breakdown
            </h3>
            <div className="mt-3 space-y-2.5">
              {NIST_COMPLIANCE_CONTROLS.map((ctrl) => (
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

        {/* Download Status Banner */}
        {downloadStatus && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{downloadStatus}</span>
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-blue-100 pt-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-sky-600"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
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
