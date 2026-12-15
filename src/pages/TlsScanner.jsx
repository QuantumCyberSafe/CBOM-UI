import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  Globe,
  Info,
  Loader2,
  Lock,
  Radar,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import { api, reports } from '../api/client'
import {
  classification,
  formatDateTime,
  formatRelative,
  parseUtc,
  riskLevel,
  SCAN_STATUS_STYLES,
  titleCase,
} from '../api/format'
import { useApi } from '../api/useApi'
import { LivePulseDot, SkeletonShimmer, TactileButton } from '../components/animations'
import { ClassificationBadge, RiskLevelBadge } from '../components/CryptoBadges'

const NAME_PREFIX = 'TLS scan: '
// scans started here ("TLS scan: a, b") or through POST /tls/scan ("TLS scan host:port")
const TLS_NAME = /^TLS scan:? /
const tlsLabel = (name) => (name || '').replace(TLS_NAME, '')
const TERMINAL = new Set(['completed', 'partial', 'failed', 'cancelled'])
const SEVERITY_RANK = { critical: 5, high: 4, medium: 3, low: 2, informational: 1, unknown: 0 }
const WORST_STYLES = {
  critical: 'border-rose-300 bg-rose-100 text-rose-800',
  high: 'border-rose-200 bg-rose-50 text-rose-700',
  medium: 'border-amber-200 bg-amber-50 text-amber-700',
  low: 'border-sky-200 bg-sky-50 text-sky-700',
  informational: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  none: 'border-emerald-200 bg-emerald-50 text-emerald-700',
}
const DEPRECATED_VERSIONS = new Set(['SSLv2', 'SSLv3', 'TLS1.0', 'TLS1.1'])

/** "https://Foo.com:8443/path" -> "foo.com:8443"; keeps IPs, CIDRs and host:port. */
function normalizeTarget(raw) {
  return raw
    .trim()
    .replace(/^[a-z]+:\/\//i, '')
    .replace(/[/?#].*$/, '')
    .toLowerCase()
}

function parseTargets(text) {
  return [...new Set(text.split(/[\s,;]+/).map(normalizeTarget).filter(Boolean))]
}

function parsePorts(text) {
  const parts = text.split(/[\s,;]+/).filter(Boolean)
  const ports = parts.map(Number)
  if (!ports.length || ports.some((p) => !Number.isInteger(p) || p < 1 || p > 65535)) return null
  return [...new Set(ports)]
}

function endpointKey(loc) {
  if (!loc) return 'unknown'
  return loc.endpoint || `${loc.host || loc.ip_address || 'unknown'}:${loc.port ?? ''}`
}

/** Group assets and findings of one scan by TLS endpoint. */
function groupByEndpoint(assets, findings) {
  const groups = new Map()
  const get = (loc) => {
    const key = endpointKey(loc)
    if (!groups.has(key)) groups.set(key, { key, location: loc, protocol: null, certificates: [], findings: [] })
    return groups.get(key)
  }
  for (const a of assets) {
    const g = get(a.location)
    if (a.asset_type === 'protocol') g.protocol = a
    else if (a.asset_type === 'certificate') g.certificates.push(a)
  }
  for (const f of findings) get(f.location).findings.push(f)
  for (const g of groups.values()) {
    g.certificates.sort(
      (a, b) => (a.certificate_metadata?.chain_position ?? 99) - (b.certificate_metadata?.chain_position ?? 99)
    )
    g.findings.sort((a, b) => (SEVERITY_RANK[b.severity] ?? 0) - (SEVERITY_RANK[a.severity] ?? 0))
    g.worst = g.findings[0]?.severity || 'none'
  }
  return [...groups.values()]
}

function Chip({ children, tone = 'blue' }) {
  const tones = {
    blue: 'border-blue-200 bg-white text-[#0B2249]',
    red: 'border-rose-200 bg-rose-50 text-rose-700',
    green: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    gray: 'border-slate-200 bg-slate-50 text-slate-500',
  }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-medium ${tones[tone]}`}>
      {children}
    </span>
  )
}

function Section({ title, children, right }) {
  return (
    <div className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{title}</p>
        {right}
      </div>
      <div className="mt-2.5">{children}</div>
    </div>
  )
}

function EndpointReport({ group }) {
  const [now] = useState(() => Date.now())
  const p = group.protocol?.protocol
  const leaf = group.certificates.find((c) => c.certificate_metadata?.chain_position === 0) || group.certificates[0]
  const leafMeta = leaf?.certificate_metadata
  const expiry = parseUtc(leafMeta?.not_after || leaf?.validity_end)
  const expired = expiry && expiry.getTime() < now
  const cls = classification(group.protocol?.quantum_classification || leaf?.quantum_classification)

  return (
    <div className="QuantumCyberSafe-card rounded-2xl p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-blue-100 pb-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Endpoint Handshake Report</p>
          <h2 className="mt-1 break-all font-mono text-lg font-bold text-[#0B2249]">
            {group.location?.host || group.location?.ip_address}
            {group.location?.port ? `:${group.location.port}` : ''}
          </h2>
          {group.location?.ip_address && group.location?.host && (
            <p className="mt-0.5 break-all font-mono text-[11px] text-slate-500">{group.location.ip_address}</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <ClassificationBadge label={cls.label} variant={cls.variant} />
          <div className="text-right">
            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">Worst finding</p>
            <span
              className={`mt-0.5 inline-flex rounded-lg border px-2.5 py-1 text-xs font-bold ${
                WORST_STYLES[group.worst] || WORST_STYLES.none
              }`}
            >
              {group.worst === 'none' ? 'No findings' : titleCase(group.worst)}
            </span>
          </div>
        </div>
      </div>

      {!p && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
          No TLS protocol data was recorded for this endpoint.
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Section title="TLS Versions">
          {p ? (
            <div className="flex flex-wrap gap-1.5">
              {(p.versions_accepted || []).map((v) => (
                <Chip key={v} tone={DEPRECATED_VERSIONS.has(v) ? 'red' : 'green'}>
                  {v} accepted
                </Chip>
              ))}
              {(p.versions_rejected || []).map((v) => (
                <Chip key={v} tone="gray">
                  {v} rejected
                </Chip>
              ))}
              {(p.versions_not_tested || []).map((v) => (
                <Chip key={v} tone="gray">
                  {v} not tested
                </Chip>
              ))}
            </div>
          ) : (
            <span className="text-xs text-slate-500">—</span>
          )}
        </Section>

        <Section title="Key Exchange">
          {p?.key_exchange?.length ? (
            <div className="flex flex-wrap gap-1.5">
              {p.key_exchange.map((k) => (
                <Chip key={k}>{k === 'TLS13' ? 'TLS 1.3 (group not observable)' : k}</Chip>
              ))}
            </div>
          ) : (
            <span className="text-xs text-slate-500">Not reported</span>
          )}
          <p className="mt-2 text-[11px] text-slate-500">
            Hybrid PQ groups (e.g. X25519MLKEM768) can&apos;t be detected by the scanner&apos;s TLS stack and are never
            reported as present.
          </p>
        </Section>
      </div>

      {leaf && (
        <div className="mt-4">
          <Section
            title="Server Certificate"
            right={
              expired ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
                  <AlertTriangle className="h-3.5 w-3.5" /> Expired
                </span>
              ) : leaf.attributes?.chain_trusted === true ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Chain trusted
                </span>
              ) : leaf.attributes?.trust_error ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
                  <AlertTriangle className="h-3.5 w-3.5" /> {leaf.attributes.trust_error}
                </span>
              ) : null
            }
          >
            <div className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-xs sm:grid-cols-2">
              {[
                ['Subject', leafMeta?.subject || leaf.asset_name],
                ['Issuer', leafMeta?.issuer],
                ['Public key', leaf.algorithm || `${leafMeta?.public_key_algorithm ?? ''} ${leafMeta?.public_key_size ?? ''}`],
                ['Signature', leafMeta?.signature_algorithm || leaf.signature_algorithm],
                ['Valid until', formatDateTime(leafMeta?.not_after || leaf.validity_end)],
                ['SANs', (leafMeta?.subject_alternative_names || []).join(', ') || '—'],
              ].map(([label, val]) => (
                <div key={label} className="flex items-start justify-between gap-3">
                  <span className="shrink-0 text-slate-500">{label}</span>
                  <span className="break-all text-right font-mono font-medium text-[#0B2249]">{val || '—'}</span>
                </div>
              ))}
            </div>
            {group.certificates.length > 1 && (
              <div className="mt-3 border-t border-blue-100 pt-2.5">
                <p className="text-[11px] font-semibold text-slate-500">Chain presented ({group.certificates.length})</p>
                <ul className="mt-1 space-y-1">
                  {group.certificates.map((c) => (
                    <li key={c.asset_id} className="flex items-start justify-between gap-3 text-[11px]">
                      <span className="break-all text-slate-700">
                        #{c.certificate_metadata?.chain_position ?? '?'} {c.certificate_metadata?.subject || c.asset_name}
                      </span>
                      <span className="shrink-0 font-mono text-blue-700">{c.algorithm || '—'}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Section>
        </div>
      )}

      {p?.cipher_suites?.length > 0 && (
        <div className="mt-4">
          <Section title={`Cipher Suites Accepted (${p.cipher_suites.length})`}>
            <div className="flex flex-wrap gap-1.5">
              {p.cipher_suites.map((suite) => (
                <Chip key={suite} tone={/^(ECDHE|DHE|TLS_)/.test(suite) ? 'blue' : 'red'}>
                  <Lock className="h-3 w-3 text-blue-600" />
                  {suite}
                </Chip>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-slate-500">Red: no forward secrecy (static RSA key exchange).</p>
          </Section>
        </div>
      )}

      <div className="mt-4">
        <Section title={`Findings (${group.findings.length})`}>
          {group.findings.length === 0 ? (
            <p className="text-xs text-slate-600">No findings for this endpoint.</p>
          ) : (
            <ul className="space-y-3">
              {group.findings.map((f) => (
                <li key={f.finding_id} className="text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#0B2249]">
                      {f.finding_name}
                      {f.affected_asset?.asset_name && (
                        <span className="font-normal text-slate-500"> · {f.affected_asset.asset_name}</span>
                      )}
                    </span>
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
        </Section>
      </div>
    </div>
  )
}

function ScanResults({ scanId, status }) {
  const finished = TERMINAL.has(status?.status)
  const { data, loading, error } = useApi(
    () =>
      finished
        ? Promise.all([
            api.assets(scanId, { provider: 'network', page_size: 200 }),
            api.findings(scanId, { page_size: 200 }),
          ])
        : Promise.resolve(null),
    [scanId, finished]
  )
  const groups = useMemo(() => (data ? groupByEndpoint(data[0].items, data[1].items) : []), [data])
  const [notice, setNotice] = useState(null)

  async function download(fn) {
    try {
      const name = await fn(scanId)
      setNotice({ ok: true, text: name ? `Downloaded ${name}` : 'Opened report' })
    } catch (err) {
      setNotice({ ok: false, text: err.message })
    }
    window.setTimeout(() => setNotice(null), 4000)
  }

  if (!status) return null

  const runs = status.provider_runs || []
  const run = runs[0]
  const unreachable = (run?.resources_unsupported || 0) + (run?.resources_inaccessible || 0)

  if (!finished) {
    return (
      <div className="QuantumCyberSafe-card space-y-4 rounded-2xl p-6">
        <div className="flex items-center gap-3">
          <LivePulseDot tone="gold" size="h-2.5 w-2.5" />
          <p className="font-display text-sm font-bold text-[#0B2249]">
            {titleCase(status.phase || status.status)}… {Math.round(status.progress_pct || 0)}%
          </p>
        </div>
        <p className="text-xs text-slate-500">
          Probing each TLS version and cipher suite separately; this usually takes 10–60 seconds per endpoint.
        </p>
        <div className="space-y-2 pt-1">
          <SkeletonShimmer className="h-10 w-full rounded-xl" />
          <SkeletonShimmer className="h-10 w-5/6 rounded-xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-600">
          Finished {formatDateTime(status.finished_at)}
          {typeof status.duration_seconds === 'number' && ` in ${status.duration_seconds.toFixed(1)}s`}
          {run && ` · ${run.resources_inspected ?? 0}/${run.resources_discovered ?? 0} endpoints inspected`}
        </div>
        {(status.status === 'completed' || status.status === 'partial') && (
          <div className="flex flex-wrap items-center gap-2">
            {notice && (
              <span className={`text-xs font-semibold ${notice.ok ? 'text-emerald-700' : 'text-rose-600'}`}>{notice.text}</span>
            )}
            <button
              type="button"
              onClick={() => download(reports.html)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2249] transition hover:bg-blue-50"
            >
              <Eye className="h-3.5 w-3.5 text-blue-600" /> HTML report
            </button>
            <button
              type="button"
              onClick={() => download(reports.findingsCsv)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2249] transition hover:bg-blue-50"
            >
              <Download className="h-3.5 w-3.5 text-blue-600" /> Findings CSV
            </button>
          </div>
        )}
      </div>

      {(status.status === 'failed' || status.status === 'cancelled') && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          Scan {status.status}.{' '}
          {status.history?.length ? status.history[status.history.length - 1].message : ''}
        </div>
      )}

      {runs
        .filter((r) => r.status !== 'success' || r.message)
        .map((r) => (
          <div
            key={`${r.provider}-${r.label}`}
            className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800"
          >
            <span className="font-semibold">Collector {titleCase(r.status)}:</span> {r.message || 'No details reported.'}
          </div>
        ))}

      {loading && (
        <div className="flex justify-center py-10">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        </div>
      )}
      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{error.message}</div>}

      {!loading && data && groups.length === 0 && (
        <div className="QuantumCyberSafe-card rounded-2xl p-8 text-center">
          <AlertTriangle className="mx-auto h-7 w-7 text-amber-500" />
          <p className="mt-2 font-display text-sm font-bold text-[#0B2249]">No TLS endpoint could be inspected</p>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-600">
            {unreachable > 0
              ? `${unreachable} target(s) could not be resolved or reached from the QuantumCyberSafe server (DNS failure, connection refused, timeout, no TLS on the port, or a denied target).`
              : 'The scan finished without discovering any TLS endpoint.'}{' '}
            Check the host name and port and that the backend server can reach it.
          </p>
        </div>
      )}

      {groups.map((g) => (
        <EndpointReport key={g.key} group={g} />
      ))}

      {run?.limitations?.length > 0 && (
        <div className="rounded-xl border border-blue-100 bg-white px-4 py-3 text-[11px] text-slate-500">
          <p className="font-semibold text-slate-600">Scanner limitations</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            {run.limitations.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default function TlsScanner() {
  const [targetsInput, setTargetsInput] = useState('')
  const [portsInput, setPortsInput] = useState('443')
  const [exposure, setExposure] = useState('internet')
  const [formError, setFormError] = useState('')
  const [starting, setStarting] = useState(false)
  const [activeScanId, setActiveScanId] = useState(null)
  const [status, setStatus] = useState(null)

  const history = useApi(() => api.listScans({ page_size: 50 }), [])
  const tlsScans = (history.data?.items || []).filter((s) => TLS_NAME.test(s.name || ''))
  const selectedId = activeScanId || tlsScans[0]?.id || null

  // Poll the selected scan until it reaches a terminal state.
  useEffect(() => {
    if (!selectedId) return undefined
    let cancelled = false
    let timer
    async function tick() {
      try {
        const s = await api.scanStatus(selectedId)
        if (cancelled) return
        setStatus(s)
        if (!TERMINAL.has(s.status)) timer = window.setTimeout(tick, 2000)
        else history.reload({ silent: true })
      } catch (err) {
        if (!cancelled) setStatus({ id: selectedId, status: 'failed', history: [{ message: err.message }] })
      }
    }
    tick()
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId])

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    const targets = parseTargets(targetsInput)
    const ports = parsePorts(portsInput)
    if (!targets.length) return setFormError('Enter at least one host, IP or host:port.')
    if (!ports) return setFormError('Ports must be numbers between 1 and 65535, separated by commas.')
    setStarting(true)
    try {
      const scan = await api.createScan({
        name: `${NAME_PREFIX}${targets.join(', ')}`.slice(0, 200),
        options: { kind: 'tls_scanner' },
        providers: [
          {
            provider: 'network',
            label: 'tls-scanner',
            auth_method: 'none',
            settings: { targets, tls_ports: ports, ssh_ports: [], exposure },
          },
        ],
      })
      setStatus(null)
      setActiveScanId(scan.id)
      history.reload({ silent: true })
    } catch (err) {
      setFormError(err.message)
    } finally {
      setStarting(false)
    }
  }

  const scanning = status && selectedId === status.id && !TERMINAL.has(status.status)
  const selectedScan = tlsScans.find((s) => s.id === selectedId)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
          <span>Protection</span>
          <span className="h-1 w-1 rounded-full bg-blue-600" />
          <span>Live TLS Handshake Probe</span>
        </div>
        <div className="flex items-center gap-3 pt-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
            <Globe className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2249] sm:text-3xl">TLS Scanner</h1>
        </div>
        <p className="max-w-2xl text-sm text-slate-600">
          Run a live, read-only scan of any endpoint: accepted TLS versions, cipher suites, key exchange, certificate
          chain and quantum exposure. Results are stored as a scan with its own reports.
        </p>
      </div>

      {/* Input */}
      <div className="QuantumCyberSafe-card rounded-2xl p-5">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Radar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-600" />
            <input
              type="text"
              value={targetsInput}
              onChange={(e) => setTargetsInput(e.target.value)}
              placeholder="Hosts, IPs or host:port, comma separated (e.g. example.com, 10.0.0.5:8443)"
              aria-label="Endpoints to scan"
              className="h-11 w-full rounded-xl border border-blue-200 bg-[#F8FAFF] pl-10 pr-4 font-mono text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <input
            type="text"
            value={portsInput}
            onChange={(e) => setPortsInput(e.target.value)}
            aria-label="TLS ports"
            title="TLS ports to probe (used for targets without an explicit :port)"
            placeholder="443"
            className="h-11 w-full rounded-xl border border-blue-200 bg-[#F8FAFF] px-3 font-mono text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 lg:w-32"
          />
          <select
            value={exposure}
            onChange={(e) => setExposure(e.target.value)}
            aria-label="Exposure"
            className="h-11 rounded-xl border border-blue-200 bg-[#F8FAFF] px-3 text-xs font-semibold text-[#0B2249] focus:border-blue-500 focus:outline-none"
          >
            <option value="internet">Internet-facing</option>
            <option value="internal">Internal</option>
            <option value="unknown">Unknown exposure</option>
          </select>
          <TactileButton
            type="submit"
            disabled={starting || scanning || !targetsInput.trim()}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 text-xs font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-sky-600 disabled:opacity-50"
          >
            {scanning ? <LivePulseDot tone="gold" size="h-2 w-2" /> : <RefreshCw className={`h-4 w-4 ${starting ? 'animate-spin' : ''}`} />}
            <span>{scanning ? 'Scanning…' : starting ? 'Starting…' : 'Scan Endpoint'}</span>
          </TactileButton>
        </form>
        {formError && <p className="mt-2 text-xs font-medium text-rose-600">{formError}</p>}
        <p className="mt-3 flex items-start gap-1.5 text-[11px] text-slate-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
          Scans run from the QuantumCyberSafe backend server&apos;s network, so internal hosts must be reachable from it. Only scan
          systems you own or are authorised to test.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {selectedId ? (
            <>
              {selectedScan && (
                <p className="mb-3 font-mono text-sm font-bold text-[#0B2249]">
                  {tlsLabel(selectedScan.name)}
                </p>
              )}
              <ScanResults key={selectedId} scanId={selectedId} status={status?.id === selectedId ? status : null} />
            </>
          ) : history.loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="QuantumCyberSafe-card rounded-2xl p-10 text-center">
              <Globe className="mx-auto h-8 w-8 text-blue-600" />
              <p className="mt-3 font-display text-sm font-bold text-[#0B2249]">No TLS scans yet</p>
              <p className="mt-1 text-xs text-slate-500">Enter an endpoint above to run your first scan.</p>
            </div>
          )}
        </div>

        {/* Scan history */}
        <div className="QuantumCyberSafe-card rounded-2xl p-6 lg:col-span-4">
          <div className="flex items-center gap-2 border-b border-blue-100 pb-4">
            <ShieldCheck className="h-4 w-4 text-blue-600" />
            <h2 className="font-display text-base font-bold text-[#0B2249]">Recent Endpoint Scans</h2>
          </div>
          {history.error && <p className="mt-4 text-xs text-rose-600">{history.error.message}</p>}
          {!history.loading && !history.error && tlsScans.length === 0 && (
            <p className="mt-4 text-xs text-slate-500">No previous TLS scans.</p>
          )}
          <div className="mt-4 space-y-2.5">
            {tlsScans.map((item) => {
              const isSelected = item.id === selectedId
              const sev = item.totals?.findings_by_severity
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === selectedId) return
                    setStatus(null)
                    setActiveScanId(item.id)
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition ${
                    isSelected ? 'border-blue-500 bg-blue-50/70' : 'border-blue-100 bg-[#F8FAFF] hover:border-blue-300'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-bold text-[#0B2249]">
                      {tlsLabel(item.name)}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">
                      {formatRelative(item.finished_at || item.created_at)}
                      {sev && ` · ${sev.high + sev.critical} high/critical, ${item.totals.assets} assets`}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      SCAN_STATUS_STYLES[item.status] || SCAN_STATUS_STYLES.cancelled
                    }`}
                  >
                    {titleCase(item.status)}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
