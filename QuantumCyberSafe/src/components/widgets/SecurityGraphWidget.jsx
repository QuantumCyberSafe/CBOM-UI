import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import {
  Check,
  ChevronDown,
  Maximize2,
  Minimize2,
  Network,
  Pencil,
  Play,
  RotateCcw,
  Table2,
} from 'lucide-react'
import { LivePulseDot, SlidingTabPill, TactileButton } from '../animations'

const CVE_NODES = [
  { id: 'cve-1', label: 'CVE-2021-36222', severity: 'Critical', pkg: 'krb5-libs', asset: 'Amazon ECR Image' },
  { id: 'cve-2', label: 'CVE-2021-3711', severity: 'Critical', pkg: 'openssl', asset: 'Amazon ECR Image' },
  { id: 'cve-3', label: 'CVE-2020-49303', severity: 'High', pkg: 'libcrypto', asset: 'AWS ECR Image' },
  { id: 'cve-4', label: 'CVE-2024-30900', severity: 'Critical', pkg: 'xz-utils', asset: 'Kubernetes Pod' },
  { id: 'cve-5', label: 'CVE-2023-44487', severity: 'High', pkg: 'nghttp2', asset: 'API Gateway' },
  { id: 'cve-6', label: 'CVE-2022-3602', severity: 'High', pkg: 'openssl-3', asset: 'Domain Controller' },
  { id: 'cve-7', label: 'CVE-2023-38545', severity: 'Critical', pkg: 'libcurl', asset: 'Kubernetes Pod' },
  { id: 'cve-8', label: 'CVE-2021-44228', severity: 'Critical', pkg: 'log4j-core', asset: 'API Gateway' },
  { id: 'cve-9', label: 'CVE-2024-21626', severity: 'High', pkg: 'runc', asset: 'Amazon ECR Image' },
]

const INITIAL_NODES = [
  {
    id: 'k8s-pod',
    label: 'Kubernetes Pod',
    category: 'Compute',
    severity: 'High',
    x: 88,
    y: 44,
    tone: 'indigo',
    detail: 'eks-prod-cluster / auth-pod-7f9b',
  },
  {
    id: 'iam-role',
    label: 'IAM Identity',
    category: 'Identity',
    severity: 'Medium',
    x: 192,
    y: 42,
    tone: 'violet',
    detail: 'Role: EKSWorkerNodeRole',
  },
  {
    id: 'ecr-central',
    label: 'Amazon ECR Image',
    category: 'Container',
    severity: 'Critical',
    x: 292,
    y: 48,
    tone: 'purple',
    detail: 'prod-auth-api:v4.12 (sha256:9f2a...)',
  },
  {
    id: 'api-gw',
    label: 'API Gateway',
    category: 'Network',
    severity: 'High',
    x: 392,
    y: 54,
    tone: 'teal',
    detail: 'api-gateway.prod.internal:443',
  },
  {
    id: 'aws-ecr',
    label: 'AWS ECR Image',
    category: 'Registry',
    severity: 'Critical',
    x: 56,
    y: 126,
    tone: 'rose',
    detail: '849201948210.dkr.ecr.us-east-1',
  },
  {
    id: 'domain-ctrl',
    label: 'Domain Controller',
    category: 'Identity',
    severity: 'High',
    x: 112,
    y: 196,
    tone: 'blue',
    detail: 'dc01.corp.internal (Kerberos / TLS)',
  },
  {
    id: 'kms-key',
    label: 'KMS Key Ring',
    category: 'Crypto',
    severity: 'Medium',
    x: 78,
    y: 256,
    tone: 'orange',
    detail: 'alias/QuantumCyberSafe-prod-rsa2048',
  },
  {
    id: 'data-findings-top',
    label: 'Data Findings',
    category: 'Data',
    severity: 'Low',
    x: 416,
    y: 138,
    tone: 'emerald',
    detail: 'Secrets & TLS Keystore Exposure Check',
  },
  {
    id: 'data-findings-bottom',
    label: 'Data Findings',
    category: 'Data',
    severity: 'Low',
    x: 396,
    y: 248,
    tone: 'emerald',
    detail: 'S3 Audit Bucket Encryption Verified',
  },
]

const NODE_EDGES = [
  { from: 'k8s-pod', to: 'iam-role', color: '#94A3B8' },
  { from: 'iam-role', to: 'ecr-central', color: '#94A3B8' },
  { from: 'ecr-central', to: 'api-gw', color: '#94A3B8' },
  { from: 'k8s-pod', to: 'aws-ecr', color: '#94A3B8' },
  { from: 'aws-ecr', to: 'domain-ctrl', color: '#60A5FA' },
  { from: 'domain-ctrl', to: 'kms-key', color: '#F59E0B' },
  { from: 'api-gw', to: 'data-findings-top', color: '#34D399' },
  { from: 'data-findings-top', to: 'data-findings-bottom', color: '#10B981' },
]

const CLUSTER_LINKS = [
  { nodeId: 'ecr-central', anchor: [282, 96], collapsedAnchor: [282, 134], color: '#BE123C' },
  { nodeId: 'aws-ecr', anchor: [180, 146], collapsedAnchor: [224, 152], color: '#94A3B8' },
  { nodeId: 'domain-ctrl', anchor: [180, 192], collapsedAnchor: [224, 162], color: '#60A5FA' },
  { nodeId: 'api-gw', anchor: [384, 128], collapsedAnchor: [340, 148], color: '#94A3B8' },
  { nodeId: 'data-findings-bottom', anchor: [364, 222], collapsedAnchor: [324, 170], color: '#34D399' },
]

const NODE_TONE_STYLES = {
  purple: { ring: '#9333EA', fill: '#1B102E', dot: '#C084FC', text: '#E9D5FF' },
  indigo: { ring: '#4B43E9', fill: '#14112E', dot: '#818CF8', text: '#C7D2FE' },
  violet: { ring: '#8B5CF6', fill: '#191230', dot: '#A78BFA', text: '#DDD6FE' },
  blue: { ring: '#3B82F6', fill: '#0F1930', dot: '#60A5FA', text: '#BFDBFE' },
  teal: { ring: '#14B8A6', fill: '#0D2224', dot: '#2DD4BF', text: '#99F6E4' },
  emerald: { ring: '#10B981', fill: '#0C241B', dot: '#34D399', text: '#A7F3D0' },
  rose: { ring: '#F43F5E', fill: '#280E1A', dot: '#FB7185', text: '#FECDD3' },
  orange: { ring: '#E5A83C', fill: '#261B0A', dot: '#F3C066', text: '#FDE68A' },
}

const QUERY_PRESETS = [
  { label: 'All', value: '' },
  { label: 'Critical', value: 'Critical' },
  { label: 'ECR & K8s', value: 'ECR' },
  { label: 'Data Findings', value: 'Data Findings' },
]

function renderElasticPath(from, to) {
  const [x1, y1] = from
  const [x2, y2] = to
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  const dx = x2 - x1
  const dy = y2 - y1
  const cx = mx - dy * 0.07
  const cy = my + dx * 0.07
  return `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`
}

function matchesFilter(filterTerm, fields) {
  const q = filterTerm.trim().toLowerCase()
  if (!q) return true
  return fields.some((f) => String(f).toLowerCase().includes(q))
}

function downloadBlob(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

function SecurityGraphCanvas({
  nodes,
  onMoveNode,
  collapsed,
  onToggleCollapse,
  selectedItem,
  onSelectItem,
  filterTerm,
  expanded,
  onToggleExpand,
  svgRef,
}) {
  const [draggingId, setDraggingId] = useState(null)
  const [hoveredId, setHoveredId] = useState(null)
  const localSvgRef = useRef(null)
  const activeSvgRef = svgRef ?? localSvgRef

  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]))
  const activeFocusId = hoveredId ?? selectedItem?.id

  const toSvgCoords = (clientX, clientY) => {
    const svg = activeSvgRef.current
    if (!svg) return null
    const rect = svg.getBoundingClientRect()
    if (!rect.width || !rect.height) return null
    const x = Math.max(36, Math.min(424, ((clientX - rect.left) / rect.width) * 460))
    const y = Math.max(24, Math.min(266, ((clientY - rect.top) / rect.height) * 290))
    return { x, y }
  }

  const handlePointerMove = (e) => {
    if (!draggingId) return
    const pt = toSvgCoords(e.clientX, e.clientY)
    if (pt) onMoveNode(draggingId, pt.x, pt.y)
  }

  const stopDrag = () => setDraggingId(null)

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-[#4B43E9]/35 bg-[#080512] select-none ${
        expanded ? 'h-[500px]' : 'h-[276px]'
      }`}
      style={{
        backgroundColor: '#080512',
        backgroundImage: 'radial-gradient(circle, rgba(75, 67, 233, 0.35) 1px, transparent 1px)',
        backgroundSize: '14px 14px',
      }}
    >
      <svg
        ref={activeSvgRef}
        viewBox="0 0 460 290"
        className="h-full w-full"
        onPointerMove={handlePointerMove}
        onPointerUp={stopDrag}
        onPointerLeave={stopDrag}
        role="img"
        aria-label="Force-directed Security Graph centered on Amazon ECR Image and CVE cluster"
      >
        <defs>
          <filter
            id="sgNodeShadow"
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
          >
            <feDropShadow
              dx="0"
              dy="1.5"
              stdDeviation="1.6"
              floodColor="#0F172A"
              floodOpacity="0.09"
            />
          </filter>
        </defs>

        {/* Elastic Force-Directed Node-to-Node Lines */}
        <g fill="none">
          {NODE_EDGES.map((edge, idx) => {
            const fromNode = nodeMap[edge.from]
            const toNode = nodeMap[edge.to]
            if (!fromNode || !toNode) return null
            const highlighted =
              activeFocusId === edge.from || activeFocusId === edge.to
            return (
              <path
                key={idx}
                d={renderElasticPath([fromNode.x, fromNode.y], [toNode.x, toNode.y])}
                stroke={highlighted ? '#2563EB' : edge.color}
                strokeWidth={highlighted ? 1.8 : 1.15}
                opacity={activeFocusId && !highlighted ? 0.35 : 0.9}
              />
            )
          })}

          {CLUSTER_LINKS.map((link, idx) => {
            const node = nodeMap[link.nodeId]
            if (!node) return null
            const anchor = collapsed ? link.collapsedAnchor : link.anchor
            const highlighted = activeFocusId === link.nodeId
            return (
              <path
                key={`cl-${idx}`}
                d={renderElasticPath([node.x, node.y], anchor)}
                stroke={highlighted ? '#BE123C' : link.color}
                strokeWidth={highlighted ? 1.8 : 1.15}
                opacity={activeFocusId && !highlighted ? 0.35 : 0.9}
              />
            )
          })}
        </g>

        {/* Central Highlighted Maroon Container Box (3x3 CVE Grid) */}
        {!collapsed ? (
          <g>
            <rect
              x="180"
              y="96"
              width="204"
              height="126"
              rx="6"
              fill="rgba(76, 5, 25, 0.65)"
              stroke="#E11D48"
              strokeWidth="1.6"
              filter="url(#sgNodeShadow)"
            />

            {/* Floating "Click to collapse" pill */}
            <g
              onClick={onToggleCollapse}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onToggleCollapse()
              }}
            >
              <rect
                x="236"
                y="86"
                width="92"
                height="17"
                rx="8.5"
                fill="#1D0B16"
                stroke="#E11D48"
                strokeWidth="1"
              />
              <text
                x="282"
                y="97.2"
                textAnchor="middle"
                fontSize="8.2"
                fontWeight="700"
                fill="#FDA4AF"
              >
                Click to collapse
              </text>
            </g>

            {/* 3x3 Grid of Red CVE Vulnerability Threat Nodes */}
            {CVE_NODES.map((cve, idx) => {
              const col = idx % 3
              const row = Math.floor(idx / 3)
              const cx = 216 + col * 66
              const cy = 120 + row * 37
              const isSelected = selectedItem?.id === cve.id
              const isMatched = matchesFilter(filterTerm, [
                cve.label,
                cve.severity,
                cve.pkg,
                cve.asset,
              ])

              return (
                <motion.g
                  key={cve.id}
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: isMatched ? 1 : 0.25 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20, delay: idx * 0.03 }}
                  style={{ transformOrigin: `${cx}px ${cy}px` }}
                  onClick={() =>
                    onSelectItem({
                      id: cve.id,
                      title: cve.label,
                      meta: `${cve.severity} • ${cve.pkg} (${cve.asset})`,
                    })
                  }
                  onMouseEnter={() => setHoveredId(cve.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className="cursor-pointer"
                >
                  {cve.severity === 'Critical' && isMatched && (
                    <motion.circle
                      cx={cx}
                      cy={cy}
                      r={9}
                      fill="none"
                      stroke="#F43F5E"
                      strokeWidth="1.2"
                      animate={{ scale: [1, 1.85], opacity: [0.7, 0] }}
                      transition={{ duration: 1.9, repeat: Infinity, ease: 'easeOut', delay: idx * 0.15 }}
                      style={{ transformOrigin: `${cx}px ${cy}px` }}
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 10.5 : 8.5}
                    fill="#B91C1C"
                    stroke={isSelected ? '#E5A83C' : '#FFFFFF'}
                    strokeWidth={isSelected ? 1.8 : 1.3}
                  />
                  <path
                    d={`M ${cx} ${cy - 3.8} L ${cx + 3.4} ${cy + 2.8} L ${cx - 3.4} ${cy + 2.8} Z`}
                    fill="#FFFFFF"
                  />
                  <rect
                    x={cx - 31}
                    y={cy + 9.5}
                    width="62"
                    height="12"
                    rx="3"
                    fill="#190813"
                    stroke="#E11D48"
                    strokeWidth="0.75"
                  />
                  <text
                    x={cx}
                    y={cy + 18}
                    textAnchor="middle"
                    fontSize="6.7"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                    fontWeight="700"
                    fill="#FECDD3"
                  >
                    {cve.label}
                  </text>
                </motion.g>
              )
            })}
          </g>
        ) : (
          <g
            onClick={onToggleCollapse}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onToggleCollapse()
            }}
          >
            <rect
              x="224"
              y="134"
              width="116"
              height="38"
              rx="8"
              fill="#280918"
              stroke="#E11D48"
              strokeWidth="1.6"
              filter="url(#sgNodeShadow)"
            />
            <text
              x="282"
              y="150"
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill="#FECDD3"
            >
              9 CVEs Collapsed
            </text>
            <text
              x="282"
              y="163"
              textAnchor="middle"
              fontSize="7.8"
              fontWeight="600"
              fill="#FDA4AF"
            >
              Click to expand
            </text>
          </g>
        )}

        {/* Draggable Outward-Spreading Anti-Gravity Floating Nodes */}
        {nodes.map((node) => {
          const style = NODE_TONE_STYLES[node.tone] ?? NODE_TONE_STYLES.blue
          const isSelected = selectedItem?.id === node.id
          const isCentral = node.id === 'ecr-central'
          const radius = isCentral ? 12 : 10
          const isMatched = matchesFilter(filterTerm, [
            node.label,
            node.category,
            node.severity,
            node.detail,
          ])
          const labelWidth = Math.max(58, node.label.length * 4.5 + 10)

          return (
            <motion.g
              key={node.id}
              initial={{ scale: 0.72, opacity: 0 }}
              animate={{ scale: 1, opacity: isMatched ? 1 : 0.25 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              style={{ transformOrigin: `${node.x}px ${node.y}px` }}
              onPointerDown={(e) => {
                e.stopPropagation()
                setDraggingId(node.id)
                onSelectItem({
                  id: node.id,
                  title: node.label,
                  meta: `${node.category} • ${node.detail}`,
                })
              }}
              onMouseEnter={() => setHoveredId(node.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={draggingId === node.id ? 'cursor-grabbing' : 'cursor-grab'}
            >
              {isCentral && (
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r={radius + 2}
                  fill="none"
                  stroke={style.ring}
                  strokeWidth="1.2"
                  animate={{ scale: [1, 1.8], opacity: [0.7, 0] }}
                  transition={{ duration: 2.1, repeat: Infinity, ease: 'easeOut' }}
                  style={{ transformOrigin: `${node.x}px ${node.y}px` }}
                />
              )}
              <circle
                cx={node.x}
                cy={node.y}
                r={radius + (isSelected ? 2 : 0)}
                fill={style.fill}
                stroke={isSelected ? '#E5A83C' : style.ring}
                strokeWidth={isSelected ? 2.2 : 1.6}
                filter="url(#sgNodeShadow)"
              />
              <circle cx={node.x} cy={node.y} r="3.8" fill={style.dot} />
              <rect
                x={node.x - labelWidth / 2}
                y={node.y + radius + 3}
                width={labelWidth}
                height="13"
                rx="3.5"
                fill="rgba(12, 9, 24, 0.94)"
                stroke="rgba(124, 117, 255, 0.45)"
                strokeWidth="0.7"
              />
              <text
                x={node.x}
                y={node.y + radius + 12}
                textAnchor="middle"
                fontSize="7.4"
                fontWeight="700"
                fill={style.text}
              >
                {node.label}
              </text>
            </motion.g>
          )
        })}
      </svg>

      {/* Bottom-left Expand / Fullscreen Button */}
      <button
        type="button"
        onClick={onToggleExpand}
        aria-label={expanded ? 'Exit expanded graph' : 'Expand security graph'}
        title={expanded ? 'Exit expanded graph' : 'Expand security graph'}
        className="absolute bottom-2.5 left-2.5 flex h-6 w-6 items-center justify-center rounded border border-slate-200 bg-white/95 text-slate-600 shadow-sm transition hover:border-blue-300 hover:text-[#0B2249]"
      >
        {expanded ? (
          <Minimize2 className="h-3.5 w-3.5" />
        ) : (
          <Maximize2 className="h-3.5 w-3.5" />
        )}
      </button>

      {/* Subtle hint or selected node inspector */}
      {selectedItem ? (
        <div className="absolute bottom-2.5 left-11 right-2.5 flex items-center justify-between gap-2 rounded-lg border border-blue-200 bg-white/95 px-2.5 py-1 text-[10.5px] shadow-sm backdrop-blur">
          <div className="truncate">
            <span className="font-bold text-[#0B2249]">
              {selectedItem.title}
            </span>{' '}
            <span className="text-slate-500">— {selectedItem.meta}</span>
          </div>
          <button
            type="button"
            onClick={() => onSelectItem(null)}
            className="shrink-0 font-semibold text-blue-600 hover:text-blue-800"
          >
            Clear
          </button>
        </div>
      ) : (
        <div className="pointer-events-none absolute bottom-2.5 right-2.5 rounded bg-white/85 px-2 py-0.5 text-[9.5px] font-medium text-slate-400">
          Drag nodes or click CVEs to inspect
        </div>
      )}
    </div>
  )
}

export default function SecurityGraphWidget() {
  const [nodes, setNodes] = useState(INITIAL_NODES)
  const [viewMode, setViewMode] = useState('graph')
  const [collapsed, setCollapsed] = useState(false)
  const [editingQuery, setEditingQuery] = useState(false)
  const [filterTerm, setFilterTerm] = useState('')
  const [saveMenuOpen, setSaveMenuOpen] = useState(false)
  const [statusNotice, setStatusNotice] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)
  const [searching, setSearching] = useState(false)
  const [fullSearchRan, setFullSearchRan] = useState(false)
  const [expandedModal, setExpandedModal] = useState(false)
  const svgRef = useRef(null)
  const noticeTimerRef = useRef(null)
  const searchTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current)
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!expandedModal && !saveMenuOpen) return undefined
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setExpandedModal(false)
        setSaveMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [expandedModal, saveMenuOpen])

  const handleMoveNode = (id, x, y) => {
    setNodes((prev) =>
      prev.map((node) => (node.id === id ? { ...node, x, y } : node))
    )
  }

  const showNotice = (msg) => {
    setStatusNotice(msg)
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current)
    noticeTimerRef.current = setTimeout(() => setStatusNotice(''), 2200)
  }

  const handleNewSearch = () => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    setSearching(false)
    setNodes(INITIAL_NODES)
    setCollapsed(false)
    setFilterTerm('')
    setSelectedItem(null)
    setFullSearchRan(false)
    setEditingQuery(false)
    setSaveMenuOpen(false)
    showNotice('Reset view')
  }

  const handleRunFullSearch = () => {
    if (searching) return
    setSearching(true)
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    searchTimerRef.current = setTimeout(() => {
      setSearching(false)
      setFullSearchRan(true)
      showNotice('840 results loaded')
    }, 450)
  }

  const handleExportSvg = () => {
    setSaveMenuOpen(false)
    const svgEl = svgRef.current
    if (!svgEl) {
      showNotice('Switch to Graph view to export SVG')
      return
    }
    const serializer = new XMLSerializer()
    const source = serializer.serializeToString(svgEl)
    downloadBlob('security-graph.svg', source, 'image/svg+xml;charset=utf-8')
    showNotice('Exported SVG')
  }

  const handleExportJson = () => {
    setSaveMenuOpen(false)
    const payload = {
      query: filterTerm || 'ALL_SECURITY_GRAPH_ASSETS',
      totalResults: fullSearchRan ? 840 : 50,
      nodes,
      vulnerabilities: CVE_NODES,
    }
    downloadBlob(
      'security-graph-findings.json',
      JSON.stringify(payload, null, 2),
      'application/json'
    )
    showNotice('Exported JSON')
  }

  const tableRows = [
    ...CVE_NODES.map((cve) => ({
      id: cve.id,
      name: cve.label,
      type: `CVE (${cve.pkg})`,
      asset: cve.asset,
      severity: cve.severity,
    })),
    ...nodes.map((node) => ({
      id: node.id,
      name: node.label,
      type: node.category,
      asset: node.detail,
      severity: node.severity,
    })),
  ].filter((row) =>
    matchesFilter(filterTerm, [row.name, row.type, row.asset, row.severity])
  )

  return (
    <>
      <div className="QuantumCyberSafe-card flex h-full flex-col rounded-2xl p-5 transition hover:border-blue-300">
        {/* Top Row: Title + Subtle Top-Right Actions */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Network className="h-4 w-4 text-blue-600" />
            <h2 className="font-display text-base font-bold text-[#0B2249]">
              Security Graph
            </h2>
            <LivePulseDot tone="violet" size="h-1.5 w-1.5" />
          </div>

          <div className="relative flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handleNewSearch}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:border-blue-200 hover:bg-slate-50 hover:text-[#0B2249]"
            >
              <RotateCcw className="h-3 w-3 shrink-0 text-slate-400" />
              <span>New Search</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setSaveMenuOpen((prev) => !prev)}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:border-blue-200 hover:bg-slate-50 hover:text-[#0B2249]"
              >
                <span>Save as...</span>
                <ChevronDown className="h-3 w-3 text-slate-400" />
              </button>

              {saveMenuOpen && (
                <div className="absolute right-0 z-30 mt-1 w-40 rounded-lg border border-slate-200 bg-white py-1 text-[11px] shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setSaveMenuOpen(false)
                      showNotice('Query saved')
                    }}
                    className="block w-full px-3 py-1.5 text-left text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                  >
                    Save Graph Query
                  </button>
                  <button
                    type="button"
                    onClick={handleExportSvg}
                    className="block w-full px-3 py-1.5 text-left text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                  >
                    Export Snapshot (SVG)
                  </button>
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="block w-full px-3 py-1.5 text-left text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                  >
                    Export Findings (JSON)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sub-header Toolbar: [Edit Query] + VIEW [Table] [Graph] */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pb-3">
          <button
            type="button"
            onClick={() => setEditingQuery((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
              editingQuery || filterTerm
                ? 'border-blue-300 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:bg-slate-50'
            }`}
          >
            <Pencil className="h-3 w-3 text-slate-500" />
            <span>{filterTerm ? `Query: ${filterTerm}` : 'Edit Query'}</span>
          </button>

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              VIEW
            </span>
            <div className="inline-flex overflow-hidden rounded-md border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`relative inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  viewMode === 'table'
                    ? 'text-white'
                    : 'text-slate-600 hover:text-white'
                }`}
              >
                {viewMode === 'table' && (
                  <SlidingTabPill
                    layoutId="security-graph-view-pill"
                    className="absolute inset-0 rounded bg-[#4B43E9]"
                  />
                )}
                <Table2 className="relative z-10 h-3 w-3" />
                <span className="relative z-10">Table</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('graph')}
                className={`relative inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  viewMode === 'graph'
                    ? 'text-white'
                    : 'text-slate-600 hover:text-white'
                }`}
              >
                {viewMode === 'graph' && (
                  <SlidingTabPill
                    layoutId="security-graph-view-pill"
                    className="absolute inset-0 rounded bg-[#4B43E9]"
                  />
                )}
                <Network className="relative z-10 h-3 w-3" />
                <span className="relative z-10">Graph</span>
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Query Filter Bar */}
        {editingQuery && (
          <div className="mb-2.5 space-y-1.5 rounded-lg border border-blue-200 bg-blue-50/70 p-2">
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={filterTerm}
                onChange={(e) => setFilterTerm(e.target.value)}
                placeholder="Filter by CVE, asset, severity (e.g. Critical, ECR, Kubernetes)..."
                aria-label="Filter Security Graph query"
                className="w-full rounded border border-blue-200 bg-white px-2 py-1 font-mono text-[10.5px] text-slate-800 focus:border-blue-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setEditingQuery(false)}
                className="shrink-0 rounded bg-blue-600 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-blue-700"
              >
                Done
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {QUERY_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setFilterTerm(preset.value)}
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold transition ${
                    filterTerm === preset.value
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-blue-200 bg-white text-slate-600 hover:border-blue-400'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1">
          {viewMode === 'graph' ? (
            <SecurityGraphCanvas
              nodes={nodes}
              onMoveNode={handleMoveNode}
              collapsed={collapsed}
              onToggleCollapse={() => setCollapsed((prev) => !prev)}
              selectedItem={selectedItem}
              onSelectItem={setSelectedItem}
              filterTerm={filterTerm}
              expanded={false}
              onToggleExpand={() => setExpandedModal(true)}
              svgRef={svgRef}
            />
          ) : (
            <div className="h-[276px] overflow-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-left text-[11px]">
                <thead className="sticky top-0 border-b border-slate-100 bg-slate-50 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Node / CVE</th>
                    <th className="px-3 py-2">Asset / Scope</th>
                    <th className="px-3 py-2 text-right">Severity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tableRows.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => {
                        setSelectedItem({
                          id: row.id,
                          title: row.name,
                          meta: `${row.type} • ${row.asset}`,
                        })
                        setViewMode('graph')
                      }}
                      className="cursor-pointer hover:bg-blue-50/50"
                    >
                      <td className="px-3 py-1.5 font-mono font-semibold text-[#0B2249]">
                        {row.name}
                      </td>
                      <td className="px-3 py-1.5 text-slate-600">
                        {row.asset}
                      </td>
                      <td className="px-3 py-1.5 text-right">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                            row.severity === 'Critical'
                              ? 'border-rose-200 bg-rose-50 text-rose-700'
                              : row.severity === 'High'
                                ? 'border-amber-200 bg-amber-50 text-amber-700'
                                : row.severity === 'Low'
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                  : 'border-blue-200 bg-blue-50 text-blue-700'
                          }`}
                        >
                          {row.severity}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {tableRows.length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-3 py-8 text-center text-slate-400"
                      >
                        No nodes match &ldquo;{filterTerm}&rdquo;.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Card Bottom Footer */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500">
          <div className="flex flex-wrap items-center gap-2">
            <span>
              {fullSearchRan
                ? '840 out of 840 results'
                : '50 out of 840 results'}
            </span>
            <span className="text-slate-300">|</span>
            <TactileButton
              type="button"
              onClick={handleRunFullSearch}
              className="inline-flex items-center gap-1 font-semibold text-slate-700 transition hover:text-blue-700"
            >
              <Play className="h-2.5 w-2.5 fill-current" />
              <span>
                {searching ? 'Running full search...' : 'Run a full search'}
              </span>
            </TactileButton>
          </div>

          {statusNotice && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
              <Check className="h-2.5 w-2.5" />
              {statusNotice}
            </span>
          )}
        </div>
      </div>

      {/* Expanded Graph Modal */}
      {expandedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-4xl rounded-2xl border border-blue-200 bg-white p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Network className="h-4 w-4 text-blue-600" />
                <h3 className="font-display text-base font-bold text-[#0B2249]">
                  Security Graph — Expanded View
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setExpandedModal(false)}
                className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
            <SecurityGraphCanvas
              nodes={nodes}
              onMoveNode={handleMoveNode}
              collapsed={collapsed}
              onToggleCollapse={() => setCollapsed((prev) => !prev)}
              selectedItem={selectedItem}
              onSelectItem={setSelectedItem}
              filterTerm={filterTerm}
              expanded
              onToggleExpand={() => setExpandedModal(false)}
            />
          </div>
        </div>
      )}
    </>
  )
}
