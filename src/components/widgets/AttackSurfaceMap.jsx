import { useState } from 'react'
import { Globe, ShieldAlert } from 'lucide-react'
import { ATTACK_SURFACE_HOTSPOTS } from '../../data/mockData'

const RISK_STYLES = {
  High: {
    dot: 'bg-rose-600',
    ping: 'bg-rose-500',
    ring: 'border-rose-300',
    glow: 'shadow-[0_0_12px_rgba(225,29,72,0.55)]',
    badge: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  Medium: {
    dot: 'bg-blue-600',
    ping: 'bg-blue-500',
    ring: 'border-blue-300',
    glow: 'shadow-[0_0_12px_rgba(37,99,235,0.5)]',
    badge: 'border-blue-200 bg-blue-50 text-blue-700',
  },
  Low: {
    dot: 'bg-sky-500',
    ping: 'bg-sky-400',
    ring: 'border-sky-200',
    glow: 'shadow-[0_0_12px_rgba(14,165,233,0.45)]',
    badge: 'border-sky-200 bg-sky-50 text-sky-700',
  },
}

const CONTINENT_PATHS = [
  'M72,72 L130,52 L215,50 L282,78 L302,102 L276,126 L262,150 L236,164 L214,194 L188,186 L166,166 L136,144 L108,118 L76,98 Z',
  'M305,34 L358,28 L374,56 L334,74 L302,62 Z',
  'M238,208 L286,214 L322,248 L308,298 L272,336 L252,334 L244,282 L226,242 Z',
  'M434,62 L496,52 L552,66 L562,98 L532,122 L496,128 L458,124 L434,104 Z',
  'M438,144 L518,138 L566,166 L580,218 L546,288 L508,308 L478,268 L466,220 L426,186 Z',
  'M562,56 L678,44 L798,58 L874,88 L852,138 L814,158 L774,196 L732,196 L692,202 L652,186 L618,164 L574,142 L552,102 Z',
  'M832,118 L848,112 L852,138 L830,148 Z',
  'M744,214 L782,212 L808,224 L762,232 Z',
  'M768,256 L844,252 L872,290 L848,324 L792,318 L762,292 Z',
]

export default function AttackSurfaceMap() {
  const [hoveredSpot, setHoveredSpot] = useState(null)

  const activeSpot = hoveredSpot ?? ATTACK_SURFACE_HOTSPOTS[0]

  return (
    <div className="QuantumCyberSafe-card flex h-full flex-col rounded-2xl p-6 transition hover:border-blue-300">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-blue-100 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-600">
            <Globe className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#0B2249]">
              Attack Surface Map
            </h2>
            <p className="text-xs text-slate-500">
              Global cryptographic exposure nodes across North America, Europe &amp; Asia
            </p>
          </div>
        </div>

        {/* Legend Pills */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-600" />
            High
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            Medium
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-sky-500" />
            Low
          </span>
        </div>
      </div>

      {/* Dotted / Vector Light-Blue World Map Container */}
      <div className="relative mt-4 flex-1 overflow-hidden rounded-xl border border-blue-100 bg-[#EFF6FF]">
        <div className="cosmic-grid-bg pointer-events-none absolute inset-0 opacity-70" />

        <div className="relative aspect-[960/360] w-full min-h-[245px]">
          <svg
            viewBox="0 0 960 360"
            className="h-full w-full"
            role="img"
            aria-label="Global Cryptographic Attack Surface World Map"
          >
            <defs>
              <pattern
                id="QuantumCyberSafeMapDots"
                width="8"
                height="8"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="2.5" cy="2.5" r="1.15" fill="rgba(37, 99, 235, 0.25)" />
              </pattern>
              <radialGradient id="mapGlowCenter" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="rgba(59, 130, 246, 0.1)" />
                <stop offset="100%" stopColor="rgba(239, 246, 255, 0)" />
              </radialGradient>
            </defs>

            <rect width="960" height="360" fill="url(#mapGlowCenter)" />

            <g stroke="rgba(37, 99, 235, 0.14)" strokeWidth="0.75" fill="none">
              <line x1="0" y1="90" x2="960" y2="90" strokeDasharray="3 5" />
              <line x1="0" y1="180" x2="960" y2="180" strokeDasharray="3 5" />
              <line x1="0" y1="270" x2="960" y2="270" strokeDasharray="3 5" />
              <line x1="240" y1="0" x2="240" y2="360" strokeDasharray="3 5" />
              <line x1="480" y1="0" x2="480" y2="360" strokeDasharray="3 5" />
              <line x1="720" y1="0" x2="720" y2="360" strokeDasharray="3 5" />
            </g>

            <g>
              {CONTINENT_PATHS.map((d, idx) => (
                <g key={idx}>
                  <path
                    d={d}
                    fill="#DBEAFE"
                    stroke="#60A5FA"
                    strokeWidth="1.15"
                    strokeLinejoin="round"
                  />
                  <path d={d} fill="url(#QuantumCyberSafeMapDots)" />
                </g>
              ))}
            </g>

            <g
              fill="none"
              stroke="rgba(37, 99, 235, 0.35)"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            >
              <path d="M258,132 Q380,68 505,108" />
              <path d="M505,108 Q660,72 822,132" />
              <path d="M505,108 Q600,158 682,174" />
            </g>
          </svg>

          {/* Interactive Pulsing Hotspot Markers Overlay */}
          {ATTACK_SURFACE_HOTSPOTS.map((spot) => {
            const style = RISK_STYLES[spot.riskLevel] ?? RISK_STYLES.Low
            const isHovered = hoveredSpot?.id === spot.id
            const leftPct = (spot.x / 960) * 100
            const topPct = (spot.y / 360) * 100
            const tooltipOnLeft = leftPct > 62
            const tooltipBelow = topPct < 48

            return (
              <div
                key={spot.id}
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                  isHovered ? 'z-40' : 'z-10'
                }`}
              >
                <button
                  type="button"
                  onMouseEnter={() => setHoveredSpot(spot)}
                  onMouseLeave={() => setHoveredSpot(null)}
                  onFocus={() => setHoveredSpot(spot)}
                  onBlur={() => setHoveredSpot(null)}
                  aria-label={`${spot.city} ${spot.ip} ${spot.protocol} risk score ${spot.riskScore}`}
                  className="group relative flex h-6 w-6 items-center justify-center focus:outline-none"
                >
                  <span
                    className={`absolute h-5 w-5 animate-ping rounded-full opacity-55 ${style.ping}`}
                  />
                  <span
                    className={`relative flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-white ${style.dot} ${style.glow} transition-transform duration-150 group-hover:scale-125`}
                  />
                </button>

                {isHovered && (
                  <div
                    role="tooltip"
                    className={`pointer-events-none absolute z-30 w-56 rounded-xl border border-blue-200 bg-white p-3 text-left text-xs shadow-[0_14px_32px_-8px_rgba(30,58,138,0.22)] ${
                      tooltipOnLeft ? 'right-4' : 'left-4'
                    } ${tooltipBelow ? 'top-4' : 'bottom-4'}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#0B2249]">
                        {spot.city}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${style.badge}`}
                      >
                        {spot.riskLevel}
                      </span>
                    </div>
                    <div className="mt-2 space-y-1 text-[11px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">Endpoint IP</span>
                        <span className="font-mono font-semibold text-blue-700">
                          {spot.ip}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">Protocol</span>
                        <span className="font-mono text-slate-800">
                          {spot.protocol}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">Risk Score</span>
                        <span className="font-mono font-bold text-[#0B2249]">
                          {spot.riskScore}/100
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Bottom Live Hotspot Strip */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2 text-[11px]">
        <div className="flex items-center gap-2 text-slate-600">
          <ShieldAlert className="h-3.5 w-3.5 text-blue-600" />
          <span>
            Active Focus:{' '}
            <strong className="text-[#0B2249]">{activeSpot.city}</strong> (
            <span className="font-mono font-semibold text-blue-700">
              {activeSpot.ip}
            </span>
            )
          </span>
        </div>
        <div className="font-mono text-slate-600">
          {activeSpot.protocol} &bull; Risk{' '}
          <span className="font-bold text-[#0B2249]">
            {activeSpot.riskScore}/100
          </span>
        </div>
      </div>
    </div>
  )
}
