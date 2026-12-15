import { useMemo, useState } from 'react'
import { Award, CheckCircle2, Clock, FileText } from 'lucide-react'
import { complianceApi, EXECUTIVE_REPORT_SUPPORTED } from '../api/compliance.api'
import { titleCase } from '../api/format'
import { useApi } from '../api/useApi'
import { apiStateView } from '../components/apiState'
import {
  CountUpNumber,
  SlidingTabPill,
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
  TactileButton,
} from '../components/animations'
import ExecutiveReportModal from '../components/widgets/ExecutiveReportModal'

const TONE_BADGE = {
  ok: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  gap: 'border-rose-200 bg-rose-50 text-rose-700',
  open: 'border-blue-200 bg-blue-50 text-blue-700',
  na: 'border-slate-200 bg-white text-slate-500',
}

export default function NistCompliance() {
  const [statusFilter, setStatusFilter] = useState('All')
  const [reportOpen, setReportOpen] = useState(false)

  const state = useApi(
    () => Promise.all([complianceApi.getSummary(), complianceApi.listControls({ page_size: 100 })]),
    []
  )
  const summary = state.data?.[0]
  const controls = useMemo(() => state.data?.[1]?.items || [], [state.data])

  const statusFilters = useMemo(() => ['All', ...new Set(controls.map((c) => c.status))], [controls])
  const filteredControls = useMemo(
    () =>
      statusFilter === 'All'
        ? controls
        : controls.filter((c) => c.status === statusFilter),
    [controls, statusFilter]
  )

  // Counts over the controls returned by GET /compliance/controls.
  const verifiedCount = controls.filter((c) => c.tone === 'ok').length
  const firstOpenControl = controls.find((c) => c.tone === 'gap' || c.tone === 'open')
  const bestPractices = summary?.items.find((i) => /best[-_]practices/.test(i.id))

  const stateView = apiStateView(state, { title: 'compliance data' })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
            <span>Governance</span>
            <span className="h-1 w-1 rounded-full bg-blue-600" />
            <span>FIPS 203 / 204 / 205 &amp; CNSA 2.0</span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
              <Award className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2249] sm:text-3xl">
              NIST Compliance
            </h1>
          </div>
          <p className="max-w-2xl text-sm text-slate-600">
            Track post-quantum cryptographic alignment across NIST FIPS 203,
            FIPS 204, FIPS 205, NIST IR 8547, and NSA CNSA 2.0 mandates.
          </p>
        </div>

        {EXECUTIVE_REPORT_SUPPORTED && <TactileButton
          type="button"
          onClick={() => setReportOpen(true)}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-sky-600 lg:self-center"
        >
          <FileText className="h-4 w-4" />
          <span>Executive Report Preview</span>
        </TactileButton>}
      </div>

      {stateView || (
        <>
          {/* Top Posture Summary */}
          <StaggerContainer className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <StaggerItem>
              <SpotlightCard className="QuantumCyberSafe-card h-full rounded-2xl border-emerald-200/80 p-5">
                <p className="relative text-xs font-medium text-slate-500">
                  Overall Compliance
                </p>
                <p className="relative mt-2 font-display text-3xl font-bold text-emerald-600">
                  <CountUpNumber value={summary.score === null ? '—' : `${summary.score}%`} />
                </p>
                <p className="relative mt-1 text-[11px] text-slate-500">
                  {summary.score === null ? 'No scan evidence to assess yet' : summary.label}
                </p>
              </SpotlightCard>
            </StaggerItem>

            <StaggerItem>
              <SpotlightCard className="QuantumCyberSafe-card h-full rounded-2xl p-5">
                <p className="relative text-xs font-medium text-slate-500">
                  Controls Verified
                </p>
                <p className="relative mt-2 font-display text-3xl font-bold text-[#0B2249]">
                  <CountUpNumber value={`${verifiedCount} / ${controls.length}`} />
                </p>
                <p className="relative mt-1 text-[11px] text-slate-500">
                  {firstOpenControl
                    ? `${firstOpenControl.control}: ${firstOpenControl.status}`
                    : 'No open controls'}
                </p>
              </SpotlightCard>
            </StaggerItem>

            <StaggerItem>
              <SpotlightCard className="QuantumCyberSafe-card h-full rounded-2xl p-5">
                <p className="relative text-xs font-medium text-slate-500">
                  Industry Best Practices
                </p>
                <p className="relative mt-2 font-display text-3xl font-bold text-blue-700">
                  {bestPractices ? titleCase(bestPractices.status) : 'Not assessed'}
                </p>
                <p className="relative mt-1 text-[11px] text-slate-500">
                  {bestPractices?.detail || 'No best-practice assessment reported.'}
                </p>
              </SpotlightCard>
            </StaggerItem>
          </StaggerContainer>

          {/* Controls Ledger */}
          <div className="QuantumCyberSafe-card rounded-2xl p-6">
            <div className="flex flex-col justify-between gap-3 border-b border-blue-100 pb-4 sm:flex-row sm:items-center">
              <h2 className="font-display text-base font-bold text-[#0B2249]">
                Post-Quantum Compliance Controls
              </h2>
              <div className="inline-flex rounded-xl border border-blue-200 bg-[#F8FAFF] p-1">
                {statusFilters.map((status) => {
                  const active = statusFilter === status
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`relative rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                        active ? 'text-white' : 'text-slate-600 hover:text-blue-700'
                      }`}
                    >
                      {active && (
                        <SlidingTabPill
                          layoutId="nist-status-tab"
                          className="absolute inset-0 rounded-lg bg-[#4B43E9] shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{status}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {filteredControls.map((ctrl) => (
                <div
                  key={ctrl.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-blue-100 bg-[#F8FAFF] p-4 md:flex-row md:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-blue-700">
                        {ctrl.id}
                      </span>
                      <span className="rounded-full border border-blue-200 bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-blue-700">
                        {ctrl.framework}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#0B2249]">
                      {ctrl.control}
                    </h3>
                    <p className="text-xs text-slate-600">{ctrl.evidence}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-mono text-sm font-bold text-[#0B2249]">
                      {ctrl.coverage}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${
                        TONE_BADGE[ctrl.tone] || TONE_BADGE.open
                      }`}
                    >
                      {ctrl.tone === 'ok' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                      {ctrl.status}
                    </span>
                  </div>
                </div>
              ))}

              {summary.disclaimer && (
                <p className="pt-1 text-[11px] text-slate-500">{summary.disclaimer}</p>
              )}

              {filteredControls.length === 0 && (
                <div className="rounded-xl border border-dashed border-blue-200 p-8 text-center text-xs text-slate-500">
                  No compliance controls match this filter.
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {EXECUTIVE_REPORT_SUPPORTED && <ExecutiveReportModal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
      />}
    </div>
  )
}
