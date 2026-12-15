import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Radar,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import { THREAT_ACTIONS_SUPPORTED, threatIntelligenceApi } from '../api/threat-intelligence.api'
import { useApi } from '../api/useApi'
import { LivePulseDot, SlidingTabPill, TactileButton } from '../components/animations'
import ActionNotice from '../components/ActionNotice'
import { apiStateView } from '../components/apiState'

const CATEGORIES = [
  'All',
  'Cryptographic CVE',
  'Quantum Threat',
  'PQC Standard',
  'HNDL Advisory',
]

const SEVERITIES = ['All', 'Critical', 'High', 'Medium', 'Low', 'Not Observed']

const SEVERITY_BADGE = {
  Critical: 'border-rose-200 bg-rose-50 text-rose-700',
  High: 'border-blue-200 bg-blue-50 text-blue-700',
  Medium: 'border-sky-200 bg-sky-50 text-sky-700',
  Low: 'border-slate-200 bg-slate-50 text-slate-700',
  'Not Observed': 'border-slate-200 bg-white text-slate-500',
}

export default function ThreatIntelligence() {
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [severityFilter, setSeverityFilter] = useState('All')
  const [selectedId, setSelectedId] = useState(null)
  // advisory id -> queued flag, overriding the server value after a successful toggle
  const [queuedMitigations, setQueuedMitigations] = useState({})
  const [syncedOverride, setSyncedOverride] = useState(null)
  const [busy, setBusy] = useState('')
  const [notice, setNotice] = useState(null)

  const feedState = useApi(() => threatIntelligenceApi.listAdvisories({ page_size: 100 }), [])
  const feeds = useMemo(() => feedState.data?.items || [], [feedState.data])
  const lastSynced = syncedOverride || feedState.data?.lastSynced || '—'
  const categories = feedState.data?.categories?.length ? ['All', ...feedState.data.categories] : CATEGORIES
  const isQueuedFor = (item) => queuedMitigations[item.id] ?? item.mitigationQueued

  const filteredFeeds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return feeds.filter((item) => {
      const matchesCat =
        categoryFilter === 'All' || item.category === categoryFilter
      const matchesSev =
        severityFilter === 'All' || item.severity === severityFilter
      const matchesSearch =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.affected.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      return matchesCat && matchesSev && matchesSearch
    })
  }, [feeds, searchQuery, categoryFilter, severityFilter])

  const selectedAdvisory =
    filteredFeeds.find((f) => f.id === selectedId) ??
    filteredFeeds[0] ??
    feeds[0]

  function flash(kind, text) {
    setNotice({ kind, text })
    window.setTimeout(() => setNotice(null), 5000)
  }

  async function handleSync() {
    if (busy) return
    setBusy('sync')
    try {
      const res = await threatIntelligenceApi.syncFeeds()
      setSyncedOverride(res.lastSynced)
      setQueuedMitigations({})
      await feedState.reload({ silent: true })
      flash('ok', 'Threat feeds synced.')
    } catch (err) {
      flash('error', `Sync failed: ${err.message}`)
    } finally {
      setBusy('')
    }
  }

  async function handleToggleMitigation(advisory) {
    if (busy) return
    setBusy(`mitigation:${advisory.id}`)
    try {
      const res = await threatIntelligenceApi.setMitigationQueued(advisory.id, !isQueuedFor(advisory))
      setQueuedMitigations((prev) => ({ ...prev, [advisory.id]: res.queued }))
    } catch (err) {
      flash('error', `Could not update the mitigation playbook: ${err.message}`)
    } finally {
      setBusy('')
    }
  }

  const stateView = apiStateView(feedState, {
    title: 'threat intelligence advisories',
    isEmpty: (d) => !d?.items?.length,
    emptyText: 'No advisories have been published to this workspace yet.',
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
            <span>Intelligence</span>
            <span className="h-1 w-1 rounded-full bg-blue-600" />
            <span>CVE &amp; Quantum Threat Feed</span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2249] sm:text-3xl">
              Threat Intelligence
            </h1>
          </div>
          <p className="max-w-2xl text-sm text-slate-600">
            Curated feed of cryptographic CVEs, quantum computing milestones,
            HNDL harvesting campaigns, and NIST PQC advisories.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start lg:self-center">
          <span className="text-xs text-slate-500">
            {THREAT_ACTIONS_SUPPORTED ? 'Synced' : 'Catalogue'}:{' '}
            <span className="font-semibold text-[#0B2249]">{lastSynced}</span>
          </span>
          {THREAT_ACTIONS_SUPPORTED && <TactileButton
            type="button"
            onClick={handleSync}
            disabled={busy === 'sync' || !feedState.data}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-sky-600"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{busy === 'sync' ? 'Syncing…' : 'Sync Feeds'}</span>
          </TactileButton>}
        </div>
      </div>

      <ActionNotice notice={notice} />

      {stateView || (
        <>
          {/* Filter Toolbar */}
          <div className="QuantumCyberSafe-card rounded-2xl p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1 lg:max-w-sm">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search CVE ID, algorithm, advisory..."
                  aria-label="Search threat intelligence feeds"
                  className="h-10 w-full rounded-xl border border-blue-200 bg-[#F8FAFF] pl-10 pr-4 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex flex-wrap gap-1 rounded-xl border border-blue-200 bg-[#F8FAFF] p-1">
                  {categories.map((cat) => {
                    const active = categoryFilter === cat
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoryFilter(cat)}
                        className={`relative rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          active ? 'text-white' : 'text-slate-600 hover:text-blue-700'
                        }`}
                      >
                        {active && (
                          <SlidingTabPill
                            layoutId="threat-cat-tab"
                            className="absolute inset-0 rounded-lg bg-[#4B43E9] shadow-sm"
                          />
                        )}
                        <span className="relative z-10">{cat}</span>
                      </button>
                    )
                  })}
                </div>

                <div className="inline-flex gap-1 rounded-xl border border-blue-200 bg-[#F8FAFF] p-1">
                  {SEVERITIES.map((sev) => {
                    const active = severityFilter === sev
                    return (
                      <button
                        key={sev}
                        type="button"
                        onClick={() => setSeverityFilter(sev)}
                        className={`relative inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          active ? 'text-white' : 'text-slate-600 hover:text-blue-700'
                        }`}
                      >
                        {active && (
                          <SlidingTabPill
                            layoutId="threat-sev-tab"
                            className="absolute inset-0 rounded-lg bg-[#4B43E9] shadow-sm"
                          />
                        )}
                        {sev === 'Critical' && <LivePulseDot tone="rose" size="h-1.5 w-1.5" className="relative z-10" />}
                        <span className="relative z-10">{sev}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Feed List + Advisory Inspector */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="space-y-3 xl:col-span-7">
              {filteredFeeds.map((item) => {
                const isSelected = selectedAdvisory.id === item.id
                const isQueued = Boolean(isQueuedFor(item))
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`QuantumCyberSafe-card w-full rounded-2xl p-4 text-left transition ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/45 shadow-[0_8px_24px_-6px_rgba(37,99,235,0.2)]'
                        : 'hover:border-blue-300'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-blue-700">
                          {item.id}
                        </span>
                        <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10.5px] font-semibold text-blue-700">
                          {item.category}
                        </span>
                        {isQueued && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            Queued
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-medium text-slate-500">
                          CVSS {item.cvss}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${
                            SEVERITY_BADGE[item.severity] ?? SEVERITY_BADGE.Medium
                          }`}
                        >
                          <AlertTriangle className="h-3 w-3" />
                          {item.severity}
                        </span>
                      </div>
                    </div>

                    <h2 className="mt-2 font-display text-sm font-bold text-[#0B2249]">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {item.summary}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-mono font-medium text-blue-800">
                        Affected: {item.affected}
                      </span>
                      <span>{item.published}</span>
                    </div>
                  </button>
                )
              })}

              {filteredFeeds.length === 0 && (
                <div className="QuantumCyberSafe-card rounded-2xl border-dashed p-10 text-center text-xs text-slate-500">
                  No threat advisories match your current filters.
                </div>
              )}
            </div>

            {/* Advisory Inspector */}
            <aside className="QuantumCyberSafe-card rounded-2xl p-6 xl:col-span-5">
              <div className="flex items-center justify-between border-b border-blue-100 pb-4">
                <div className="flex items-center gap-2">
                  <Radar className="h-4 w-4 text-blue-600" />
                  <h2 className="font-display text-base font-bold text-[#0B2249]">
                    Advisory Brief &amp; Mitigation
                  </h2>
                </div>
                <span className="font-mono text-xs font-bold text-blue-700">
                  {selectedAdvisory.id}
                </span>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${
                        SEVERITY_BADGE[selectedAdvisory.severity] ??
                        SEVERITY_BADGE.Medium
                      }`}
                    >
                      {selectedAdvisory.severity} &bull; CVSS {selectedAdvisory.cvss}
                    </span>
                    <span className="text-xs text-slate-500">
                      {selectedAdvisory.source}
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-display text-base font-bold text-[#0B2249]">
                    {selectedAdvisory.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {selectedAdvisory.summary}
                  </p>
                </div>

                <div className="space-y-2 rounded-xl border border-blue-100 bg-[#F8FAFF] p-3.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Category</span>
                    <span className="font-semibold text-[#0B2249]">
                      {selectedAdvisory.category}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Affected Primitives</span>
                    <span className="font-mono font-semibold text-blue-700">
                      {selectedAdvisory.affected}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Published</span>
                    <span className="text-slate-700">
                      {selectedAdvisory.published}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700">
                    <ShieldCheck className="h-4 w-4" />
                    Recommended Mitigation
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    {selectedAdvisory.mitigation}
                  </p>
                </div>

                {THREAT_ACTIONS_SUPPORTED && <button
                  type="button"
                  onClick={() => handleToggleMitigation(selectedAdvisory)}
                  disabled={busy === `mitigation:${selectedAdvisory.id}`}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                    isQueuedFor(selectedAdvisory)
                      ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-sm hover:from-blue-700 hover:to-sky-600'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isQueuedFor(selectedAdvisory)
                    ? 'Mitigation Queued in Remediation Center'
                    : 'Queue Mitigation Playbook'}
                </button>}
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  )
}
