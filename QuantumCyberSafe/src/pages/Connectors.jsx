import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  FileJson,
  KeyRound,
  Loader2,
  Pencil,
  Play,
  Plug,
  Plus,
  Power,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react'
import { api, reports } from '../api/client'
import {
  buildProviderConfig,
  fieldsFor,
  initialForm,
  MANAGED_CONFIG_NAME,
  MANAGED_OPTION,
  missingRequired,
  PROVIDER_CATALOG,
  PROVIDER_ORDER,
  unchangedProviderConfig,
} from '../api/connectors'
import { formatDateTime, formatRelative, SCAN_STATUS_STYLES, titleCase } from '../api/format'
import { useApi } from '../api/useApi'
import { LivePulseDot, RevealSection, SkeletonShimmer, StaggerContainer, StaggerItem, TactileButton } from '../components/animations'
import ConnectorLogo from '../components/ConnectorLogo'

const FINISHED = new Set(['completed', 'partial', 'failed', 'cancelled'])

const STATUS_BADGE = {
  connected: ['Connected', 'border-emerald-200 bg-emerald-50 text-emerald-700'],
  attention: ['Attention', 'border-rose-200 bg-rose-50 text-rose-700'],
  not_connected: ['Not scanned yet', 'border-slate-200 bg-slate-50 text-slate-600'],
  disabled: ['Disabled', 'border-slate-200 bg-slate-100 text-slate-500'],
}

const RUN_STYLES = {
  success: 'text-emerald-700',
  partial: 'text-amber-700',
  failed: 'text-rose-700',
  skipped: 'text-slate-500',
  cancelled: 'text-slate-500',
}

const INPUT =
  'w-full rounded-xl border border-blue-200 bg-[#F8FAFF] px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20'

// ------------------------------------------------------------------ helpers --

function ValidationResult({ result }) {
  if (!result) return null
  if (result.error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{result.error}</div>
    )
  }
  const ok = result.valid
  return (
    <div
      className={`space-y-1.5 rounded-xl border px-3 py-2.5 text-xs ${
        ok ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-amber-200 bg-amber-50 text-amber-800'
      }`}
    >
      <div className="flex items-center gap-1.5 font-semibold">
        {ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
        {ok ? 'Connection verified' : titleCase(result.status)}: {result.message || (ok ? 'Read-only access confirmed.' : '')}
      </div>
      {Object.keys(result.identity || {}).length > 0 && (
        <div className="font-mono text-[11px]">
          {Object.entries(result.identity)
            .map(([k, v]) => `${k}: ${v}`)
            .join(' · ')}
        </div>
      )}
      {result.checks?.length > 0 && (
        <ul className="space-y-0.5">
          {result.checks.map((c) => (
            <li key={c.check} className="flex items-start gap-1.5 font-mono text-[11px]">
              {c.passed ? (
                <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />
              ) : (
                <XCircle className="mt-0.5 h-3 w-3 shrink-0 text-rose-600" />
              )}
              <span>
                {c.check}
                {c.detail ? `: ${c.detail}` : ''}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Field({ field, value, onChange, storedSecret }) {
  const label = (
    <span className="mb-1 block text-[11px] font-semibold text-slate-600">
      {field.label}
      {field.required && <span className="text-rose-500"> *</span>}
    </span>
  )
  const placeholder = storedSecret ? 'Stored securely. Leave blank to keep.' : field.placeholder

  if (field.type === 'bool') {
    return (
      <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
        {field.label}
      </label>
    )
  }
  if (field.type === 'select') {
    return (
      <label className="block">
        {label}
        <select className={INPUT} value={value} onChange={(e) => onChange(e.target.value)}>
          {field.options.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </label>
    )
  }
  if (field.type === 'multiselect') {
    const selected = new Set(value || [])
    return (
      <div>
        {label}
        <div className="flex flex-wrap gap-1.5">
          {field.options.map(([v, l]) => (
            <button
              key={v}
              type="button"
              onClick={() => {
                const next = new Set(selected)
                if (next.has(v)) next.delete(v)
                else next.add(v)
                onChange(field.options.map(([o]) => o).filter((o) => next.has(o)))
              }}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                selected.has(v) ? 'border-blue-500 bg-blue-600 text-white' : 'border-blue-200 bg-white text-slate-600'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
    )
  }
  if (field.type === 'textarea' || field.type === 'repos') {
    return (
      <label className="block">
        {label}
        <textarea
          className={`${INPUT} h-24 font-mono`}
          value={value}
          placeholder={placeholder}
          spellCheck={false}
          autoComplete="off"
          onChange={(e) => onChange(e.target.value)}
        />
        {field.file && (
          <span className="mt-1 inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700">
            <Upload className="h-3 w-3" />
            <input
              type="file"
              accept={field.file === '*' ? undefined : field.file}
              className="w-48 text-[11px]"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (file) onChange(await file.text())
                e.target.value = ''
              }}
            />
          </span>
        )}
      </label>
    )
  }
  return (
    <label className="block">
      {label}
      <input
        className={INPUT}
        type={field.type === 'password' ? 'password' : field.type === 'number' ? 'number' : 'text'}
        autoComplete={field.type === 'password' ? 'new-password' : 'off'}
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}

// --------------------------------------------------------------- form modal --

function ConnectorModal({ provider, existing, takenLabels, onClose, onSave }) {
  const cat = PROVIDER_CATALOG[provider]
  const [form, setForm] = useState(() => initialForm(provider, existing))
  const [busy, setBusy] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const method = cat.authMethods[form.authMethod]
  const { settings, credentials } = fieldsFor(provider, form.authMethod)
  const keeping = existing?.credentials_configured && existing.auth_method === form.authMethod
  const enteredSecret = credentials.some((f) => String(form.secrets[f.key] ?? '').trim() !== '')

  const setValue = (k) => (v) => setForm((f) => ({ ...f, values: { ...f.values, [k]: v } }))
  const setSecret = (k) => (v) => setForm((f) => ({ ...f, secrets: { ...f.secrets, [k]: v } }))

  function check() {
    const missing = missingRequired(form, existing)
    if (missing.length) return `Required: ${missing.join(', ')}`
    const label = form.label.trim() || provider
    if (takenLabels.has(label)) return `Another ${cat.short} connector is already named "${label}".`
    return ''
  }

  async function handleTest() {
    const problem = check()
    if (problem) return setError(problem)
    setError('')
    setBusy('test')
    setResult(null)
    try {
      // Stored credentials can only be tested through the saved entry; typed ones are tested inline.
      const body =
        keeping && !enteredSecret
          ? { configuration_id: existing.configuration_id, provider_config_id: existing.id }
          : { provider_config: buildProviderConfig(form, null) }
      setResult(await api.validateCredentials(body))
    } catch (err) {
      setResult({ error: err.message })
    } finally {
      setBusy('')
    }
  }

  async function handleSave() {
    const problem = check()
    if (problem) return setError(problem)
    setError('')
    setBusy('save')
    try {
      await onSave(buildProviderConfig(form, existing))
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-blue-100 bg-[#F8FAFF] px-5 py-4">
          <div className="flex items-center gap-3">
            <ConnectorLogo connectorId={cat.logoId} shortCode={cat.short} size="sm" />
            <div>
              <h2 className="font-display text-base font-bold text-[#0B2249]">
                {existing ? 'Edit' : 'Connect'} {cat.name}
              </h2>
              <p className="text-[11px] text-slate-500">{cat.description}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold text-slate-600">Connector name</span>
              <input
                className={INPUT}
                value={form.label}
                disabled={Boolean(existing)}
                onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                placeholder={`e.g. ${provider}-prod`}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold text-slate-600">Authentication</span>
              <select
                className={INPUT}
                value={form.authMethod}
                onChange={(e) => {
                  setResult(null)
                  setForm((f) => ({ ...f, authMethod: e.target.value, secrets: {} }))
                }}
              >
                {Object.entries(cat.authMethods).map(([k, m]) => (
                  <option key={k} value={k}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {method?.help && <p className="rounded-xl bg-blue-50 px-3 py-2 text-[11px] text-blue-800">{method.help}</p>}

          {credentials.length > 0 && (
            <div className="space-y-3 rounded-xl border border-blue-100 p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-700">
                <KeyRound className="h-3.5 w-3.5" /> Credentials
                {keeping && <span className="font-medium normal-case text-emerald-700">· stored, encrypted</span>}
              </p>
              {credentials.map((f) => (
                <Field key={f.key} field={f} value={form.secrets[f.key] ?? ''} onChange={setSecret(f.key)} storedSecret={keeping} />
              ))}
              <p className="text-[10.5px] text-slate-500">
                Credentials are sent once over the API, encrypted on the server and never shown again. Use a
                read-only identity.
              </p>
            </div>
          )}

          {form.authMethod !== 'fixture' && settings.length > 0 && (
            <div className="space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Scope</p>
              {settings.map((f) => (
                <Field key={f.key} field={f} value={form.values[f.key]} onChange={setValue(f.key)} />
              ))}
            </div>
          )}

          <p className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
            <span className="font-semibold">Required permissions: </span>
            {cat.permissions}
          </p>

          <ValidationResult result={result} />
          {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</div>}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-blue-100 bg-[#F8FAFF] px-5 py-3.5">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input type="checkbox" checked={form.enabled} onChange={(e) => setForm((f) => ({ ...f, enabled: e.target.checked }))} />
            Include in scans
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleTest}
              disabled={Boolean(busy)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50"
            >
              {busy === 'test' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
              Test connection
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={Boolean(busy)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white hover:from-blue-700 hover:to-sky-600 disabled:opacity-50"
            >
              {busy === 'save' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save connector
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// -------------------------------------------------------------- scan panel --

function ScanPanel({ scan, status, onCancel }) {
  if (!scan) return null
  const running = !FINISHED.has(status?.status || scan.status)
  const runs = status?.provider_runs || []
  const current = status || scan
  return (
    <div className="QuantumCyberSafe-card rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-100 pb-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B2249]">
            {running && <LivePulseDot tone="gold" size="h-2 w-2" />}
            <span>{running ? 'Scan in progress' : 'Latest connector scan'}</span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${
                SCAN_STATUS_STYLES[current.status] || SCAN_STATUS_STYLES.cancelled
              }`}
            >
              {running && <Loader2 className="h-3 w-3 animate-spin" />}
              {titleCase(current.status)}
              {running && ` · ${titleCase(current.phase || '')} ${Math.round(current.progress_pct || 0)}%`}
            </span>
          </h2>
          {running && runs.length === 0 && (
            <div className="mt-3 space-y-2">
              <SkeletonShimmer className="h-8 w-64 rounded-lg" />
            </div>
          )}
          <p className="mt-0.5 text-[11px] text-slate-500">
            {scan.name} · started {formatDateTime(scan.started_at || scan.created_at)}
            {current.finished_at && ` · finished ${formatRelative(current.finished_at)}`}
          </p>
        </div>
        {running ? (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
          >
            Cancel scan
          </button>
        ) : (
          (current.status === 'completed' || current.status === 'partial') && (
            <div className="flex flex-wrap gap-2">
              <Link to="/" className="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">
                View dashboard
              </Link>
              <Link
                to="/cbom-inventory"
                className="rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
              >
                CBOM inventory
              </Link>
              <button
                type="button"
                onClick={() => reports.cbom(scan.id).catch(() => {})}
                className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
              >
                <FileJson className="h-3.5 w-3.5" /> CBOM
              </button>
            </div>
          )
        )}
      </div>

      {running && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-blue-100">
          <div className="h-full bg-gradient-to-r from-blue-600 to-sky-500 transition-all" style={{ width: `${current.progress_pct || 2}%` }} />
        </div>
      )}

      {runs.length > 0 && (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-blue-100 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2">Connector</th>
                <th className="py-2">Result</th>
                <th className="py-2">Resources</th>
                <th className="py-2">Assets</th>
                <th className="py-2">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50">
              {runs.map((r) => (
                <tr key={`${r.provider}-${r.label}`}>
                  <td className="py-2 pr-3 font-semibold text-[#0B2249]">
                    {PROVIDER_CATALOG[r.provider]?.short || r.provider} · {r.label}
                  </td>
                  <td className={`py-2 pr-3 font-semibold ${RUN_STYLES[r.status] || 'text-slate-600'}`}>{titleCase(r.status)}</td>
                  <td className="py-2 pr-3 font-mono text-slate-600">
                    {r.resources_inspected}/{r.resources_discovered} inspected
                    {r.resources_inaccessible ? `, ${r.resources_inaccessible} denied` : ''}
                  </td>
                  <td className="py-2 pr-3 font-mono text-slate-700">{r.assets_found}</td>
                  <td className="max-w-[360px] py-2 text-[11px] text-slate-600">{r.message || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {status?.history?.length > 0 && FINISHED.has(current.status) && current.status !== 'completed' && (
        <p className="mt-2 text-[11px] text-slate-500">Last event: {status.history[status.history.length - 1].message}</p>
      )}
    </div>
  )
}

// --------------------------------------------------------------------- page --

export default function Connectors() {
  const configs = useApi(() => api.listConfigurations(), [])
  const overview = useApi(() => api.overview(), [])
  const [modal, setModal] = useState(null) // { provider, existing? }
  const [notice, setNotice] = useState(null)
  const [busy, setBusy] = useState('')
  const [validation, setValidation] = useState({}) // providerConfigId -> result
  const [scan, setScan] = useState(null)
  const [scanStatus, setScanStatus] = useState(null)

  const all = configs.data?.items || []
  const managed = all.find((c) => c.options?.managed_by === MANAGED_OPTION.managed_by)
  const others = all.filter((c) => c !== managed)
  const connectors = managed?.providers || []
  const connectorStatus = useMemo(
    () => Object.fromEntries((overview.data?.connectors?.items || []).map((c) => [c.id, c])),
    [overview.data]
  )

  // Find the latest scan of the managed configuration (to show progress/results after a reload).
  useEffect(() => {
    if (!managed?.id || scan) return
    api
      .listScans({ page_size: 25 })
      .then((page) => {
        const latest = page.items.find((s) => s.configuration_id === managed.id)
        if (latest) setScan(latest)
      })
      .catch(() => {})
  }, [managed?.id, scan])

  // Poll the scan until it finishes.
  useEffect(() => {
    if (!scan?.id) return undefined
    let stop = false
    let timer
    const tick = async () => {
      try {
        const st = await api.scanStatus(scan.id)
        if (stop) return
        setScanStatus(st)
        if (FINISHED.has(st.status)) {
          overview.reload({ silent: true })
          return
        }
      } catch {
        /* keep polling */
      }
      if (!stop) timer = window.setTimeout(tick, 2000)
    }
    tick()
    return () => {
      stop = true
      window.clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scan?.id])

  function flash(kind, text) {
    setNotice({ kind, text })
    window.setTimeout(() => setNotice(null), 6000)
  }

  async function saveProviders(providers) {
    if (!providers.length) {
      await api.deleteConfiguration(managed.id)
    } else if (managed) {
      await api.updateConfiguration(managed.id, {
        name: managed.name,
        description: managed.description,
        options: managed.options,
        providers,
      })
    } else {
      await api.createConfiguration({
        name: MANAGED_CONFIG_NAME,
        description: 'Connectors managed from the QuantumCyberSafe web UI',
        options: MANAGED_OPTION,
        providers,
      })
    }
    await Promise.all([configs.reload({ silent: true }), overview.reload({ silent: true })])
  }

  async function handleSave(cfg) {
    const existing = modal.existing
    const providers = connectors.map((p) => (existing && p.id === existing.id ? cfg : unchangedProviderConfig(p)))
    if (!existing) providers.push(cfg)
    await saveProviders(providers)
    flash('ok', `${PROVIDER_CATALOG[cfg.provider].short} connector "${cfg.label}" saved.`)
  }

  async function runAction(key, fn, okText) {
    setBusy(key)
    try {
      await fn()
      if (okText) flash('ok', okText)
    } catch (err) {
      flash('error', err.message)
    } finally {
      setBusy('')
    }
  }

  const toggle = (p) =>
    runAction(
      `toggle:${p.id}`,
      () => saveProviders(connectors.map((x) => unchangedProviderConfig(x, x.id === p.id ? { enabled: !p.enabled } : {}))),
      `${p.label} ${p.enabled ? 'disabled' : 'enabled'}.`
    )

  const remove = (p) => {
    if (!window.confirm(`Delete connector "${p.label}" and its stored credentials? Past scan results are kept.`)) return
    runAction(
      `delete:${p.id}`,
      () => saveProviders(connectors.filter((x) => x.id !== p.id).map((x) => unchangedProviderConfig(x))),
      `${p.label} deleted.`
    )
  }

  const test = (p) =>
    runAction(`test:${p.id}`, async () => {
      try {
        const r = await api.validateCredentials({ configuration_id: managed.id, provider_config_id: p.id })
        setValidation((v) => ({ ...v, [p.id]: r }))
      } catch (err) {
        setValidation((v) => ({ ...v, [p.id]: { error: err.message } }))
      }
    })

  const startScan = (configurationId, name) =>
    runAction('scan', async () => {
      const s = await api.createScan({ configuration_id: configurationId, name })
      setScanStatus(null)
      setScan(s)
    })

  const cancelScan = () => runAction('cancel', () => api.cancelScan(scan.id), 'Cancellation requested.')

  const enabledCount = connectors.filter((p) => p.enabled).length
  const scanRunning = scan && !FINISHED.has(scanStatus?.status || scan.status)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
            <span>Discovery</span>
            <span className="h-1 w-1 rounded-full bg-blue-600" />
            <span>Data Sources</span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
              <Plug className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2249] sm:text-3xl">Connectors</h1>
          </div>
          <p className="max-w-2xl text-sm text-slate-600">
            Connect your cloud accounts and infrastructure with read-only credentials, then run a scan to discover
            cryptographic assets and weaknesses and build the CBOM. All enabled connectors are scanned together into
            one result set.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
          <button
            type="button"
            onClick={() => {
              configs.reload()
              overview.reload()
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0B2249] hover:bg-blue-50"
          >
            <RefreshCw className="h-4 w-4 text-blue-600" /> Refresh
          </button>
          <TactileButton
            type="button"
            disabled={!managed || enabledCount === 0 || busy === 'scan' || scanRunning}
            onClick={() => startScan(managed.id, `Connector scan ${new Date().toLocaleString()}`)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:from-blue-700 hover:to-sky-600 disabled:opacity-50"
          >
            {busy === 'scan' || scanRunning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            Scan {enabledCount || ''} enabled connector{enabledCount === 1 ? '' : 's'}
          </TactileButton>
        </div>
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
            notice.kind === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          {notice.kind === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
          {notice.text}
        </div>
      )}

      {configs.error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{configs.error.message}</div>
      )}

      <ScanPanel scan={scan} status={scanStatus} onCancel={cancelScan} />

      {/* Configured connectors */}
      <RevealSection as="div" className="QuantumCyberSafe-card rounded-2xl p-5">
        <div className="flex items-center justify-between border-b border-blue-100 pb-3">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B2249]">
            Your connectors ({connectors.length})
            {configs.loading && <Loader2 className="h-4 w-4 animate-spin text-blue-600" />}
          </h2>
        </div>

        {!configs.loading && connectors.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No connectors yet. Add one from the catalog below.</p>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {connectors.map((p) => {
              const cat = PROVIDER_CATALOG[p.provider]
              const st = connectorStatus[p.id]
              const [badge, badgeStyle] = STATUS_BADGE[p.enabled ? st?.status || 'not_connected' : 'disabled']
              const run = scanStatus?.provider_runs?.find((r) => r.provider === p.provider && r.label === p.label)
              return (
                <div key={p.id} className="rounded-2xl border border-blue-100 bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <ConnectorLogo connectorId={cat?.logoId} shortCode={cat?.short || p.provider} size="sm" />
                      <div>
                        <div className="font-display text-sm font-bold text-[#0B2249]">{p.label}</div>
                        <div className="text-[11px] text-slate-500">
                          {cat?.name || p.provider} · {cat?.authMethods[p.auth_method]?.label || p.auth_method}
                        </div>
                      </div>
                    </div>
                    <span className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${badgeStyle}`}>{badge}</span>
                  </div>

                  <div className="mt-3 space-y-1 text-[11px] text-slate-600">
                    {Object.keys(p.credential_identifiers || {}).length > 0 && (
                      <div className="font-mono">
                        {Object.entries(p.credential_identifiers)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(' · ')}
                      </div>
                    )}
                    <div>
                      Credentials:{' '}
                      {p.credentials_configured ? (
                        <span className="font-semibold text-emerald-700">
                          stored (encrypted)
                          {p.credentials_last_validated_at && `, verified ${formatRelative(p.credentials_last_validated_at)}`}
                        </span>
                      ) : (
                        <span className="text-slate-500">none required / server identity</span>
                      )}
                    </div>
                    <div>
                      Last scan:{' '}
                      {st?.last_run_finished_at
                        ? `${titleCase(st.last_run_status)} · ${formatRelative(st.last_run_finished_at)}`
                        : 'never'}
                      {run?.message && <span className="text-rose-600"> · {run.message}</span>}
                    </div>
                  </div>

                  {validation[p.id] && (
                    <div className="mt-3">
                      <ValidationResult result={validation[p.id]} />
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => test(p)}
                      disabled={Boolean(busy)}
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                    >
                      {busy === `test:${p.id}` ? <Loader2 className="h-3 w-3 animate-spin" /> : <ShieldCheck className="h-3 w-3" />}
                      Test
                    </button>
                    <button
                      type="button"
                      onClick={() => setModal({ provider: p.provider, existing: { ...p, configuration_id: managed.id } })}
                      disabled={Boolean(busy) || !cat}
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-blue-50 disabled:opacity-50"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => toggle(p)}
                      disabled={Boolean(busy)}
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-blue-50 disabled:opacity-50"
                    >
                      {busy === `toggle:${p.id}` ? <Loader2 className="h-3 w-3 animate-spin" /> : <Power className="h-3 w-3" />}
                      {p.enabled ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(p)}
                      disabled={Boolean(busy)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </RevealSection>

      {/* Catalog */}
      <RevealSection as="div" className="QuantumCyberSafe-card rounded-2xl p-5">
        <h2 className="border-b border-blue-100 pb-3 font-display text-base font-bold text-[#0B2249]">Add a connector</h2>
        <StaggerContainer className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {PROVIDER_ORDER.map((key) => {
            const cat = PROVIDER_CATALOG[key]
            return (
              <StaggerItem key={key}>
                <button
                  type="button"
                  onClick={() => setModal({ provider: key })}
                  className="flex h-full w-full items-start gap-3 rounded-2xl border border-blue-100 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-blue-300"
                >
                  <ConnectorLogo connectorId={cat.logoId} shortCode={cat.short} size="sm" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-bold text-[#0B2249]">{cat.name}</span>
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">{cat.category}</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{cat.description}</p>
                    <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600">
                      <Plus className="h-3 w-3" /> Connect
                    </span>
                  </div>
                </button>
              </StaggerItem>
            )
          })}
        </StaggerContainer>
      </RevealSection>

      {/* Catalog end */}
      {others.length > 0 && (
        <RevealSection as="div" className="QuantumCyberSafe-card rounded-2xl p-5">
          <h2 className="border-b border-blue-100 pb-3 font-display text-base font-bold text-[#0B2249]">
            Other saved scan configurations ({others.length})
          </h2>
          <ul className="mt-2 divide-y divide-blue-50">
            {others.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                <div>
                  <div className="font-semibold text-[#0B2249]">{c.name}</div>
                  <div className="text-[11px] text-slate-500">
                    {c.providers.map((p) => `${PROVIDER_CATALOG[p.provider]?.short || p.provider} (${p.label})`).join(', ')}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={Boolean(busy) || scanRunning}
                  onClick={() => startScan(c.id, c.name)}
                  className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                >
                  <Play className="h-3 w-3" /> Scan
                </button>
              </li>
            ))}
          </ul>
        </RevealSection>
      )}

      {modal && (
        <ConnectorModal
          provider={modal.provider}
          existing={modal.existing}
          takenLabels={
            new Set(connectors.filter((p) => p.provider === modal.provider && p.id !== modal.existing?.id).map((p) => p.label))
          }
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  )
}
