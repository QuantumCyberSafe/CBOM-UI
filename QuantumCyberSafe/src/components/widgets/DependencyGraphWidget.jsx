import { useState } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ArrowRight, Network } from 'lucide-react'
import { dashboardApi } from '../../api/dashboard.api'
import { useApi } from '../../api/useApi'
import { LivePulseDot } from '../animations'
import { apiStateView } from '../apiState'

// Static legend for the three relation types the widget draws.
const LEGEND = [
  { label: 'Uses', color: '#2563eb', style: 'solid' },
  { label: 'Depends on', color: '#06b6d4', style: 'dashed' },
  { label: 'At Risk', color: '#ef4444', style: 'glow' },
]

const RELATION_STYLE = {
  Uses: {
    stroke: '#2563eb',
    dash: undefined,
  },
  'Depends on': {
    stroke: '#06b6d4',
    dash: '5 4',
  },
  'At Risk': {
    stroke: '#ef4444',
    dash: undefined,
  },
}

export default function DependencyGraphWidget() {
  const [activeNodeId, setActiveNodeId] = useState(null)
  const graphState = useApi(() => dashboardApi.getDependencyGraph(), [])
  const centerNode = graphState.data?.centerNode
  const nodes = graphState.data?.nodes || []
  const legend = LEGEND
  const stateView = apiStateView(graphState, {
    title: 'the dependency graph',
    compact: true,
    isEmpty: (d) => !d?.centerNode,
    emptyText: 'No cryptographic dependencies have been mapped yet.',
  })

  const inspectedNode =
    nodes.find((n) => n.id === activeNodeId) ?? centerNode

  return (
    <div className="QuantumCyberSafe-card flex h-full flex-col rounded-2xl p-6 transition hover:border-blue-300">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-blue-100 pb-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-600">
            <Network className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate font-display text-sm font-bold text-[#0B2249] sm:text-base">
              Cryptographic Dependency Graph
            </h2>
            <LivePulseDot tone="rose" size="h-1.5 w-1.5" className="hidden sm:inline-flex" />
            <p className="truncate text-xs text-slate-500">
              {centerNode ? `Blast-radius links around ${centerNode.sublabel || centerNode.label}` : 'Blast-radius links'}
            </p>
          </div>
        </div>

        <Link
          to="/dependency-graph"
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-gradient-to-r from-[#4B43E9] to-[#6D66FF] px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:brightness-110"
        >
          <span>Explore Graph</span>
          <ArrowRight className="h-3 w-3 text-[#E5A83C]" />
        </Link>
      </div>

      {/* Interactive SVG Node-Link Diagram */}
      {stateView ? <div className="mt-4 flex-1">{stateView}</div> : (
        <div className="relative mt-4 flex-1 overflow-hidden rounded-xl border border-[#4B43E9]/35 bg-[#080512] p-2">
          <div className="cosmic-grid-bg pointer-events-none absolute inset-0 opacity-70" />

          <svg
            viewBox="0 0 400 290"
            className="relative h-[235px] w-full"
            role="img"
            aria-label="Cryptographic Dependency Graph centered on RSA"
          >
            <defs>
              <radialGradient id="rsaNodeGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(239, 68, 68, 0.25)" />
                <stop offset="100%" stopColor="rgba(239, 68, 68, 0)" />
              </radialGradient>
            </defs>

            {/* Ambient glow + pulse ring behind central RSA node */}
            <circle
              cx={centerNode.x}
              cy={centerNode.y}
              r="56"
              fill="url(#rsaNodeGlow)"
            />
            <motion.circle
              cx={centerNode.x}
              cy={centerNode.y}
              r="26"
              fill="none"
              stroke="#EF4444"
              strokeWidth="1.4"
              animate={{ scale: [1, 1.85], opacity: [0.65, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
              style={{ transformOrigin: `${centerNode.x}px ${centerNode.y}px` }}
            />

            {/* Connecting Edges */}
            {nodes.map((node) => {
              const rel = RELATION_STYLE[node.relation] ?? RELATION_STYLE.Uses
              const isHighlighted =
                activeNodeId === null ||
                activeNodeId === node.id ||
                activeNodeId === centerNode.id

              return (
                <g key={`edge-${node.id}`}>
                  <line
                    x1={node.x}
                    y1={node.y}
                    x2={centerNode.x}
                    y2={centerNode.y}
                    stroke={rel.stroke}
                    strokeWidth={isHighlighted ? 2.1 : 1.2}
                    strokeDasharray={rel.dash}
                    strokeOpacity={isHighlighted ? 0.9 : 0.25}
                  />
                  <g
                    transform={`translate(${(node.x + centerNode.x) / 2}, ${
                      (node.y + centerNode.y) / 2
                    })`}
                    opacity={isHighlighted ? 1 : 0.35}
                  >
                    <rect
                      x="-28"
                      y="-9"
                      width="56"
                      height="18"
                      rx="9"
                      fill="#120E24"
                      stroke={rel.stroke}
                      strokeOpacity="0.8"
                      strokeWidth="1"
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#E2E8F0"
                      fontSize="8.5"
                      fontFamily="Inter, sans-serif"
                      fontWeight="600"
                    >
                      {node.relation}
                    </text>
                  </g>
                </g>
              )
            })}

            {/* Surrounding Nodes */}
            {nodes.map((node, idx) => {
              const isActive = activeNodeId === node.id
              const rel = RELATION_STYLE[node.relation] ?? RELATION_STYLE.Uses
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onMouseEnter={() => setActiveNodeId(node.id)}
                  onMouseLeave={() => setActiveNodeId(null)}
                  onClick={() =>
                    setActiveNodeId((prev) =>
                      prev === node.id ? null : node.id
                    )
                  }
                  className="cursor-pointer"
                >
                  <motion.g
                    initial={{ opacity: 0, scale: 0.75 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20, delay: idx * 0.05 }}
                  >
                  <rect
                    x="-58"
                    y="-22"
                    width="116"
                    height="44"
                    rx="12"
                    fill="#0D0A1B"
                    stroke={isActive ? '#E5A83C' : rel.stroke}
                    strokeOpacity={isActive ? 1 : 0.72}
                    strokeWidth={isActive ? 2 : 1.25}
                  />
                  <text
                    y="-3"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="10.5"
                    fontFamily="Inter, sans-serif"
                    fontWeight="700"
                  >
                    {node.label}
                  </text>
                  <text
                    y="11"
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="8.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.protocol}
                  </text>
                  </motion.g>
                </g>
              )
            })}

            {/* Central Critical Warning "RSA" Node */}
            <g
              transform={`translate(${centerNode.x}, ${centerNode.y})`}
              onMouseEnter={() => setActiveNodeId(centerNode.id)}
              onMouseLeave={() => setActiveNodeId(null)}
              className="cursor-pointer"
            >
              <circle
                r="30"
                fill="#dc2626"
                stroke="#fecdd3"
                strokeWidth="2.5"
              />
              <text
                y="-2"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="13"
                fontFamily="Space Grotesk, sans-serif"
                fontWeight="700"
              >
                {centerNode.label}
              </text>
              <text
                y="12"
                textAnchor="middle"
                fill="#fee2e2"
                fontSize="7.5"
                fontFamily="JetBrains Mono, monospace"
              >
                {centerNode.variant === 'danger' ? 'AT RISK' : String(centerNode.status).toUpperCase()}
              </text>
            </g>
          </svg>

          {/* Live Inspected Node Bar */}
          <div className="relative mt-1 flex items-center justify-between rounded-lg border border-blue-100 bg-white px-3 py-1.5 text-[11px]">
            <span className="font-semibold text-[#0B2249]">
              {inspectedNode.label}
            </span>
            <span className="font-mono font-medium text-blue-700">
              {inspectedNode.protocol || inspectedNode.sublabel}
            </span>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-slate-600">
        {legend.map((item) => (
          <div key={item.label} className="inline-flex items-center gap-1.5">
            <span
              className={`inline-block h-0.5 w-4 ${
                item.style === 'dashed' ? 'border-t-2 border-dashed' : ''
              }`}
              style={
                item.style === 'dashed'
                  ? { borderColor: item.color }
                  : { backgroundColor: item.color }
              }
            />
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
