import { useMemo, useState } from 'react'
import { Activity, AlertTriangle, Gauge, Layers, ShieldAlert } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { loadScanData, RISK_FORMULA, riskGroups } from '../api/analytics'
import { formatDateTime, formatLocation, formatNumber, riskLevel } from '../api/format'
import { useApi } from '../api/useApi'
import { RevealSection } from '../components/animations'
import { RiskLevelBadge } from '../components/CryptoBadges'
import { scanStateView } from '../components/scanState'

const SEVERITY_COLORS = { critical: '#9f1239', high: '#e11d48', medium: '#2563eb', low: '#0ea5e9' }

function scoreTone(score) {
  if (score >= 70) return 'text-rose-600'
  if (score >= 40) return 'text-amber-600'
  return 'text-emerald-600'
}

export default function QuantumRiskAnalyzer() {
  const state = useApi(loadScanData, [])
  const [groupBy, setGroupBy] = useState('provider')
  const [selectedKey, setSelectedKey] = useState(null)
  const [includeInfo, setIncludeInfo] = useState(false)

  const groups = useMemo(
    () => (state.data?.overview?.kpis ? riskGroups(state.data.assets, state.data.findings, groupBy) : []),
    [state.data, groupBy]
  )

  const stateView = scanStateView(state)
  if (stateView) return stateView

  const { overview } = state.data
  const selected = groups.find((g) => g.key === selectedKey) || groups[0]
  const chartRows = groups.slice(0, 12).map((g) => ({
    name: g.label.length > 22 ? `${g.label.slice(0, 21)}…` : g.label,
    critical: g.critical,
    high: g.high,
    medium: g.medium,
    low: g.low,
  }))
  const selectedFindings = (selected?.findings || []).filter((f) => includeInfo || f.severity !== 'informational')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
            <span>Intelligence</span>
            <span className="h-1 w-1 rounded-full bg-blue-600" />
            <span>Risk by Provider &amp; Service</span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
              <Activity className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2249] sm:text-3xl">Quantum Risk Analyzer</h1>
          </div>
          <p className="max-w-2xl text-sm text-slate-600">
            Quantum exposure and findings per {groupBy === 'provider' ? 'provider' : 'service'} in scan{' '}
            <span className="font-semibold text-[#0B2249]">{overview.scan.name || overview.scan.id}</span> (
            {formatDateTime(overview.scan.finished_at)}).
          </p>
        </div>
        <div className="inline-flex self-start rounded-xl border border-blue-200 bg-white p-1 shadow-sm lg:self-center">
          {[
            ['provider', 'By provider'],
            ['service', 'By service'],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setGroupBy(value)
                setSelectedKey(null)
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                groupBy === value ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-blue-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-2.5 text-xs text-slate-700">
        <Gauge className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        <span>{RISK_FORMULA}</span>
      </div>

      {/* Chart + ranking */}
      <RevealSection as="div" className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="QuantumCyberSafe-card rounded-2xl p-5 xl:col-span-7">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B2249]">
            <ShieldAlert className="h-4 w-4 text-blue-600" /> Findings by severity
          </h2>
          <div className="mt-4 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartRows} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 11, fill: '#0b2249' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 12, borderColor: '#bfdbfe' }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {['critical', 'high', 'medium', 'low'].map((sev) => (
                  <Bar key={sev} dataKey={sev} stackId="s" fill={SEVERITY_COLORS[sev]} name={sev[0].toUpperCase() + sev.slice(1)} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
          {groups.length > 12 && <p className="mt-2 text-[11px] text-slate-500">Top 12 of {groups.length} by risk score.</p>}
        </div>

        <div className="QuantumCyberSafe-card rounded-2xl p-5 xl:col-span-5">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B2249]">
            <Layers className="h-4 w-4 text-blue-600" /> Risk ranking
          </h2>
          <div className="mt-3 max-h-[340px] overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-blue-100 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="pb-2">{groupBy === 'provider' ? 'Provider' : 'Service'}</th>
                  <th className="pb-2 text-right">Assets</th>
                  <th className="pb-2 text-right">Vulnerable</th>
                  <th className="pb-2 text-right">C/H</th>
                  <th className="pb-2 text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-50">
                {groups.map((g) => (
                  <tr
                    key={g.key}
                    onClick={() => setSelectedKey(g.key)}
                    className={`cursor-pointer transition ${selected?.key === g.key ? 'bg-blue-50/90' : 'hover:bg-blue-50/50'}`}
                  >
                    <td className="py-2 pr-2 font-semibold text-[#0B2249]">{g.label}</td>
                    <td className="py-2 text-right font-mono">{g.assets}</td>
                    <td className="py-2 text-right font-mono">
                      {g.vulnerable} <span className="text-slate-400">({g.vulnerableSharePct}%)</span>
                    </td>
                    <td className="py-2 text-right font-mono">
                      {g.critical}/{g.high}
                    </td>
                    <td className={`py-2 text-right font-mono font-bold ${scoreTone(g.score)}`}>{g.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </RevealSection>

      {/* Selected target */}
      {selected && (
        <RevealSection as="div" className="QuantumCyberSafe-card rounded-2xl p-5">
          <div className="flex flex-col gap-3 border-b border-blue-100 pb-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-[#0B2249]">{selected.label}</h2>
              <p className="text-xs text-slate-500">
                Score <span className={`font-bold ${scoreTone(selected.score)}`}>{selected.score}</span> ·{' '}
                {formatNumber(selected.assets)} assets · {formatNumber(selected.vulnerable)} quantum vulnerable ·{' '}
                {selected.critical} critical, {selected.high} high, {selected.medium} medium, {selected.low} low findings
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
              <input type="checkbox" checked={includeInfo} onChange={(e) => setIncludeInfo(e.target.checked)} />
              Include informational ({selected.informational})
            </label>
          </div>
          {selectedFindings.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No findings for this target.</p>
          ) : (
            <ul className="mt-3 divide-y divide-blue-50">
              {selectedFindings.slice(0, 50).map((f) => (
                <li key={f.finding_id} className="py-3 text-xs">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-[#0B2249]">{f.finding_name}</span>
                    <RiskLevelBadge level={riskLevel(f.severity)} />
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {f.affected_asset?.asset_name} · {formatLocation(f.location, f.provider)}
                  </p>
                  {f.recommendation && (
                    <p className="mt-1 text-slate-700">
                      <span className="font-semibold text-blue-700">Fix: </span>
                      {f.recommendation}
                    </p>
                  )}
                </li>
              ))}
              {selectedFindings.length > 50 && (
                <li className="flex items-center gap-1.5 py-2 text-[11px] text-slate-500">
                  <AlertTriangle className="h-3.5 w-3.5" /> Showing 50 of {selectedFindings.length}. See CBOM Inventory for all.
                </li>
              )}
            </ul>
          )}
        </RevealSection>
      )}
    </div>
  )
}
