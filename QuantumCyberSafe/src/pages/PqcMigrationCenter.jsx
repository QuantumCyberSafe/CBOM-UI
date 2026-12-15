import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  CalendarClock,
  Download,
  Globe,
  Layers,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { buildBacklog, loadScanData, PRIORITY_FORMULA } from '../api/analytics'
import { formatDateTime, formatLocation, formatNumber, riskLevel, titleCase } from '../api/format'
import { migrationApi } from '../api/migration.api'
import { useApi } from '../api/useApi'
import { CountUpNumber, RevealSection, StaggerContainer, StaggerItem } from '../components/animations'
import { RiskLevelBadge } from '../components/CryptoBadges'
import { scanStateView } from '../components/scanState'
import MigrationPlanPanel from '../components/widgets/MigrationPlanPanel'

const PRIORITY_STYLES = {
  High: 'border-rose-200 bg-rose-50 text-rose-700',
  Medium: 'border-amber-200 bg-amber-50 text-amber-700',
  Low: 'border-blue-200 bg-blue-50 text-blue-700',
}

const STANDARDS = [
  { id: 'FIPS 203', name: 'ML-KEM', use: 'Key establishment (replaces RSA / ECDH / DH key exchange and key transport)' },
  { id: 'FIPS 204', name: 'ML-DSA', use: 'Digital signatures (replaces RSA / ECDSA / EdDSA signatures)' },
  { id: 'FIPS 205', name: 'SLH-DSA', use: 'Hash-based signatures, suited to long-lived roots and firmware signing' },
]

function csvField(v) {
  const s = String(v ?? '')
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function expiryLabel(days) {
  if (days === null) return '—'
  if (days < 0) return `Expired ${-days}d ago`
  return `${days}d`
}

export default function PqcMigrationCenter() {
  const state = useApi(loadScanData, [])
  const [priorityFilter, setPriorityFilter] = useState('All')

  const backlog = useMemo(
    () => (state.data?.overview?.kpis ? buildBacklog(state.data.assets, state.data.findings) : []),
    [state.data]
  )

  const groups = useMemo(() => {
    const map = new Map()
    for (const item of backlog) {
      if (priorityFilter !== 'All' && item.priority.level !== priorityFilter) continue
      if (!map.has(item.algorithm)) map.set(item.algorithm, [])
      map.get(item.algorithm).push(item)
    }
    return [...map.entries()].sort((a, b) => b[1].length - a[1].length)
  }, [backlog, priorityFilter])

  const stateView = scanStateView(state)
  if (stateView) return stateView

  const { overview } = state.data
  const r = overview.readiness || {}
  const pct = r.pq_migration_readiness_pct
  const radius = 48
  const circumference = 2 * Math.PI * radius
  const offset = circumference - ((pct ?? 0) / 100) * circumference

  const counts = {
    High: backlog.filter((b) => b.priority.level === 'High').length,
    internet: backlog.filter((b) => b.asset.exposure === 'internet').length,
    expiring: backlog.filter((b) => b.days !== null && b.days <= 90).length,
  }

  function exportPlan() {
    const header = [
      'Priority',
      'Priority points',
      'Asset',
      'Asset ID',
      'Asset type',
      'Current algorithm',
      'Provider',
      'Location',
      'Exposure',
      'Worst finding severity',
      'Certificate expiry (days)',
      'Recommended target',
      'Standard',
    ]
    const rows = backlog.map((b) =>
      [
        b.priority.level,
        b.priority.points,
        b.asset.asset_name,
        b.asset.asset_id,
        b.asset.asset_type,
        b.algorithm,
        b.asset.provider,
        formatLocation(b.asset.location, b.asset.provider),
        b.asset.exposure || 'unknown',
        b.worstSeverity || '',
        b.days ?? '',
        b.target,
        b.standard,
      ]
        .map(csvField)
        .join(',')
    )
    const meta = `# PQC migration plan (recommended targets, not verified migrations). Scan: ${overview.scan.name || overview.scan.id} (${overview.scan.id}), finished ${overview.scan.finished_at}. ${PRIORITY_FORMULA}`
    const blob = new Blob([[csvField(meta), header.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'QuantumCyberSafe-pqc-migration-plan.csv'
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
            <span>Protection</span>
            <span className="h-1 w-1 rounded-full bg-blue-600" />
            <span>NIST PQC Migration Planning</span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
              <Sparkles className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2249] sm:text-3xl">PQC Migration Center</h1>
          </div>
          <p className="max-w-2xl text-sm text-slate-600">
            Migration backlog built from the quantum-vulnerable assets in scan{' '}
            <span className="font-semibold text-[#0B2249]">{overview.scan.name || overview.scan.id}</span> (
            {formatDateTime(overview.scan.finished_at)}). Apply changes in your environment, then rescan to verify.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 self-start lg:self-center">
          <button
            type="button"
            onClick={exportPlan}
            disabled={!backlog.length}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-sky-600 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Export migration plan (CSV)
          </button>
          <Link
            to="/connectors"
            className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0B2249] transition hover:bg-blue-50"
          >
            <RefreshCw className="h-4 w-4 text-blue-600" />
            Rescan to verify
          </Link>
        </div>
      </div>

      {/* Progress + KPIs */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="QuantumCyberSafe-card flex items-center gap-5 rounded-2xl p-5 lg:col-span-4">
          <div className="relative h-28 w-28 shrink-0">
            <svg className="h-28 w-28 -rotate-90" viewBox="0 0 120 120" aria-label={`${pct ?? 0}% PQ migration readiness`}>
              <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(75, 67, 233, 0.24)" strokeWidth="10" />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#E5A83C"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center font-display text-xl font-bold text-[#0B2249]">
              {typeof pct === 'number' ? <CountUpNumber value={`${pct}%`} /> : '—'}
            </div>
          </div>
          <div className="space-y-1 text-xs">
            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">PQ migration readiness</p>
            <p className="font-semibold text-[#0B2249]">{r.label || 'Not assessed'}</p>
            <p className="text-slate-600">
              Change vs previous scan:{' '}
              <span className="font-semibold">
                {typeof r.delta_pct_points === 'number'
                  ? `${r.delta_pct_points > 0 ? '+' : ''}${r.delta_pct_points} pts`
                  : 'no earlier scan to compare'}
              </span>
            </p>
            <p className="text-slate-600">Quantum-resistant share: {r.quantum_resistant_share_pct ?? '—'}%</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:col-span-8 xl:grid-cols-4">
          {[
            { label: 'Backlog (vulnerable assets)', value: backlog.length, icon: Layers, tone: 'text-[#0B2249]' },
            { label: 'High priority', value: counts.High, icon: AlertTriangle, tone: 'text-rose-600' },
            { label: 'Internet-exposed', value: counts.internet, icon: Globe, tone: 'text-[#0B2249]' },
            { label: 'Cert expired / ≤ 90 days', value: counts.expiring, icon: CalendarClock, tone: 'text-amber-600' },
          ].map((k) => (
            <div key={k.label} className="QuantumCyberSafe-card rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>{k.label}</span>
                <k.icon className="h-4 w-4 text-blue-600" />
              </div>
              <p className={`mt-2 font-display text-2xl font-bold ${k.tone}`}>
                <CountUpNumber value={formatNumber(k.value)} />
              </p>
            </div>
          ))}
        </div>
      </div>

      {migrationApi.plansSupported && <MigrationPlanPanel scanId={overview.scan.id} />}

      {/* Backlog */}
      <RevealSection as="div" className="QuantumCyberSafe-card rounded-2xl p-5">
        <div className="flex flex-col gap-3 border-b border-blue-100 pb-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-[#0B2249]">Migration Backlog by Algorithm</h2>
            <p className="mt-0.5 max-w-3xl text-[11px] text-slate-500">{PRIORITY_FORMULA}</p>
          </div>
          <div className="inline-flex rounded-xl border border-blue-200 bg-[#F8FAFF] p-1">
            {['All', 'High', 'Medium', 'Low'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriorityFilter(p)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  priorityFilter === p ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-blue-700'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {groups.length === 0 ? (
          <div className="py-12 text-center">
            <ShieldCheck className="mx-auto h-8 w-8 text-emerald-500" />
            <p className="mt-2 text-sm text-slate-600">
              {backlog.length ? 'No assets with this priority.' : 'No quantum-vulnerable assets in the latest scan.'}
            </p>
          </div>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-xs">
              <thead>
                <tr className="border-b border-blue-100 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="pb-3">Asset</th>
                  <th className="pb-3">Exposure</th>
                  <th className="pb-3">Worst finding</th>
                  <th className="pb-3">Cert expiry</th>
                  <th className="pb-3">Recommended target</th>
                  <th className="pb-3 text-right">Priority</th>
                </tr>
              </thead>
              {groups.map(([alg, items]) => (
                <tbody key={alg} className="divide-y divide-blue-50">
                  <tr className="bg-blue-50/60">
                    <td colSpan={6} className="px-2 py-2 font-mono text-xs font-bold text-blue-800">
                      {alg} · {items.length} asset{items.length === 1 ? '' : 's'}
                    </td>
                  </tr>
                  {items.map((b) => (
                    <tr key={b.asset.asset_id}>
                      <td className="max-w-[280px] py-3 pr-3">
                        <div className="truncate font-semibold text-[#0B2249]" title={b.asset.asset_name}>
                          {b.asset.asset_name}
                        </div>
                        <div className="truncate text-[11px] text-slate-500">
                          {titleCase(b.asset.asset_type)} · {formatLocation(b.asset.location, b.asset.provider)}
                        </div>
                      </td>
                      <td className="py-3 pr-3 text-slate-700">{titleCase(b.asset.exposure || 'unknown')}</td>
                      <td className="py-3 pr-3">
                        {b.worstSeverity ? <RiskLevelBadge level={riskLevel(b.worstSeverity)} /> : <span className="text-slate-400">—</span>}
                      </td>
                      <td className={`py-3 pr-3 ${b.days !== null && b.days <= 90 ? 'font-semibold text-amber-700' : 'text-slate-600'}`}>
                        {expiryLabel(b.days)}
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-[#0B2249]">{b.target}</div>
                        <div className="text-[11px] text-slate-500">{b.standard}</div>
                      </td>
                      <td className="py-3 text-right">
                        <span className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${PRIORITY_STYLES[b.priority.level]}`}>
                          {b.priority.level} ({b.priority.points})
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        )}
      </RevealSection>

      {/* Standards reference */}
      <RevealSection as="div" className="QuantumCyberSafe-card rounded-2xl p-5">
        <h2 className="font-display text-base font-bold text-[#0B2249]">NIST Post-Quantum Standards (reference)</h2>
        <StaggerContainer className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {STANDARDS.map((s) => (
            <StaggerItem key={s.id} className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-3.5 text-xs">
              <p className="font-mono font-bold text-blue-700">
                {s.id} · {s.name}
              </p>
              <p className="mt-1 text-slate-600">{s.use}</p>
            </StaggerItem>
          ))}
        </StaggerContainer>
        <p className="mt-3 text-[11px] text-slate-500">
          Targets are recommendations based on each asset&apos;s type and purpose. Hybrid key exchange (X25519MLKEM768) is the
          common transition step for TLS. Migration is verified only by a new scan.
        </p>
      </RevealSection>
    </div>
  )
}
