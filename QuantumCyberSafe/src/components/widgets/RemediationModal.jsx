import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react'
import { REMEDIATION_DETAILS } from '../../data/copilotEngine'

export default function RemediationModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="remediation-modal-title"
    >
      <div
        className="QuantumCyberSafe-card-glow relative w-full max-w-2xl overflow-hidden rounded-2xl border border-blue-200 bg-white p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-blue-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50">
              <Sparkles className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h2
                id="remediation-modal-title"
                className="font-display text-lg font-bold text-[#0B2249]"
              >
                Quantum Vulnerability Remediation Plan
              </h2>
              <p className="text-xs text-slate-500">
                Impact analysis &amp; NIST PQC replacement guidance for
                vulnerable primitives
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-blue-200 bg-[#F8FAFF] p-1.5 text-slate-500 transition hover:border-blue-400 hover:text-[#0B2249]"
            aria-label="Close remediation modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Remediation Cards */}
        <div className="mt-5 max-h-[60vh] space-y-3.5 overflow-y-auto pr-1">
          {REMEDIATION_DETAILS.map((item) => (
            <div
              key={item.vulnerable}
              className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-rose-600">
                  <AlertTriangle className="h-4 w-4 text-rose-600" />
                  {item.vulnerable}
                </span>
                <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                  {item.exposure}
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {item.impact}
              </p>

              <div className="mt-3 flex flex-col justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 sm:flex-row sm:items-center">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  Recommended: {item.replacement}
                </span>
                <Link
                  to={item.actionPath}
                  onClick={onClose}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900"
                >
                  <span>Open Module</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-blue-100 pt-4">
          <Link
            to="/pqc-migration-center"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-sky-600"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Launch PQC Migration Wizard</span>
          </Link>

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
