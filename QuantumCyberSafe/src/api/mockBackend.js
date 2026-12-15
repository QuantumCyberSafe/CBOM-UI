// Standalone browser-side fallback engine for QuantumCyberSafe when the backend server is offline.
// Shares deterministic CBOM seed and calculation logic with server/ via ./cbomEngine.js.

import {
  buildCbomDocument,
  buildFindingsCsv,
  buildHtmlReport,
  buildTlsScanAssetsAndFindings,
  computeOverviewForScan,
  findScan,
  makeDefaultState,
  makeInitialAssets,
  makeInitialFindings,
  paginate,
  SEVERITY_RANK,
} from './cbomEngine'

const STORAGE_KEY = 'QuantumCyberSafe.standalone.v1'

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && Array.isArray(parsed.scans) && Array.isArray(parsed.configurations)) {
        return parsed
      }
    }
  } catch {
    /* ignore corrupt storage */
  }
  const initial = makeDefaultState()
  saveState(initial)
  return initial
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* ignore quota errors */
  }
}

function recordAudit(state, action, targetType, targetId, details) {
  state.auditLogs.unshift({
    id: `log-${Date.now()}`,
    at: new Date().toISOString(),
    action,
    user_email: 'workspace@QuantumCyberSafe.io',
    target_type: targetType,
    target_id: targetId,
    details,
  })
}

export const mockApi = {
  async systemStatus() {
    return { status: 'ok', mode: 'standalone' }
  },

  async overview(scanId) {
    const state = loadState()
    const scan = findScan(state, scanId)
    return computeOverviewForScan(state, scan)
  },

  async listScans(query = {}) {
    const state = loadState()
    const list = state.scans.map((s) => ({
      id: s.id,
      name: s.name,
      configuration_id: s.configuration_id,
      status: s.status,
      progress_pct: s.progress_pct,
      providers: s.providers,
      totals: s.totals,
      started_at: s.started_at,
      created_at: s.created_at,
      finished_at: s.finished_at,
      error_summary: s.error_summary || null,
    }))
    return paginate(list, query.page, query.page_size)
  },

  async getScan(id) {
    const state = loadState()
    const s = findScan(state, id)
    if (!s) throw new Error(`Scan ${id} not found`)
    return {
      id: s.id,
      name: s.name,
      configuration_id: s.configuration_id,
      status: s.status,
      progress_pct: s.progress_pct,
      providers: s.providers,
      totals: s.totals,
      started_at: s.started_at,
      created_at: s.created_at,
      finished_at: s.finished_at,
    }
  },

  async scanStatus(id) {
    const state = loadState()
    const s = findScan(state, id)
    if (!s) throw new Error(`Scan ${id} not found`)
    return {
      id: s.id,
      status: s.status,
      phase: s.phase || s.status,
      progress_pct: s.progress_pct ?? 100,
      started_at: s.started_at,
      finished_at: s.finished_at,
      duration_seconds: s.duration_seconds ?? 4.2,
      provider_runs: s.provider_runs || [],
      history: s.history || [],
    }
  },

  async createScan(payload = {}) {
    const state = loadState()
    const now = new Date().toISOString()
    const id = `scan-${Date.now()}`
    const isTls = payload.options?.kind === 'tls_scanner'

    let assets
    let findings
    let providers
    let providerRuns

    if (isTls) {
      const built = buildTlsScanAssetsAndFindings(payload)
      assets = built.assets
      findings = built.findings
      providers = ['network']
      providerRuns = [
        {
          provider: 'network',
          label: 'tls-scanner',
          status: 'success',
          resources_discovered: assets.filter((a) => a.asset_type === 'protocol').length,
          resources_inspected: assets.filter((a) => a.asset_type === 'protocol').length,
          resources_unsupported: 0,
          resources_inaccessible: 0,
          assets_found: assets.length,
          message: null,
        },
      ]
    } else {
      assets = makeInitialAssets()
      findings = makeInitialFindings(assets)
      const cfg = payload.configuration_id
        ? state.configurations.find((c) => c.id === payload.configuration_id)
        : null
      const enabledProviders = cfg ? cfg.providers.filter((p) => p.enabled) : payload.providers || []
      providers = [...new Set(enabledProviders.map((p) => p.provider))]
      if (!providers.length) providers = ['aws', 'azure', 'gcp', 'kubernetes', 'network']
      providerRuns = enabledProviders.map((p) => ({
        provider: p.provider,
        label: p.label,
        status: 'success',
        resources_discovered: 12,
        resources_inspected: 12,
        assets_found: assets.filter((a) => a.provider === p.provider).length || 2,
        message: null,
      }))
    }

    const scan = {
      id,
      name: payload.name || 'On-demand CBOM scan',
      configuration_id: payload.configuration_id || null,
      status: 'completed',
      phase: 'completed',
      progress_pct: 100,
      providers,
      started_at: now,
      created_at: now,
      finished_at: now,
      duration_seconds: isTls ? 2.4 : 6.8,
      totals: { assets: assets.length, findings: findings.length },
      assets,
      findings,
      provider_runs: providerRuns,
      history: [{ at: now, message: 'Scan completed.' }],
    }

    state.scans.unshift(scan)
    recordAudit(state, 'scan.create', 'scan', id, { providers, status: 'completed' })
    saveState(state)
    return {
      id: scan.id,
      name: scan.name,
      configuration_id: scan.configuration_id,
      status: scan.status,
      progress_pct: scan.progress_pct,
      providers: scan.providers,
      totals: scan.totals,
      started_at: scan.started_at,
      created_at: scan.created_at,
      finished_at: scan.finished_at,
    }
  },

  async cancelScan(id) {
    const state = loadState()
    const s = findScan(state, id)
    if (s && s.status !== 'completed') {
      s.status = 'cancelled'
      s.finished_at = new Date().toISOString()
      recordAudit(state, 'scan.cancel', 'scan', id, { status: 'cancelled' })
      saveState(state)
    }
    return { id, status: s?.status || 'cancelled' }
  },

  async assets(scanId, query = {}) {
    const state = loadState()
    const scan = findScan(state, scanId)
    let list = scan?.assets ? [...scan.assets] : []

    if (query.quantum_classification) {
      list = list.filter((a) => a.quantum_classification === query.quantum_classification)
    }
    if (query.asset_type) {
      list = list.filter((a) => a.asset_type === query.asset_type)
    }
    if (query.provider) {
      list = list.filter((a) => a.provider === query.provider)
    }
    if (query.q) {
      const q = String(query.q).toLowerCase()
      list = list.filter((a) =>
        [a.asset_name, a.algorithm, a.algorithm_family, a.provider, a.location?.service, a.location?.host]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q))
      )
    }

    return paginate(list, query.page, query.page_size)
  },

  async findings(scanId, query = {}) {
    const state = loadState()
    const scan = findScan(state, scanId)
    let list = scan?.findings ? [...scan.findings] : []

    if (query.asset_id) {
      list = list.filter((f) => f.affected_asset?.asset_id === query.asset_id)
    }
    if (query.severity) {
      list = list.filter((f) => f.severity === query.severity)
    }
    if (query.provider) {
      list = list.filter((f) => f.provider === query.provider)
    }
    if (query.q) {
      const q = String(query.q).toLowerCase()
      list = list.filter((f) =>
        [f.finding_name, f.description, f.recommendation, f.affected_asset?.asset_name, f.provider]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q))
      )
    }

    list.sort((a, b) => (SEVERITY_RANK[b.severity] ?? 0) - (SEVERITY_RANK[a.severity] ?? 0))
    return paginate(list, query.page, query.page_size)
  },

  async pqReadiness(scanId) {
    const state = loadState()
    const scan = findScan(state, scanId)
    return computeOverviewForScan(state, scan).readiness
  },

  async listConfigurations(query = {}) {
    const state = loadState()
    return paginate(state.configurations, query.page, query.page_size || 100)
  },

  async getConfiguration(id) {
    const state = loadState()
    const cfg = state.configurations.find((c) => c.id === id)
    if (!cfg) throw new Error(`Configuration ${id} not found`)
    return cfg
  },

  async createConfiguration(payload) {
    const state = loadState()
    const now = new Date().toISOString()
    const cfg = {
      id: `cfg-${Date.now()}`,
      name: payload.name,
      description: payload.description || '',
      options: payload.options || {},
      providers: (payload.providers || []).map((p, i) => ({
        ...p,
        id: p.id || `prv-${Date.now()}-${i}`,
        credentials_configured: Boolean(p.credentials && Object.keys(p.credentials).length),
        credentials_last_validated_at: now,
      })),
    }
    state.configurations.push(cfg)
    recordAudit(state, 'configuration.create', 'configuration', cfg.id, {
      providers: cfg.providers.map((p) => p.provider),
    })
    saveState(state)
    return cfg
  },

  async updateConfiguration(id, payload) {
    const state = loadState()
    const idx = state.configurations.findIndex((c) => c.id === id)
    if (idx === -1) throw new Error(`Configuration ${id} not found`)
    const existing = state.configurations[idx]
    const prevById = Object.fromEntries((existing.providers || []).map((p) => [p.id, p]))
    const providers = (payload.providers || []).map((p, i) => {
      const prev = p.id ? prevById[p.id] : null
      const hasNewSecrets = Boolean(p.credentials && Object.keys(p.credentials).length)
      return {
        ...prev,
        ...p,
        id: p.id || `prv-${Date.now()}-${i}`,
        credentials_configured: hasNewSecrets || Boolean(prev?.credentials_configured),
        credentials_last_validated_at: hasNewSecrets ? new Date().toISOString() : prev?.credentials_last_validated_at,
      }
    })
    const updated = { ...existing, ...payload, providers }
    state.configurations[idx] = updated
    recordAudit(state, 'configuration.update', 'configuration', id, {
      providers: providers.map((p) => p.provider),
    })
    saveState(state)
    return updated
  },

  async deleteConfiguration(id) {
    const state = loadState()
    state.configurations = state.configurations.filter((c) => c.id !== id)
    recordAudit(state, 'configuration.delete', 'configuration', id, {})
    saveState(state)
    return null
  },

  async validateCredentials(body = {}) {
    const state = loadState()
    const targetId = body.configuration_id || body.provider_config_id || 'inline'
    recordAudit(state, 'credentials.validate', 'configuration', targetId, { status: 'valid' })
    saveState(state)
    return {
      ok: true,
      valid: true,
      status: 'valid',
      message: 'Connection verified in standalone workspace mode.',
      checked_at: new Date().toISOString(),
    }
  },

  async auditLogs(query = {}) {
    const state = loadState()
    let list = [...state.auditLogs]
    if (query.action) {
      list = list.filter((e) => e.action.startsWith(query.action))
    }
    return paginate(list, query.page, query.page_size || 50)
  },
}

function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
  return filename
}

export const mockReports = {
  async cbom(scanId) {
    const state = loadState()
    const scan = findScan(state, scanId)
    return triggerDownload('cbom.cdx.json', JSON.stringify(buildCbomDocument(scan), null, 2), 'application/json')
  },

  async summary(scanId) {
    const state = loadState()
    const scan = findScan(state, scanId)
    const ov = computeOverviewForScan(state, scan)
    return triggerDownload('summary.json', JSON.stringify(ov, null, 2), 'application/json')
  },

  async findingsCsv(scanId) {
    const state = loadState()
    const scan = findScan(state, scanId)
    return triggerDownload('cbom-findings.csv', buildFindingsCsv(scan), 'text/csv;charset=utf-8;')
  },

  async findingsJson(scanId) {
    const state = loadState()
    const scan = findScan(state, scanId)
    return triggerDownload('cbom-findings.json', JSON.stringify(scan?.findings || [], null, 2), 'application/json')
  },

  async html(scanId) {
    const state = loadState()
    const scan = findScan(state, scanId)
    const html = buildHtmlReport(state, scan, scanId)
    const win = window.open('', '_blank')
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
    if (win) win.location.href = url
    else window.location.href = url
    return 'report.html'
  },
}
