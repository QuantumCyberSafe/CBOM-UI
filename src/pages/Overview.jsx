import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Atom,
  CalendarClock,
  Layers,
  Lock,
  Plug,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import { api, IS_DEMO_MODE } from '../api/client'
import {
  classification,
  formatDateTime,
  formatDelta,
  formatNumber,
  formatRelative,
  riskLevel,
  titleCase,
} from '../api/format'
import { useApi } from '../api/useApi'
import {
  CountUpNumber,
  DashboardSkeleton,
  LivePulseDot,
  RevealSection,
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
  TactileButton,
  TactileLink,
} from '../components/animations'
import { ClassificationBadge, RiskLevelBadge } from '../components/CryptoBadges'
import ComplianceStatusWidget from '../components/widgets/ComplianceStatusWidget'
import DependencyGraphWidget from '../components/widgets/DependencyGraphWidget'
import PqcMigrationProgressWidget from '../components/widgets/PqcMigrationProgressWidget'
import QuantumRiskDonut from '../components/widgets/QuantumRiskDonut'
import SecurityGraphWidget from '../components/widgets/SecurityGraphWidget'

/** Marks widgets served by the in-browser sample backend. In live mode they show backend data or an error. */
function SampleTag({ children }) {
  if (!IS_DEMO_MODE) return children
  return (
    <div className="relative h-full">
      <span className="absolute right-3 top-3 z-10 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-700">
        Sample data
      </span>
      {children}
    </div>
  )
}

function buildKpiCards(kpis) {
  const v = (k) => kpis?.[k]?.value
  const d = (k, suffix) => formatDelta(kpis?.[k]?.delta, suffix)
  return [
    {
      id: 'assets',
      title: 'Cryptographic Assets',
      value: formatNumber(v('total_assets')),
      delta: d('total_assets'),
      subtitle: 'Discovered in the selected scan',
      iconName: 'Lock',
      accent: 'blue',
    },
    {
      id: 'vulnerable',
      title: 'Quantum-Vulnerable Assets',
      value: formatNumber(v('quantum_vulnerable_assets')),
      delta: d('quantum_vulnerable_assets'),
      subtitle: "RSA / ECC / DH — broken by Shor's algorithm",
      iconName: 'AlertTriangle',
      accent: 'coral',
    },
    {
      id: 'readiness',
      title: 'PQ Migration Readiness',
      value: typeof v('pq_migration_readiness_pct') === 'number' ? `${v('pq_migration_readiness_pct')}%` : '—',
      delta: d('pq_migration_readiness_pct', ' pts'),
      subtitle: 'Share of in-scope assets already post-quantum',
      iconName: 'ShieldCheck',
      accent: 'green',
    },
    {
      id: 'critical-high',
      title: 'Critical / High Findings',
      value: `${formatNumber(v('critical_findings') ?? 0)} / ${formatNumber(v('high_findings') ?? 0)}`,
      delta: null,
      subtitle: 'Open findings requiring priority remediation',
      iconName: 'ShieldAlert',
      accent: 'purple',
    },
    {
      id: 'last-scan',
      title: 'Last Scan',
      value: formatRelative(kpis?.last_scan_finished_at),
      delta: null,
      subtitle: formatDateTime(kpis?.last_scan_finished_at),
      iconName: 'CalendarClock',
      accent: 'teal',
    },
  ]
}

const KPI_ICONS = {
  Lock,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  CalendarClock,
}

const KPI_ACCENT_STYLES = {
  blue: {
    card: 'border-[#4B43E9]/35 hover:border-[#7C75FF]',
    topLine: 'via-[#4B43E9]',
    iconBox: 'border-[#4B43E9]/40 bg-[#4B43E9]/18 text-[#9D96FF]',
    delta: 'border-[#4B43E9]/45 bg-[#4B43E9]/20 text-[#C7C3FF]',
  },
  coral: {
    card: 'border-rose-500/35 hover:border-rose-400/70',
    topLine: 'via-rose-500',
    iconBox: 'border-rose-500/35 bg-rose-500/15 text-rose-300',
    delta: 'border-rose-500/40 bg-rose-500/18 text-rose-200',
  },
  green: {
    card: 'border-emerald-500/35 hover:border-emerald-400/70',
    topLine: 'via-emerald-400',
    iconBox: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
    delta: 'border-emerald-500/40 bg-emerald-500/18 text-emerald-200',
  },
  purple: {
    card: 'border-[#4B43E9]/35 hover:border-[#E5A83C]/65',
    topLine: 'via-[#7C75FF]',
    iconBox: 'border-[#4B43E9]/40 bg-[#4B43E9]/18 text-[#C7C3FF]',
    delta: 'border-[#4B43E9]/45 bg-[#4B43E9]/20 text-[#C7C3FF]',
  },
  teal: {
    card: 'border-[#E5A83C]/35 hover:border-[#E5A83C]/75',
    topLine: 'via-[#E5A83C]',
    iconBox: 'border-[#E5A83C]/40 bg-[#E5A83C]/16 text-[#F3C066]',
    delta: 'border-[#E5A83C]/45 bg-[#E5A83C]/18 text-[#F3C066]',
  },
}

export default function Overview() {
  const { data: overview, error, loading, reload } = useApi(() => api.overview(), [])
  const scansRunning = overview?.scans_in_progress > 0

  // Poll while a scan is running so the dashboard fills in when it finishes.
  useEffect(() => {
    if (!scansRunning) return undefined
    const t = window.setInterval(() => reload({ silent: true }), 3000)
    return () => window.clearInterval(t)
  }, [scansRunning, reload])

  if (loading && !overview) {
    return <DashboardSkeleton />
  }

  if (error && !overview) {
    return (
      <div className="QuantumCyberSafe-card mx-auto max-w-xl rounded-2xl p-8 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-rose-500" />
        <p className="mt-3 font-display text-base font-bold text-[#0B2249]">Could not load the dashboard</p>
        <p className="mt-1 text-sm text-slate-600">{error.message}</p>
        <TactileButton
          type="button"
          onClick={() => reload()}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Retry
        </TactileButton>
      </div>
    )
  }

  if (!overview?.kpis) {
    return (
      <div className="QuantumCyberSafe-card mx-auto max-w-2xl rounded-2xl p-10 text-center">
        <Atom className="mx-auto h-10 w-10 text-blue-600" />
        <h1 className="mt-3 font-display text-xl font-bold text-[#0B2249]">No completed scan yet</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          The dashboard shows results from your organisation&apos;s latest completed scan. Connect a data source or
          request a guided product demo to get started.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/request-demo"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-sky-600"
          >
            <span>Request a Demo</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/connectors"
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-4 py-2 text-xs font-semibold text-[#0B2249] transition hover:bg-blue-50"
          >
            <span>Manage Connectors</span>
          </Link>
        </div>
      </div>
    )
  }

  const readiness = overview.readiness || {}
  const readinessPercent = readiness.pq_migration_readiness_pct
  const ringRadius = 38
  const ringCircumference = 2 * Math.PI * ringRadius
  const ringOffset =
    ringCircumference - ((readinessPercent ?? 0) / 100) * ringCircumference
  const readinessDelta = formatDelta(readiness.delta_pct_points, ' pts')

  const kpiCards = buildKpiCards(overview.kpis)
  const algorithmRows = (overview.algorithm_preview || []).map((row, i) => {
    const cls = classification(row.quantum_classification)
    return {
      id: `${row.algorithm}-${row.key_size}-${row.quantum_classification}-${i}`,
      algorithm: row.algorithm,
      classification: cls.label,
      classificationVariant: cls.variant,
      usage: `${row.asset_count} asset${row.asset_count === 1 ? '' : 's'}`,
      riskLevel: riskLevel(row.risk_level),
    }
  })
  const connectors = overview.connectors || { items: [] }
  const connectedSources = connectors.items.filter((c) => c.status === 'connected')

  return (
    <div className="space-y-6">
      {/* 1. Hero Welcome Banner */}
      <section
        aria-label="Quantum Security Welcome Banner"
        className="QuantumCyberSafe-card animate-pop-up relative flex min-h-[540px] flex-col justify-center overflow-hidden rounded-3xl border-[#4B43E9]/35 bg-[#06040C] px-6 py-10 shadow-[0_28px_80px_-16px_rgba(75,67,233,0.38)] sm:px-10 sm:py-12 lg:min-h-[600px] lg:px-14 lg:py-14"
      >
        {/* Luminous Electric Violet (#4B43E9) & Golden Yellow (#E5A83C) Aurora Backdrop */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="animate-aura-pulse absolute -left-24 -top-28 h-80 w-80 rounded-full bg-[#4B43E9]/30 blur-[120px]" />
          <div className="absolute right-1/4 top-0 h-72 w-96 rounded-full bg-[#E5A83C]/16 blur-[130px]" />
          <div className="animate-aura-pulse absolute -bottom-24 right-6 h-80 w-80 rounded-full bg-[#4B43E9]/28 blur-[120px]" />

          {/* Floating Glassmorphic Golden-Violet Quantum Prisms (Ambient Depth Accents) */}
          <div
            aria-hidden="true"
            className="animate-cube-float absolute right-[39%] top-12 hidden h-14 w-14 rotate-12 rounded-2xl border border-[#E5A83C]/45 bg-gradient-to-br from-[#4B43E9]/30 via-[#0B0816]/85 to-[#E5A83C]/25 shadow-[0_0_28px_-4px_rgba(229,168,60,0.45)] lg:block"
          />
          <div
            aria-hidden="true"
            className="animate-cube-float stagger-3 absolute bottom-14 right-[44%] hidden h-10 w-10 -rotate-12 rounded-xl border border-[#7C75FF]/50 bg-gradient-to-br from-[#4B43E9]/35 to-[#06040C]/90 shadow-[0_0_24px_-4px_rgba(75,67,233,0.55)] lg:block"
          />

          <svg
            className="animate-wave-drift absolute inset-0 h-full w-full opacity-90"
            viewBox="0 0 1200 320"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="QuantumCyberSafeWaveGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#E5A83C" stopOpacity="0.06" />
                <stop offset="50%" stopColor="#E5A83C" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#F3C066" stopOpacity="0.1" />
              </linearGradient>
              <linearGradient id="QuantumCyberSafeWaveViolet" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#4B43E9" stopOpacity="0.12" />
                <stop offset="55%" stopColor="#645CFF" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#4B43E9" stopOpacity="0.18" />
              </linearGradient>
              <linearGradient id="QuantumCyberSafeWaveStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#4B43E9" stopOpacity="0.55" />
                <stop offset="55%" stopColor="#8F88FF" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#E5A83C" stopOpacity="0.7" />
              </linearGradient>
            </defs>
            <path
              d="M0,235 C220,150 430,275 680,180 C900,98 1060,210 1200,130 L1200,320 L0,320 Z"
              fill="url(#QuantumCyberSafeWaveViolet)"
            />
            <path
              d="M0,260 C260,185 480,285 740,195 C950,122 1085,180 1200,95 L1200,320 L0,320 Z"
              fill="url(#QuantumCyberSafeWaveGold)"
            />
            <path
              d="M0,220 C250,155 470,260 720,188 C940,125 1070,225 1200,150"
              fill="none"
              stroke="url(#QuantumCyberSafeWaveStroke)"
              strokeWidth="2.2"
            />
            <path
              d="M0,155 C210,105 420,210 660,135 C870,70 1040,175 1200,108"
              fill="none"
              stroke="url(#QuantumCyberSafeWaveStroke)"
              strokeWidth="1.4"
              strokeOpacity="0.7"
            />
          </svg>
        </div>

        <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="animate-slide-left space-y-6 lg:col-span-7">
            <div className="flex flex-col items-start gap-3.5">
              <Link
                to="/cbom-inventory"
                className="animate-pop-zoom group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-[#7C75FF]/60 bg-gradient-to-r from-[#4B43E9] via-[#5E56F5] to-[#4B43E9] px-5 py-2.5 font-display text-xs font-bold uppercase tracking-[0.12em] text-white shadow-[0_12px_32px_-6px_rgba(75,67,233,0.65),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E5A83C]/70 hover:shadow-[0_18px_40px_-6px_rgba(75,67,233,0.8)] focus:outline-none focus:ring-4 focus:ring-[#4B43E9]/40 sm:text-sm"
              >
                <span
                  aria-hidden="true"
                  className="cbom-cta-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                />
                <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#040205]/35 backdrop-blur-sm">
                  <Layers className="h-3.5 w-3.5 text-[#E5A83C]" strokeWidth={2.25} />
                </span>
                <span className="relative text-white">CBOM INVENTORY</span>
                <ArrowRight className="relative h-4 w-4 shrink-0 text-[#E5A83C] transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              <div className="animate-pop-up stagger-1 inline-flex items-center gap-2.5 rounded-full border border-[#4B43E9]/35 bg-[#120D24]/80 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-200">
                <LivePulseDot tone="gold" size="h-2 w-2" />
                <span>NIST-STANDARDIZED PQC READY</span>
                <span className="hidden h-px w-8 bg-[#4B43E9]/60 sm:inline-block" />
              </div>
            </div>

            <div className="space-y-3.5">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[50px] lg:leading-[1.08]">
                <span className="block">Secure Today.</span>
                <span className="block bg-gradient-to-r from-[#9D96FF] via-[#E5A83C] to-[#F3C066] bg-clip-text italic text-transparent">
                  Quantum-Ready
                </span>
                <span className="block">for Tomorrow.</span>
              </h1>
              <h2 className="max-w-xl text-base font-medium leading-relaxed text-slate-200 sm:text-[17px]">
                Future-proof your digital assets with quantum-readiness assessments, PQC migration services, Enterprise CBOM &amp; TLS Discovery Scan, and secure communications powered by NIST-standardized algorithms.
              </h2>
              <p className="max-w-2xl text-sm font-normal leading-relaxed text-slate-400">
                QUANTUMCYBERSAFE helps finance, healthcare, and government organizations protect sensitive data before quantum threats compromise current encryption. Built for zero-trust architectures and aligned with global cybersecurity standards.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <TactileLink
                to="/request-demo"
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#E5A83C] via-[#F0B851] to-[#E5A83C] px-6 py-3 text-sm font-bold text-[#040205] shadow-[0_12px_28px_-6px_rgba(229,168,60,0.55)] transition duration-200 hover:brightness-105 hover:shadow-[0_16px_34px_-6px_rgba(229,168,60,0.72)]"
              >
                <span
                  aria-hidden="true"
                  className="cbom-cta-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                />
                <span className="relative text-[#040205]">Request a Demo</span>
                <ArrowRight className="relative h-4 w-4 text-[#040205] transition-transform duration-200 group-hover:translate-x-1" />
              </TactileLink>
              <TactileLink
                to="/products"
                className="inline-flex items-center gap-2 rounded-full border border-[#4B43E9]/50 bg-[#120D24]/85 px-5 py-3 text-sm font-semibold text-white transition duration-200 hover:border-[#E5A83C]/65 hover:bg-[#4B43E9]/25"
              >
                <span>Explore Suite</span>
              </TactileLink>
            </div>

            {/* 3 Micro-Feature Highlights */}
            <div className="grid max-w-lg grid-cols-3 gap-4 border-t border-[#4B43E9]/25 pt-4">
              <div className="animate-pop-up stagger-2 flex items-center gap-2 text-xs font-medium text-slate-300">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#4B43E9]/40 bg-[#4B43E9]/20 text-[#9D96FF]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                </span>
                <span className="leading-tight">NIST FIPS<br />203 / 204</span>
              </div>
              <div className="animate-pop-up stagger-3 flex items-center gap-2 text-xs font-medium text-slate-300">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#4B43E9]/40 bg-[#4B43E9]/20 text-[#9D96FF]">
                  <Layers className="h-3.5 w-3.5" />
                </span>
                <span className="leading-tight">Zero-Trust<br />CBOM</span>
              </div>
              <div className="animate-pop-up stagger-4 flex items-center gap-2 text-xs font-medium text-slate-300">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#E5A83C]/40 bg-[#E5A83C]/18 text-[#E5A83C]">
                  <Atom className="h-3.5 w-3.5" />
                </span>
                <span className="leading-tight">Live PQC<br />Telemetry</span>
              </div>
            </div>
          </div>

          <div className="animate-slide-right lg:col-span-5">
            <div className="animate-float-slow flex flex-col gap-6 rounded-2xl border border-[#4B43E9]/45 bg-[#0C0918]/92 p-6 shadow-[0_24px_60px_-12px_rgba(75,67,233,0.42),0_0_24px_-10px_rgba(229,168,60,0.22)] backdrop-blur-md sm:p-7">
              <div className="flex items-start justify-between gap-2 border-b border-[#4B43E9]/25 pb-4">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    PQ Migration Readiness
                  </p>
                  <p className="mt-1 font-display text-base font-bold text-white sm:text-lg">
                    {readiness.label || 'Not available'}
                    {readinessDelta ? (
                      <span className="ml-1.5 whitespace-nowrap text-xs font-semibold text-[#E5A83C] sm:text-sm">({readinessDelta})</span>
                    ) : null}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E5A83C]/45 bg-[#E5A83C]/15 px-2.5 py-1 font-mono text-[10.5px] font-semibold text-[#F3C066]">
                  <LivePulseDot tone="gold" size="h-1.5 w-1.5" />
                  <span>LIVE TELEMETRY</span>
                </span>
              </div>

              <div className="flex flex-col items-center gap-5 sm:flex-row">
                <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
                  <svg
                    className="h-28 w-28 -rotate-90 drop-shadow-[0_6px_16px_rgba(75,67,233,0.45)]"
                    viewBox="0 0 96 96"
                    aria-label={`${readinessPercent ?? 0}% PQ migration readiness`}
                  >
                    <defs>
                      <linearGradient
                        id="readinessRingGrad"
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
                      cx="48"
                      cy="48"
                      r={ringRadius}
                      fill="none"
                      stroke="rgba(75, 67, 233, 0.24)"
                      strokeWidth="8"
                    />
                    <circle
                      cx="48"
                      cy="48"
                      r={ringRadius}
                      fill="none"
                      stroke="url(#readinessRingGrad)"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-2xl font-bold leading-none text-white">
                      {typeof readinessPercent === 'number' ? (
                        <CountUpNumber value={`${readinessPercent}%`} />
                      ) : (
                        '—'
                      )}
                    </span>
                    <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Ready
                    </span>
                  </div>
                </div>

                <div className="flex-1 space-y-2.5 text-center sm:text-left">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-xl border border-[#4B43E9]/30 bg-[#130E26] px-3 py-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Discovery</p>
                      <p className="mt-0.5 font-mono text-sm font-bold text-white">
                        {typeof readiness.discovery_coverage_pct === 'number' ? (
                          <CountUpNumber value={`${readiness.discovery_coverage_pct}%`} />
                        ) : (
                          '—%'
                        )}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#4B43E9]/30 bg-[#130E26] px-3 py-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Classification
                      </p>
                      <p className="mt-0.5 font-mono text-sm font-bold text-white">
                        {typeof readiness.classification_coverage_pct === 'number' ? (
                          <CountUpNumber value={`${readiness.classification_coverage_pct}%`} />
                        ) : (
                          '—%'
                        )}
                      </p>
                    </div>
                  </div>
                  {readiness.reasons?.length > 0 && (
                    <p className="rounded-xl border border-[#E5A83C]/35 bg-[#E5A83C]/12 px-3 py-2 text-xs leading-relaxed text-[#F3C066]">
                      {readiness.reasons[0]}
                    </p>
                  )}
                </div>
              </div>

              <Link
                to="/cbom-inventory"
                className="relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#4B43E9] via-[#5E56F5] to-[#4B43E9] px-4 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_-4px_rgba(75,67,233,0.55)] transition hover:brightness-110"
              >
                <span>Review CBOM inventory</span>
                <ArrowRight className="h-4 w-4 text-[#E5A83C]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Running Slide PQC Standards & Telemetry Ticker (Forward & Reverse Lanes) */}
      <div
        aria-label="Post-Quantum Capabilities Ticker"
        className="animate-pop-up stagger-1 space-y-2"
      >
        <div className="overflow-hidden rounded-2xl border border-[#4B43E9]/30 bg-[#0A0714]/90 py-3 shadow-[0_10px_30px_-10px_rgba(75,67,233,0.28)] backdrop-blur-sm">
          <div className="animate-marquee-track items-center gap-8 px-4 font-mono text-xs font-semibold tracking-wider text-slate-200">
            {[
              'NIST FIPS 203 (ML-KEM)',
              'NIST FIPS 204 (ML-DSA)',
              'NIST FIPS 205 (SLH-DSA)',
              'CycloneDX 1.6 CBOM',
              'Hybrid X25519MLKEM768',
              'Zero-Trust PQC Posture',
              'Continuous TLS 1.3 Inspection',
              'Harvest-Now-Decrypt-Later Defense',
              'NIST FIPS 203 (ML-KEM)',
              'NIST FIPS 204 (ML-DSA)',
              'NIST FIPS 205 (SLH-DSA)',
              'CycloneDX 1.6 CBOM',
              'Hybrid X25519MLKEM768',
              'Zero-Trust PQC Posture',
              'Continuous TLS 1.3 Inspection',
              'Harvest-Now-Decrypt-Later Defense',
            ].map((label, idx) => (
              <span key={`${label}-${idx}`} className="inline-flex shrink-0 items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-gradient-to-r from-[#4B43E9] to-[#E5A83C] shadow-[0_0_8px_#E5A83C]" />
                <span>{label}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#E5A83C]/22 bg-[#080510]/85 py-2 backdrop-blur-sm">
          <div className="animate-marquee-reverse items-center gap-8 px-4 font-mono text-[11px] font-medium tracking-wider text-[#F3C066]/90">
            {[
              '24/7 QUANTUM TELEMETRY ACTIVE',
              'ENTERPRISE PKI & HSM INVENTORY',
              'CNSA 2.0 TRANSITION ROADMAP',
              'SHOR-VULNERABLE ASSET DETECTION',
              'ZERO-DOWNTIME CIPHER AGILITY',
              'SOC-ALIGNED CBOM GOVERNANCE',
              '24/7 QUANTUM TELEMETRY ACTIVE',
              'ENTERPRISE PKI & HSM INVENTORY',
              'CNSA 2.0 TRANSITION ROADMAP',
              'SHOR-VULNERABLE ASSET DETECTION',
              'ZERO-DOWNTIME CIPHER AGILITY',
              'SOC-ALIGNED CBOM GOVERNANCE',
            ].map((label, idx) => (
              <span key={`rev-${label}-${idx}`} className="inline-flex shrink-0 items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4B43E9]" />
                <span>{label}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Top 5 KPI Metric Cards */}
      <StaggerContainer
        as="section"
        id="how-it-works"
        aria-label="Key Quantum Security Metrics"
        className="grid scroll-mt-24 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
      >
        {kpiCards.map((card, idx) => {
          const Icon = KPI_ICONS[card.iconName] ?? Lock
          const theme =
            KPI_ACCENT_STYLES[card.accent] ?? KPI_ACCENT_STYLES.blue
          return (
            <StaggerItem key={card.id}>
              <SpotlightCard
                className={`QuantumCyberSafe-card h-full rounded-2xl p-4 hover:shadow-[0_18px_38px_-12px_rgba(79,70,229,0.28)] ${theme.card}`}
              >
                <div
                  className={`pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent ${theme.topLine} to-transparent`}
                />

                <div className="relative flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] font-semibold leading-snug text-slate-600">
                      {card.title}
                    </p>
                    <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
                      <span className="font-display text-2xl font-bold tracking-tight text-[#0B2249]">
                        <CountUpNumber value={card.value} duration={1150 + idx * 90} />
                      </span>
                      {card.delta && (
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${theme.delta}`}
                        >
                          {card.delta}
                        </span>
                      )}
                    </div>
                  </div>

                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${theme.iconBox}`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.9} />
                  </div>
                </div>

                <p className="relative mt-2 text-xs text-slate-500">{card.subtitle}</p>
              </SpotlightCard>
            </StaggerItem>
          )
        })}
      </StaggerContainer>

      {/* 3. Middle Row: Quantum Risk Distribution + PQC Migration Progress + Security Graph */}
      <StaggerContainer
        as="section"
        aria-label="Quantum Risk Distribution, PQC Migration Progress, and Security Graph"
        className="grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        <StaggerItem className="lg:col-span-6 xl:col-span-4">
          <QuantumRiskDonut distribution={overview.severity_distribution} />
        </StaggerItem>
        <StaggerItem className="lg:col-span-6 xl:col-span-4">
          <SampleTag>
            <PqcMigrationProgressWidget />
          </SampleTag>
        </StaggerItem>
        <StaggerItem className="lg:col-span-12 xl:col-span-4">
          <SecurityGraphWidget />
        </StaggerItem>
      </StaggerContainer>

      {/* 4. Bottom Row: Algorithm Inventory + Dependency Graph + Compliance Status */}
      <StaggerContainer
        as="section"
        aria-label="Algorithm Inventory, Dependency Graph, and Compliance Status"
        className="grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        <StaggerItem className="lg:col-span-12 xl:col-span-5">
          <SpotlightCard className="QuantumCyberSafe-card flex h-full flex-col rounded-2xl p-6 hover:border-blue-300">
            <div className="relative flex items-center justify-between gap-2 border-b border-blue-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-600">
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#0B2249]">
                    Cryptographic Bill of Materials (CBOM)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Algorithms ranked by worst finding severity
                  </p>
                </div>
              </div>

              <TactileLink
                to="/cbom-inventory"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </TactileLink>
            </div>

            <div className="relative mt-4 flex-1 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-blue-100 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="pb-3 pr-2">Algorithm</th>
                    <th className="pb-3 pr-2">Classification</th>
                    <th className="pb-3 pr-2">Usage</th>
                    <th className="pb-3 text-right">Risk Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-50">
                  {algorithmRows.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-slate-500">
                        No algorithms discovered in this scan.
                      </td>
                    </tr>
                  )}
                  {algorithmRows.map((row) => (
                    <tr key={row.id} className="transition hover:bg-blue-50/50">
                      <td className="py-3.5 pr-2 font-mono text-xs font-bold text-[#0B2249]">
                        {row.algorithm}
                      </td>
                      <td className="py-3.5 pr-2">
                        <ClassificationBadge
                          label={row.classification}
                          variant={row.classificationVariant}
                        />
                      </td>
                      <td className="whitespace-nowrap py-3.5 pr-2 font-medium text-slate-700">
                        {row.usage}
                      </td>
                      <td className="whitespace-nowrap py-3.5 text-right">
                        <div className="inline-flex justify-end">
                          <RiskLevelBadge level={row.riskLevel} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SpotlightCard>
        </StaggerItem>

        <StaggerItem className="lg:col-span-6 xl:col-span-4">
          <SampleTag>
            <DependencyGraphWidget />
          </SampleTag>
        </StaggerItem>

        <StaggerItem className="lg:col-span-6 xl:col-span-3">
          <SampleTag>
            <ComplianceStatusWidget />
          </SampleTag>
        </StaggerItem>
      </StaggerContainer>

      {/* 5. Connected Data Sources Status Strip */}
      <RevealSection
        aria-label="Connected Data Sources"
        className="QuantumCyberSafe-card flex flex-col justify-between gap-4 rounded-2xl px-5 py-4 transition hover:-translate-y-0.5 hover:border-[#4B43E9]/60 lg:flex-row lg:items-center"
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
            <Plug className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-sm font-bold text-[#0B2249]">
                Connected Data Sources
              </h2>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                {connectors.connected ?? 0} Connected
              </span>
              {connectors.attention > 0 && (
                <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-rose-700">
                  {connectors.attention} Attention
                </span>
              )}
              {connectors.not_connected > 0 && (
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-slate-600">
                  {connectors.not_connected} Not run yet
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {connectors.total
                ? `Providers configured in saved scan configurations (scanned: ${overview.scan?.name || 'latest scan'}).`
                : 'No saved scan configurations yet. Ad-hoc scans (like the demo scan) do not create connectors.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {connectedSources.slice(0, 6).map((src) => (
            <span
              key={src.id}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-100 bg-[#F8FAFF] px-2.5 py-1 text-[11px] font-semibold text-[#0B2249]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>{src.label || titleCase(src.provider)}</span>
            </span>
          ))}
          <TactileLink
            to="/connectors"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <span>Manage Connectors</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </TactileLink>
        </div>
      </RevealSection>
    </div>
  )
}
