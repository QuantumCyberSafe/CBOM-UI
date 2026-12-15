import { AlertTriangle, CheckCircle2, HelpCircle, ShieldAlert } from 'lucide-react'

const CLASSIFICATION_STYLES = {
  danger: 'border-rose-200 bg-rose-50 text-rose-700',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  pqc: 'border-[#4B43E9]/45 bg-[#4B43E9]/22 text-[#C7C3FF]',
  neutral: 'border-slate-200 bg-slate-50 text-slate-600',
}

export function ClassificationBadge({ label, variant = 'danger' }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${
        CLASSIFICATION_STYLES[variant] ?? CLASSIFICATION_STYLES.danger
      }`}
    >
      {label}
    </span>
  )
}

export function RiskLevelBadge({ level }) {
  if (level === 'Critical') {
    return (
      <span className="inline-flex items-center gap-1.5 font-bold text-rose-700">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-700" />
        <span>Critical</span>
      </span>
    )
  }

  if (level === 'Unknown' || level === 'None') {
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-500">
        <HelpCircle className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        <span>{level === 'None' ? 'No findings' : 'Unknown'}</span>
      </span>
    )
  }

  if (level === 'High') {
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-rose-600">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
        <span>High</span>
      </span>
    )
  }

  if (level === 'Medium') {
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-blue-700">
        <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-blue-600" />
        <span>Medium</span>
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600">
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
      <span>Low</span>
    </span>
  )
}
