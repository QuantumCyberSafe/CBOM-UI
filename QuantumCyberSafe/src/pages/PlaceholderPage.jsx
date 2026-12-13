import { ArrowUpRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { RevealSection, StaggerContainer, StaggerItem } from '../components/animations'

export default function PlaceholderPage({ item }) {
  const Icon = item.icon

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
            <span>{item.section}</span>
            <span className="h-1 w-1 rounded-full bg-blue-600" />
            <span>Module Shell</span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
              <Icon className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2249] sm:text-3xl">
              {item.title}
            </h1>
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
            {item.description}
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-sky-600"
          >
            Back to Overview
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Summary Metric Placeholders */}
      <StaggerContainer className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          'Primary Index',
          'Coverage Scope',
          'Quantum Risk Tier',
          'Sync Status',
        ].map((label, idx) => (
          <StaggerItem key={label} className="QuantumCyberSafe-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                {label}
              </span>
              <span className="h-2 w-2 rounded-full bg-blue-600" />
            </div>
            <div className="mt-4 h-7 w-28 rounded-lg border border-blue-100 bg-[#F8FAFF]" />
            <div className="mt-3 h-3 w-36 rounded bg-blue-50" />
            <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              Slot 0{idx + 1}
            </div>
          </StaggerItem>
        ))}
      </StaggerContainer>

      {/* Main Module Workspace Placeholder */}
      <RevealSection as="div" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="QuantumCyberSafe-card rounded-2xl p-6 lg:col-span-8">
          <div className="flex items-center justify-between border-b border-blue-100 pb-4">
            <div className="flex items-center gap-2.5">
              <Icon className="h-4 w-4 text-blue-600" />
              <h2 className="font-display text-base font-bold text-[#0B2249]">
                {item.title} Workspace
              </h2>
            </div>
            <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-blue-700">
              {item.path}
            </span>
          </div>

          <div className="mt-6 flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed border-blue-200 bg-[#F8FAFF] p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-200 bg-white text-blue-600 shadow-sm">
              <Icon className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-[#0B2249]">
              {item.title} Module Initialized
            </h3>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600">
              Structural container ready for interactive telemetry, quantum risk
              visualizations, and operational workflows.
            </p>
          </div>
        </div>

        <div className="QuantumCyberSafe-card rounded-2xl p-6 lg:col-span-4">
          <div className="flex items-center gap-2 border-b border-blue-100 pb-4">
            <Sparkles className="h-4 w-4 text-blue-600" />
            <h2 className="font-display text-base font-bold text-[#0B2249]">
              Module Context
            </h2>
          </div>

          <div className="mt-5 space-y-3.5">
            {[
              { label: 'Section', value: item.section },
              { label: 'Route', value: item.path },
              { label: 'Telemetry Stream', value: 'Connected (Standby)' },
              { label: 'PQC Standard', value: 'NIST FIPS 203 / 204 / 205' },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2.5"
              >
                <span className="text-xs text-slate-500">{row.label}</span>
                <span className="font-mono text-xs font-semibold text-blue-700">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>
    </div>
  )
}
