import { useState } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { ShieldAlert } from 'lucide-react'
import { CountUpNumber } from '../animations'

const SEVERITY_META = {
  critical: { name: 'Critical', color: '#e11d48', glow: 'rgba(225, 29, 72, 0.38)' },
  high: { name: 'High', color: '#f97316', glow: 'rgba(249, 115, 22, 0.35)' },
  medium: { name: 'Medium', color: '#4B43E9', glow: 'rgba(75, 67, 233, 0.4)' },
  low: { name: 'Low', color: '#E5A83C', glow: 'rgba(229, 168, 60, 0.38)' },
  informational: { name: 'Info', color: '#10b981', glow: 'rgba(16, 185, 129, 0.35)' },
  unknown: { name: 'Unknown', color: '#94a3b8', glow: 'rgba(148, 163, 184, 0.35)' },
}

/** severity_distribution rows from GET /dashboard/overview -> chart rows. */
function toChartRows(distribution = []) {
  return distribution
    .filter((row) => row.findings > 0)
    .map((row) => ({
      ...(SEVERITY_META[row.severity] || { name: row.severity, color: '#94a3b8', glow: 'transparent' }),
      value: row.pct ?? 0,
      findings: row.findings,
      assets: row.assets,
    }))
}

function CustomDonutTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null
  const item = payload[0].payload
  return (
    <div className="max-w-[215px] rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-xs shadow-[0_12px_30px_-8px_rgba(30,58,138,0.2)]">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B2249]">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          {item.name}
        </span>
        <span className="font-mono font-bold text-blue-700">
          {item.value}%
        </span>
      </div>
      <p className="mt-1 font-mono text-[11px] font-medium text-slate-700">
        {item.findings} findings · {item.assets} assets
      </p>
    </div>
  )
}

export default function QuantumRiskDonut({ distribution }) {
  const [activeIndex, setActiveIndex] = useState(null)
  const rows = toChartRows(distribution)
  const totalFindings = rows.reduce((sum, r) => sum + r.findings, 0)

  return (
    <div className="QuantumCyberSafe-card flex h-full flex-col rounded-2xl p-6 transition hover:border-blue-300">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-blue-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-600">
            <ShieldAlert className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#0B2249]">
              Finding Severity Distribution
            </h2>
            <p className="text-xs text-slate-500">
              {totalFindings.toLocaleString()} findings in the selected scan
            </p>
          </div>
        </div>
      </div>

      {/* Donut Chart + Center Label */}
      <div className="relative mt-4 h-[230px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={rows}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={64}
              outerRadius={92}
              paddingAngle={3}
              stroke="#0B0816"
              strokeWidth={2}
              onMouseEnter={(_, idx) => setActiveIndex(idx)}
              onMouseLeave={() => setActiveIndex(null)}
            >
              {rows.map((entry, idx) => (
                <Cell
                  key={entry.name}
                  fill={entry.color}
                  opacity={
                    activeIndex === null || activeIndex === idx ? 1 : 0.45
                  }
                  style={{
                    filter:
                      activeIndex === idx
                        ? `drop-shadow(0 4px 10px ${entry.glow})`
                        : 'none',
                    transition: 'opacity 180ms ease, filter 180ms ease',
                  }}
                />
              ))}
            </Pie>
            <Tooltip
              content={<CustomDonutTooltip />}
              wrapperStyle={{ zIndex: 30, outline: 'none' }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Callout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-2xl font-bold leading-none text-[#0B2249]">
            <CountUpNumber value={totalFindings} />
          </span>
          <span className="mt-1 text-[11px] font-medium tracking-wide text-slate-500">
            {rows.length ? 'Findings' : 'No findings'}
          </span>
        </div>
      </div>

      {/* 4-Tier Legend */}
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        {rows.map((item, idx) => (
          <div
            key={item.name}
            onMouseEnter={() => setActiveIndex(idx)}
            onMouseLeave={() => setActiveIndex(null)}
            className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs transition ${
              activeIndex === idx
                ? 'border-blue-300 bg-blue-50'
                : 'border-blue-100 bg-[#F8FAFF]'
            }`}
          >
            <span className="inline-flex items-center gap-2 font-medium text-slate-700">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              {item.name}
            </span>
            <span className="font-mono font-bold text-[#0B2249]">
              {item.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
