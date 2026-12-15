import { useState } from 'react'
import { ArrowRight, Award, CheckCircle2 } from 'lucide-react'
import { complianceApi, EXECUTIVE_REPORT_SUPPORTED } from '../../api/compliance.api'
import { useApi } from '../../api/useApi'
import { apiStateView } from '../apiState'
import ExecutiveReportModal from './ExecutiveReportModal'

export default function ComplianceStatusWidget() {
  const [reportOpen, setReportOpen] = useState(false)
  const summaryState = useApi(() => complianceApi.getSummary(), [])
  const summary = summaryState.data
  const stateView = apiStateView(summaryState, { title: 'compliance status', compact: true })

  const radius = 44
  const circumference = 2 * Math.PI * radius
  const strokeOffset =
    circumference - ((summary?.score ?? 0) / 100) * circumference

  return (
    <>
      <div className="QuantumCyberSafe-card flex h-full flex-col justify-between rounded-2xl p-5 transition hover:border-blue-300">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-blue-100 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-600">
              <Award className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#0B2249]">
                Compliance Status
              </h2>
              <p className="text-xs text-slate-500">
                Standards &amp; policy alignment
              </p>
            </div>
          </div>
        </div>

        {/* Circular Green Gauge + Status Checklist Beside It */}
        {stateView ? <div className="my-4">{stateView}</div> : (
          <div className="my-4 flex flex-col items-center gap-3.5 sm:flex-row sm:items-center sm:justify-between">
            {/* 95% Compliant Green Ring (Success Indicator) */}
            <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
              <svg
                className="h-28 w-28 -rotate-90 drop-shadow-[0_4px_12px_rgba(16,185,129,0.22)]"
                viewBox="0 0 112 112"
                aria-label={`${summary.score ?? '—'}% ${summary.label}`}
              >
                <defs>
                  <linearGradient
                    id="complianceGreenRing"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                </defs>
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  fill="none"
                  stroke="rgba(75, 67, 233, 0.24)"
                  strokeWidth="9"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  fill="none"
                  stroke="url(#complianceGreenRing)"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-xl font-bold leading-none text-emerald-600">
                  {summary.score === null ? '—' : `${summary.score}%`}
                </span>
                <span className="mt-1 text-[10px] font-semibold text-slate-600">
                  {summary.label}
                </span>
              </div>
            </div>

            {/* 3-Item Status List */}
            <ul className="w-full min-w-0 flex-1 space-y-2">
              {summary.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-2 rounded-xl border border-blue-100 bg-[#F8FAFF] px-2.5 py-2 text-[11px]"
                >
                  {item.status === 'passed' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-amber-400 bg-gradient-to-br from-amber-400 to-emerald-500"
                      aria-label="In progress yellow-green indicator"
                    />
                  )}
                  <span className="font-semibold leading-tight text-[#0B2249]">
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* View Report CTA (Blue Button with White Text) */}
        {EXECUTIVE_REPORT_SUPPORTED && <button
          type="button"
          onClick={() => setReportOpen(true)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4B43E9] via-[#5E56F5] to-[#4B43E9] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_8px_22px_-4px_rgba(75,67,233,0.5)] transition hover:brightness-110"
        >
          <span>View Report</span>
          <ArrowRight className="h-3.5 w-3.5 text-[#E5A83C]" />
        </button>}
      </div>

      <ExecutiveReportModal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
      />
    </>
  )
}
