import { useMemo, useState } from 'react'
import { ArrowLeft, Filter, Network, ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buildGraph, loadScanData, providerName } from '../api/analytics'
import { classification, formatDateTime, formatLocation, riskLevel, titleCase } from '../api/format'
import { useApi } from '../api/useApi'
import { RevealSection } from '../components/animations'
import { ClassificationBadge, RiskLevelBadge } from '../components/CryptoBadges'
import { scanStateView } from '../components/scanState'

const MAX_ASSETS = 60
const TIERS = ['Provider', 'Service', 'Asset', 'Algorithm']
const COL_X = [70, 270, 500, 750]
const ROW_H = 30
const NODE_W = [120, 170, 210, 150]
const NODE_H = 22

const NODE_STYLE = {
  risk: { fill: '#fef2f2', stroke: '#ef4444', text: '#991b1b' },
  safe: { fill: '#ecfdf5', stroke: '#10b981', text: '#065f46' },
  neutral: { fill: '#ffffff', stroke: '#2563eb', text: '#0b2249' },
}

function nodeStyle(node) {
  if (node.atRisk) return NODE_STYLE.risk
  if (node.tier === 3 && node.classification === 'post_quantum') return NODE_STYLE.safe
  return NODE_STYLE.neutral
}

function truncate(s, n) {
  const str = String(s ?? '')
  return str.length > n ? `${str.slice(0, n - 1)}…` : str
}

export default function DependencyGraph() {
  const state = useApi(loadScanData, [])
  const [provider, setProvider] = useState('')
  const [atRiskOnly, setAtRiskOnly] = useState(false)
  const [selectedId, setSelectedId] = useState(null)

  const assets = state.data?.assets
  const findings = state.data?.findings
  const providers = useMemo(() => [...new Set((assets || []).map((a) => a.provider))].sort(), [assets])

  const graph = useMemo(
    () => (assets ? buildGraph(assets, findings, { provider, atRiskOnly, maxAssets: MAX_ASSETS }) : null),
    [assets, findings, provider, atRiskOnly]
  )

  // deterministic layered layout: one column per tier, rows in insertion order
  const layout = useMemo(() => {
    if (!graph) return { pos: new Map(), height: 200 }
    const cols = [[], [], [], []]
    for (const n of graph.nodes) cols[n.tier].push(n)
    const rows = Math.max(1, ...cols.map((c) => c.length))
    const height = rows * ROW_H + 40
    const pos = new Map()
    cols.forEach((col, tier) => {
      const offset = (height - col.length * ROW_H) / 2
      col.forEach((n, i) => pos.set(n.id, { x: COL_X[tier], y: offset + i * ROW_H + ROW_H / 2 }))
    })
    return { pos, height }
  }, [graph])

  const stateView = scanStateView(state)
  if (stateView) return stateView

  const selected = graph.nodes.find((n) => n.id === selectedId) || graph.nodes.find((n) => n.atRisk) || graph.nodes[0]
  const related = graph.edges.filter((e) => e.from === selected?.id || e.to === selected?.id)
  const labelOf = (id) => graph.nodes.find((n) => n.id === id)?.label ?? id
  const assetFindings = selected?.asset
    ? findings.filter((f) => f.affected_asset?.asset_id === selected.asset.asset_id && f.severity !== 'informational')
    : []

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
            <span>Discovery</span>
            <span className="h-1 w-1 rounded-full bg-blue-600" />
            <span>Full Topology</span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
              <Network className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2249] sm:text-3xl">
              Cryptographic Dependency Graph
            </h1>
          </div>
          <p className="max-w-2xl text-sm text-slate-600">
            Provider → service → asset → algorithm, built from scan{' '}
            <span className="font-semibold text-[#0B2249]">{state.data.overview.scan.name || state.data.overview.scan.id}</span>{' '}
            ({formatDateTime(state.data.overview.scan.finished_at)}). Red marks assets that are quantum vulnerable or have
            high/critical findings, and everything that depends on them.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white p-1 shadow-sm">
            <Filter className="ml-2 h-3.5 w-3.5 text-blue-600" />
            {['', ...providers].map((p) => (
              <button
                key={p || 'all'}
                type="button"
                onClick={() => setProvider(p)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  provider === p ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-blue-700'
                }`}
              >
                {p ? providerName(p) : 'All'}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-[#0B2249]">
            <input type="checkbox" checked={atRiskOnly} onChange={(e) => setAtRiskOnly(e.target.checked)} />
            At risk only
          </label>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B2249] transition hover:bg-blue-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Overview
          </Link>
        </div>
      </div>

      {graph.totalAssets > graph.shownAssets && (
        <p className="text-xs text-slate-500">
          Showing the {graph.shownAssets} highest-risk of {graph.totalAssets} matching assets. Filter by provider to see the
          rest.
        </p>
      )}

      {/* Main Graph Canvas + Inspector */}
      <RevealSection as="div" className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="QuantumCyberSafe-card relative overflow-hidden rounded-2xl bg-[#F8FBFF] p-4 xl:col-span-9">
          <div className="cosmic-grid-bg pointer-events-none absolute inset-0 opacity-75" />
          {graph.nodes.length === 0 ? (
            <p className="relative py-20 text-center text-sm text-slate-500">No assets match these filters.</p>
          ) : (
            <div className="relative max-h-[640px] overflow-auto">
              <svg
                viewBox={`0 0 860 ${layout.height}`}
                className="w-full min-w-[760px]"
                style={{ height: Math.max(320, layout.height * 0.9) }}
                role="img"
                aria-label="Cryptographic dependency graph"
              >
                {TIERS.map((t, i) => (
                  <text key={t} x={COL_X[i]} y={14} textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748b">
                    {t.toUpperCase()}
                  </text>
                ))}
                {graph.edges.map((e) => {
                  const a = layout.pos.get(e.from)
                  const b = layout.pos.get(e.to)
                  if (!a || !b) return null
                  const fromTier = graph.nodes.find((n) => n.id === e.from)?.tier ?? 0
                  const x1 = a.x + NODE_W[fromTier] / 2
                  const x2 = b.x - NODE_W[fromTier + 1] / 2
                  const isRelated = selected && (e.from === selected.id || e.to === selected.id)
                  const mid = (x1 + x2) / 2
                  return (
                    <path
                      key={`${e.from}->${e.to}`}
                      d={`M${x1},${a.y} C${mid},${a.y} ${mid},${b.y} ${x2},${b.y}`}
                      fill="none"
                      stroke={e.atRisk ? '#ef4444' : '#2563eb'}
                      strokeWidth={isRelated ? 2.2 : 1}
                      strokeOpacity={isRelated ? 0.95 : 0.3}
                    />
                  )
                })}
                {graph.nodes.map((n) => {
                  const p = layout.pos.get(n.id)
                  const st = nodeStyle(n)
                  const w = NODE_W[n.tier]
                  const isSel = selected?.id === n.id
                  return (
                    <g key={n.id} transform={`translate(${p.x}, ${p.y})`} onClick={() => setSelectedId(n.id)} className="cursor-pointer">
                      <title>{n.label}</title>
                      <rect
                        x={-w / 2}
                        y={-NODE_H / 2}
                        width={w}
                        height={NODE_H}
                        rx="8"
                        fill={st.fill}
                        stroke={isSel ? '#1d4ed8' : st.stroke}
                        strokeWidth={isSel ? 2.4 : 1.2}
                      />
                      <text textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="600" fill={st.text}>
                        {truncate(n.label, Math.floor(w / 6.2))}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>
          )}
        </div>

        <aside className="QuantumCyberSafe-card rounded-2xl p-5 xl:col-span-3">
          <div className="flex items-center gap-2 border-b border-blue-100 pb-3">
            <ShieldAlert className="h-4 w-4 text-blue-600" />
            <h2 className="font-display text-base font-bold text-[#0B2249]">Node Details</h2>
          </div>

          {selected ? (
            <div className="mt-4 space-y-4">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-600">{selected.kind}</span>
                <h3 className="mt-1 break-all font-display text-base font-bold text-[#0B2249]">{selected.label}</h3>
                <p className={`mt-1 text-xs font-semibold ${selected.atRisk ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {selected.atRisk ? 'At risk' : 'No quantum or high-severity exposure observed'}
                </p>
              </div>

              {selected.asset && (
                <div className="space-y-2 rounded-xl border border-blue-100 bg-[#F8FAFF] p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Classification</span>
                    <ClassificationBadge {...classification(selected.asset.quantum_classification)} />
                  </div>
                  {[
                    ['Algorithm', selected.asset.algorithm || '—'],
                    ['Exposure', titleCase(selected.asset.exposure || 'unknown')],
                    ['Location', formatLocation(selected.asset.location, selected.asset.provider)],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-start justify-between gap-2">
                      <span className="shrink-0 text-slate-500">{k}</span>
                      <span className="break-all text-right font-mono text-[#0B2249]">{v}</span>
                    </div>
                  ))}
                  {selected.worstSeverity && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Worst finding</span>
                      <RiskLevelBadge level={riskLevel(selected.worstSeverity)} />
                    </div>
                  )}
                </div>
              )}

              {selected.kind === 'Algorithm' && (
                <div className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-3 text-xs">
                  <ClassificationBadge {...classification(selected.classification)} />
                  <p className="mt-2 text-slate-600">Used by {selected.count} asset(s) in this view.</p>
                </div>
              )}

              {assetFindings.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Findings</p>
                  {assetFindings.slice(0, 5).map((f) => (
                    <div key={f.finding_id} className="rounded-lg border border-blue-100 bg-[#F8FAFF] px-3 py-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#0B2249]">{f.finding_name}</span>
                        <RiskLevelBadge level={riskLevel(f.severity)} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Connections ({related.length})
                </p>
                {related.slice(0, 12).map((e) => (
                  <div
                    key={`${e.from}->${e.to}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-blue-100 bg-[#F8FAFF] px-3 py-2 text-xs"
                  >
                    <span className="truncate text-slate-700">
                      {e.from === selected.id ? `→ ${labelOf(e.to)}` : `← ${labelOf(e.from)}`}
                    </span>
                    {e.atRisk && <span className="shrink-0 font-semibold text-rose-600">At risk</span>}
                  </div>
                ))}
                {related.length > 12 && <p className="text-[11px] text-slate-500">…and {related.length - 12} more</p>}
              </div>
            </div>
          ) : null}
        </aside>
      </RevealSection>
    </div>
  )
}
