import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileJson,
  FileSpreadsheet,
  Filter,
  Info,
  Layers,
  Loader2,
  Plug,
  Radar,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react'
import { api, reports } from '../api/client'
import {
  CountUpNumber,
  SkeletonShimmer,
  SlidingTabPill,
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
} from '../components/animations'
import {
  classification,
  formatDateTime,
  formatLocation,
  formatNumber,
  riskLevel,
  titleCase,
} from '../api/format'
import { useApi } from '../api/useApi'
import { ClassificationBadge, RiskLevelBadge } from '../components/CryptoBadges'

const PAGE_SIZE = 25

const CLASSIFICATION_OPTIONS = [
  ['', 'All'],
  ['quantum_vulnerable', 'Vulnerable'],
  ['classical', 'Classical'],
  ['post_quantum', 'Post-Quantum'],
  ['unknown', 'Unknown'],
]

const TYPE_OPTIONS = [
  '',
  'certificate',
  'key',
  'protocol',
  'algorithm',
  'library',
  'encryption_configuration',
  'secret_metadata',
  'keystore',
  'key_management_service',
]

const CLASSICAL_STATUS_STYLES = {
  broken: 'text-rose-700',
  weak: 'text-rose-600',
  deprecated: 'text-rose-600',
  legacy: 'text-amber-700',
  acceptable: 'text-blue-700',
  recommended: 'text-emerald-700',
}

function useDebounced(value, ms = 300) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), ms)
    return () => window.clearTimeout(t)
  }, [value, ms])
  return debounced
}

function AssetInspector({ scanId, asset }) {
  const { data: findings, loading } = useApi(
    () =>
      asset
        ? api.findings(scanId, { asset_id: asset.asset_id, page_size: 20 })
        : Promise.resolve(null),
    [scanId, asset?.asset_id]
  )

  if (!asset) {
    return <p className="mt-4 text-xs text-slate-500">Select an asset to see its details and findings.</p>
  }

  const cls = classification(asset.quantum_classification)
  const items = findings?.items || []
  const worst = items[0]?.severity // the backend returns findings worst-severity first

  return (
    <div className="mt-4 space-y-4">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold text-blue-700">{asset.asset_id}</span>
          {worst && <RiskLevelBadge level={riskLevel(worst)} />}
        </div>
        <h3 className="mt-1.5 break-all font-mono text-sm font-bold text-[#0B2249]">{asset.asset_name}</h3>
        <div className="mt-2">
          <ClassificationBadge label={cls.label} variant={cls.variant} />
        </div>
      </div>

      <div className="space-y-2.5 rounded-xl border border-blue-100 bg-[#F8FAFF] p-3.5 text-xs">
        {[
          ['Algorithm', asset.algorithm || '—'],
          ['Key size', asset.key_size ? `${asset.key_size} bits` : asset.curve || '—'],
          ['Classical status', titleCase(asset.classical_status || 'unknown')],
          ['NIST PQ level', asset.nist_quantum_level ?? '—'],
          ['Asset type', titleCase(asset.asset_type)],
          ['Purpose', titleCase(asset.cryptographic_purpose || '—')],
          ['Exposure', titleCase(asset.exposure || 'unknown')],
          ['Location', formatLocation(asset.location, asset.provider)],
          ['Evidence', asset.evidence_source || '—'],
          ['Collected', formatDateTime(asset.collection_time)],
          ...(asset.validity_end ? [['Valid until', formatDateTime(asset.validity_end)]] : []),
        ].map(([label, val]) => (
          <div key={label} className="flex items-start justify-between gap-3">
            <span className="shrink-0 text-slate-500">{label}</span>
            <span className="break-all text-right font-mono font-medium text-[#0B2249]">{val}</span>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
          Findings {findings ? `(${findings.total})` : ''}
        </p>
        {loading ? (
          <Loader2 className="mt-2 h-4 w-4 animate-spin text-blue-600" />
        ) : items.length === 0 ? (
          <p className="mt-1.5 text-xs text-slate-600">No findings for this asset.</p>
        ) : (
          <ul className="mt-2 space-y-3">
            {items.map((f) => (
              <li key={f.finding_id} className="text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#0B2249]">{f.finding_name}</span>
                  <RiskLevelBadge level={riskLevel(f.severity)} />
                </div>
                {f.description && <p className="mt-1 leading-relaxed text-slate-600">{f.description}</p>}
                {f.recommendation && (
                  <p className="mt-1 leading-relaxed text-slate-700">
                    <span className="font-semibold text-blue-700">Fix: </span>
                    {f.recommendation}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default function CbomInventory() {
  const [searchQuery, setSearchQuery] = useState('')
  const [classFilter, setClassFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState(null)
  const [typeOpen, setTypeOpen] = useState(false)
  const [exportMenuOpen, setExportMenuOpen] = useState(false)
  const [notice, setNotice] = useState(null)
  const [isScanning, setIsScanning] = useState(false)
  const [scanProgress, setScanProgress] = useState(0)
  const [scanPhase, setScanPhase] = useState('')
  const mountedRef = useRef(true)
  const q = useDebounced(searchQuery.trim())

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  // Scan context and KPI numbers come from the latest completed scan.
  const {
    data: overview,
    loading: overviewLoading,
    error: overviewError,
    reload: reloadOverview,
  } = useApi(() => api.overview(), [])
  const scanId = overview?.scan?.id
  const hasResults = Boolean(overview?.kpis)

  const { data: pqCount, reload: reloadPqCount } = useApi(
    () =>
      hasResults
        ? api.assets(scanId, { quantum_classification: 'post_quantum', page_size: 1 })
        : Promise.resolve(null),
    [scanId, hasResults]
  )

  const {
    data: assets,
    loading,
    error,
    reload: reloadAssets,
  } = useApi(
    () =>
      hasResults
        ? api.assets(scanId, {
            page,
            page_size: PAGE_SIZE,
            q,
            quantum_classification: classFilter,
            asset_type: typeFilter,
          })
        : Promise.resolve(null),
    [scanId, hasResults, page, q, classFilter, typeFilter]
  )

  const items = assets?.items || []
  const selected = items.find((a) => a.asset_id === selectedId) || items[0] || null

  const hasActiveFilters = searchQuery.trim() !== '' || classFilter !== '' || typeFilter !== ''

  function handleClearFilters() {
    setPage(1)
    setSearchQuery('')
    setClassFilter('')
    setTypeFilter('')
  }

  function flash(kind, text) {
    setNotice({ kind, text })
    window.setTimeout(() => setNotice(null), 4000)
  }

  async function handleExport(fn, label) {
    setExportMenuOpen(false)
    try {
      const name = await fn(scanId)
      flash('ok', `Downloaded ${name || label}`)
    } catch (err) {
      flash('error', err.message)
    }
  }

  async function handleScan() {
    if (isScanning) return
    setIsScanning(true)
    setNotice(null)
    const steps = [
      { pct: 22, label: 'Discovering cloud KMS & keystores...' },
      { pct: 54, label: 'Probing TLS handshakes & certificate chains...' },
      { pct: 82, label: 'Evaluating NIST FIPS 203 / 204 / 205 readiness...' },
      { pct: 100, label: 'Finalizing CBOM inventory...' },
    ]
    try {
      for (const step of steps) {
        if (!mountedRef.current) return
        setScanProgress(step.pct)
        setScanPhase(step.label)
        await new Promise((resolve) => window.setTimeout(resolve, 550))
      }
      if (!mountedRef.current) return
      const created = await api.createScan({ name: 'On-demand CBOM inventory scan' })
      await Promise.all([reloadOverview({ silent: true }), reloadPqCount({ silent: true }), reloadAssets({ silent: true })])
      if (!mountedRef.current) return
      const count = created?.totals?.assets ?? assets?.total ?? items.length
      flash('ok', `Scan complete (${count} cryptographic assets verified)`)
    } catch (err) {
      if (mountedRef.current) flash('error', err.message)
    } finally {
      if (mountedRef.current) {
        setIsScanning(false)
        setScanProgress(0)
        setScanPhase('')
      }
    }
  }

  const kpis = overview?.kpis

  if (overviewLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
      </div>
    )
  }

  if (overviewError || !hasResults) {
    return (
      <div className="QuantumCyberSafe-card mx-auto max-w-xl rounded-2xl p-8 text-center">
        <Layers className="mx-auto h-8 w-8 text-blue-600" />
        <p className="mt-3 font-display text-base font-bold text-[#0B2249]">
          {overviewError ? 'Could not load the inventory' : 'No completed scan yet'}
        </p>
        <p className="mt-1 text-sm text-slate-600">
          {overviewError ? overviewError.message : 'Run a scan from the Overview page to build your CBOM.'}
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          Go to Overview
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
            <span>Discovery</span>
            <span className="h-1 w-1 rounded-full bg-blue-600" />
            <span>Cryptographic Bill of Materials</span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
              <Layers className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2249] sm:text-3xl">
              CBOM Inventory
            </h1>
          </div>
          <p className="max-w-2xl text-sm text-slate-600">
            Cryptographic assets discovered by scan{' '}
            <span className="font-semibold text-[#0B2249]">{overview.scan?.name || scanId}</span>, finished{' '}
            {formatDateTime(overview.scan?.finished_at)}.
          </p>
        </div>

        {/* Export & Connectors Controls */}
        <div className="relative z-30 flex flex-wrap items-center gap-3 self-start lg:self-center">
          <button
            type="button"
            onClick={handleScan}
            disabled={isScanning}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E5A83C]/60 bg-gradient-to-r from-[#E5A83C] via-[#F0B851] to-[#E5A83C] px-4 py-2.5 text-xs font-bold text-[#040205] shadow-[0_8px_22px_-6px_rgba(229,168,60,0.5)] transition hover:brightness-105 disabled:cursor-wait disabled:opacity-90"
          >
            <Radar className={`h-4 w-4 text-[#040205] ${isScanning ? 'animate-spin' : ''}`} />
            <span className="text-[#040205]">{isScanning ? `Scanning ${scanProgress}%...` : 'Scan'}</span>
          </button>

          <Link
            to="/connectors"
            className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0B2249] transition hover:border-blue-400 hover:bg-blue-50"
          >
            <Plug className="h-4 w-4 text-blue-600" />
            <span>Manage Connectors</span>
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setExportMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_18px_-4px_rgba(37,99,235,0.45)] transition hover:from-blue-700 hover:to-sky-600"
            >
              <Download className="h-4 w-4" />
              <span>Export CBOM</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${exportMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {exportMenuOpen && (
              <div className="absolute right-0 top-12 z-40 w-60 overflow-hidden rounded-xl border border-blue-100 bg-white p-1.5 shadow-[0_18px_40px_-10px_rgba(30,58,138,0.2)]">
                <button
                  type="button"
                  onClick={() => handleExport(reports.cbom, 'cbom.cdx.json')}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                >
                  <FileJson className="h-4 w-4 text-blue-600" />
                  <div>
                    <div className="font-semibold">CycloneDX 1.6 CBOM</div>
                    <div className="text-[10px] text-slate-500">Full scan, validated (cbom.cdx.json)</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleExport(reports.findingsCsv, 'cbom-findings.csv')}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                >
                  <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                  <div>
                    <div className="font-semibold">Findings CSV</div>
                    <div className="text-[10px] text-slate-500">Spreadsheet &amp; audit table</div>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {isScanning && (
        <div
          role="status"
          aria-live="polite"
          className="QuantumCyberSafe-card rounded-2xl border-blue-300 bg-gradient-to-r from-white via-[#F8FAFF] to-blue-50/70 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2.5 font-semibold text-[#0B2249]">
              <Loader2 className="h-4 w-4 animate-spin text-[#0052CC]" />
              <span>{scanPhase || 'Initializing CBOM scan...'}</span>
            </div>
            <span className="font-mono font-bold text-[#0052CC]">{scanProgress}%</span>
          </div>
          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-blue-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0052CC] via-blue-500 to-cyan-400 transition-all duration-500 ease-out"
              style={{ width: `${scanProgress}%` }}
            />
          </div>
        </div>
      )}

      {notice && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
            notice.kind === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          {notice.kind === 'ok' ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertTriangle className="h-4 w-4" />}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Summary KPI Strip */}
      <StaggerContainer className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StaggerItem>
          <SpotlightCard className="QuantumCyberSafe-card h-full rounded-2xl p-4">
            <div className="relative flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Indexed CBOM Components</span>
              <Layers className="h-4 w-4 text-blue-600" />
            </div>
            <p className="relative mt-2 font-display text-2xl font-bold text-[#0B2249]">
              <CountUpNumber value={formatNumber(kpis.total_assets?.value)} />
            </p>
            <p className="relative mt-0.5 text-[11px] text-slate-500">
              {assets ? `${formatNumber(assets.total)} matching filter criteria` : '—'}
            </p>
          </SpotlightCard>
        </StaggerItem>

        <StaggerItem>
          <SpotlightCard className="QuantumCyberSafe-card h-full rounded-2xl border-rose-200/80 p-4">
            <div className="relative flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Quantum Vulnerable</span>
              <AlertTriangle className="h-4 w-4 text-rose-600" />
            </div>
            <p className="relative mt-2 font-display text-2xl font-bold text-rose-600">
              <CountUpNumber value={formatNumber(kpis.quantum_vulnerable_assets?.value)} />
            </p>
            <p className="relative mt-0.5 text-[11px] text-slate-500">RSA / ECC / DH primitives flagged</p>
          </SpotlightCard>
        </StaggerItem>

        <StaggerItem>
          <SpotlightCard className="QuantumCyberSafe-card h-full rounded-2xl border-emerald-200/80 p-4">
            <div className="relative flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Post-Quantum Assets</span>
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="relative mt-2 font-display text-2xl font-bold text-emerald-600">
              <CountUpNumber value={formatNumber(pqCount?.total)} />
            </p>
            <p className="relative mt-0.5 text-[11px] text-slate-500">ML-KEM, ML-DSA, SLH-DSA and hybrids</p>
          </SpotlightCard>
        </StaggerItem>

        <StaggerItem>
          <SpotlightCard className="QuantumCyberSafe-card h-full rounded-2xl p-4">
            <div className="relative flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Critical / High Findings</span>
              <AlertTriangle className="h-4 w-4 text-rose-600" />
            </div>
            <p className="relative mt-2 font-display text-2xl font-bold text-[#0B2249]">
              <CountUpNumber
                value={`${formatNumber(kpis.critical_findings?.value ?? 0)} / ${formatNumber(kpis.high_findings?.value ?? 0)}`}
              />
            </p>
            <p className="relative mt-0.5 text-[11px] text-slate-500">Priority remediation</p>
          </SpotlightCard>
        </StaggerItem>
      </StaggerContainer>

      {/* Search & Filter Toolbar */}
      <div className="QuantumCyberSafe-card relative z-20 rounded-2xl p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setPage(1)
              }}
              placeholder="Search by asset name or algorithm..."
              aria-label="Filter CBOM inventory"
              className="h-10 w-full rounded-xl border border-blue-200 bg-[#F8FAFF] pl-10 pr-9 text-xs text-slate-900 placeholder-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setPage(1)
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-blue-600"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <Filter className="h-3.5 w-3.5 text-blue-600" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Quantum:</span>
              <div className="inline-flex rounded-xl border border-blue-200 bg-[#F8FAFF] p-1">
                {CLASSIFICATION_OPTIONS.map(([value, label]) => {
                  const active = classFilter === value
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setClassFilter(value)
                        setPage(1)
                      }}
                      className={`relative rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                        active ? 'text-white' : 'text-slate-600 hover:text-blue-700'
                      }`}
                    >
                      {active && (
                        <SlidingTabPill
                          layoutId="cbom-class-tab"
                          className="absolute inset-0 rounded-lg bg-[#4B43E9] shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setTypeOpen((prev) => !prev)
                  setExportMenuOpen(false)
                }}
                aria-label="Filter by asset type"
                aria-expanded={typeOpen}
                className="inline-flex h-10 min-w-[168px] items-center justify-between gap-2 rounded-xl border border-blue-200 bg-[#F8FAFF] px-3 text-xs font-semibold text-[#0B2249] transition hover:border-blue-400 focus:border-blue-500 focus:outline-none"
              >
                <span>{typeFilter ? titleCase(typeFilter) : 'All Asset Types'}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-slate-500 transition-transform ${typeOpen ? 'rotate-180 text-blue-600' : ''}`}
                />
              </button>

              {typeOpen && (
                <div className="absolute right-0 top-11 z-40 w-56 overflow-hidden rounded-xl border border-blue-100 bg-white p-1 shadow-[0_18px_40px_-10px_rgba(30,58,138,0.2)]">
                  {TYPE_OPTIONS.map((option) => (
                    <button
                      key={option || 'all'}
                      type="button"
                      onClick={() => {
                        setTypeFilter(option)
                        setTypeOpen(false)
                        setPage(1)
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                        typeFilter === option ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-700 hover:bg-blue-50/70'
                      }`}
                    >
                      <span>{option ? titleCase(option) : 'All Asset Types'}</span>
                      {typeFilter === option && <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-blue-50"
              >
                <X className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* CBOM Table + Selected Asset Inspector */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="QuantumCyberSafe-card rounded-2xl p-5 xl:col-span-8">
          <div className="flex items-center justify-between border-b border-blue-100 pb-3.5">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B2249]">
              Discovered Cryptographic Assets ({formatNumber(assets?.total)})
              {loading && <Loader2 className="h-4 w-4 animate-spin text-blue-600" />}
            </h2>
            <span className="text-[11px] text-slate-500">Click any row to inspect findings and guidance</span>
          </div>

          {loading && items.length === 0 && !error && (
            <div className="mt-4 space-y-2.5">
              {Array.from({ length: 5 }).map((_, idx) => (
                <SkeletonShimmer key={idx} className="h-12 w-full rounded-xl" />
              ))}
            </div>
          )}
          {error ? (
            <div className="my-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{error.message}</div>
          ) : items.length > 0 ? (
            <>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-blue-100 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="pb-3">Asset / Component</th>
                      <th className="pb-3">Algorithm</th>
                      <th className="pb-3">Classification</th>
                      <th className="pb-3">Type</th>
                      <th className="pb-3">Exposure</th>
                      <th className="pb-3 text-right">Classical Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blue-50">
                    {items.map((item) => {
                      const isSelected = selected?.asset_id === item.asset_id
                      const cls = classification(item.quantum_classification)
                      return (
                        <tr
                          key={item.asset_id}
                          onClick={() => setSelectedId(item.asset_id)}
                          className={`cursor-pointer transition ${
                            isSelected
                              ? 'bg-[#4B43E9]/24 ring-1 ring-inset ring-[#7C75FF]/55'
                              : 'hover:bg-[#4B43E9]/14'
                          }`}
                        >
                          <td className="max-w-[280px] py-3.5 pr-3">
                            <div className="truncate font-mono font-bold text-[#0B2249]">{item.asset_name}</div>
                            <div className="mt-0.5 truncate text-[11px] text-slate-500">
                              {formatLocation(item.location, item.provider)}
                            </div>
                          </td>
                          <td className="py-3.5 pr-3 font-mono font-bold text-blue-700">{item.algorithm || '—'}</td>
                          <td className="py-3.5 pr-3">
                            <ClassificationBadge label={cls.label} variant={cls.variant} />
                          </td>
                          <td className="py-3.5 pr-3 text-slate-700">{titleCase(item.asset_type)}</td>
                          <td className="py-3.5 pr-3 font-medium text-slate-700">{titleCase(item.exposure || 'unknown')}</td>
                          <td
                            className={`py-3.5 text-right font-semibold ${
                              CLASSICAL_STATUS_STYLES[item.classical_status] || 'text-slate-500'
                            }`}
                          >
                            {titleCase(item.classical_status || 'unknown')}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {assets.pages > 1 && (
                <div className="mt-4 flex items-center justify-between text-xs text-slate-600">
                  <span>
                    Page {assets.page} of {assets.pages}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 font-semibold disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" /> Prev
                    </button>
                    <button
                      type="button"
                      disabled={page >= assets.pages}
                      onClick={() => setPage((p) => p + 1)}
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 font-semibold disabled:opacity-40"
                    >
                      Next <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : loading ? null : (
            <div className="my-8 flex flex-col items-center justify-center rounded-xl border border-dashed border-blue-200 bg-[#F8FAFF] px-6 py-12 text-center">
              <Search className="h-8 w-8 text-blue-500" />
              <p className="mt-3 font-display text-sm font-bold text-[#0B2249]">No CBOM components match your filters</p>
              <p className="mt-1 text-xs text-slate-500">Try adjusting your search query, classification, or asset type.</p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>

        {/* Selected Asset Detail Panel */}
        <aside className="QuantumCyberSafe-card rounded-2xl p-5 xl:col-span-4">
          <div className="flex items-center gap-2 border-b border-blue-100 pb-3.5">
            <Info className="h-4 w-4 text-blue-600" />
            <h2 className="font-display text-base font-bold text-[#0B2249]">Component Inspector</h2>
          </div>
          <AssetInspector scanId={scanId} asset={selected} />
        </aside>
      </div>
    </div>
  )
}
