import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Circle, Sparkles } from 'lucide-react'
import { useMigration } from '../../context/useMigration'
import { CountUpNumber } from '../animations'
import { apiStateView } from '../apiState'

export default function PqcMigrationProgressWidget() {
  const { progressPercent, milestones, loading, error, reload } = useMigration()
  const stateView = apiStateView(
    { data: progressPercent === null ? null : true, error, loading, reload },
    { title: 'migration progress', compact: true }
  )

  const radius = 48
  const circumference = 2 * Math.PI * radius
  const strokeOffset =
    circumference - ((progressPercent ?? 0) / 100) * circumference

  return (
    <div className="QuantumCyberSafe-card flex h-full flex-col justify-between rounded-2xl p-5 transition hover:border-blue-300">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-blue-100 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-600">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#0B2249]">
              PQC Migration Progress
            </h2>
            <p className="text-xs text-slate-500">
              Enterprise transition to NIST FIPS 203/204
            </p>
          </div>
        </div>
      </div>

      {/* Circular Gauge + Checklist Beside It */}
      {stateView ? <div className="my-4">{stateView}</div> : (
        <div className="my-4 flex flex-col items-center gap-3.5 sm:flex-row sm:items-center sm:justify-between">
          {/* Royal-to-Sky Blue Circular Gauge */}
          <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
            <svg
              className="h-32 w-32 -rotate-90 drop-shadow-[0_4px_14px_rgba(37,99,235,0.22)]"
              viewBox="0 0 120 120"
              aria-label={`${progressPercent}% Migration Complete`}
            >
              <defs>
                <linearGradient
                  id="pqcMigrationRingGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#4B43E9" />
                  <stop offset="55%" stopColor="#8F88FF" />
                  <stop offset="100%" stopColor="#E5A83C" />
                </linearGradient>
              </defs>
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="rgba(75, 67, 233, 0.24)"
                strokeWidth="9"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="url(#pqcMigrationRingGrad)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
              <span className="font-display text-2xl font-bold leading-none text-[#0B2249]">
                <CountUpNumber value={`${progressPercent}%`} />
              </span>
              <span className="mt-1 max-w-[76px] text-[9.5px] font-semibold leading-tight text-blue-700">
                Migration Complete
              </span>
            </div>
          </div>

          {/* 5-Stage Checklist */}
          <ul className="w-full min-w-0 flex-1 space-y-2">
            {milestones.map((step) => (
              <li
                key={step.id}
                className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-[11.5px] transition ${
                  step.completed
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-blue-100 bg-[#F8FAFF] text-slate-600'
                }`}
              >
                {step.completed ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-blue-300" />
                )}
                <span className="font-medium">{step.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Primary Blue CTA Button */}
      <Link
        to="/pqc-migration-center"
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4B43E9] via-[#5E56F5] to-[#4B43E9] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_8px_22px_-4px_rgba(75,67,233,0.5)] transition hover:brightness-110"
      >
        <span>Continue Migration</span>
        <ArrowRight className="h-3.5 w-3.5 text-[#E5A83C]" />
      </Link>
    </div>
  )
}
