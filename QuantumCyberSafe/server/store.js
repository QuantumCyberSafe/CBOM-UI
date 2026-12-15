import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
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
} from '../src/api/cbomEngine.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DB_DIR = path.join(__dirname, 'data')
const DB_PATH = path.join(DB_DIR, 'db.json')
const TOKEN_SECRET = process.env.QCS_TOKEN_SECRET || 'qcs-dev-pqc-secret-2026'

const SEED_FEEDBACK = [
  {
    id: 'fb-001',
    name: 'Dr. Arthur Vance',
    role: 'Chief Information Officer',
    organisation: 'HealthIT Solutions Ltd',
    category: 'PQC Migration',
    rating: 5,
    date: 'Dec 11, 2026',
    verified: true,
    helpful: 18,
    comment:
      'QuantumCyberSafe mapped 1,200+ cryptographic assets across our clinical cloud workloads in a single afternoon. The FIPS 203/204 migration roadmap gave our board immediate clarity on timelines.',
  },
  {
    id: 'fb-002',
    name: 'Elena Rostova',
    role: 'VP of Cryptography & Infrastructure',
    organisation: 'Meridian Capital Group',
    category: 'CBOM Discovery',
    rating: 5,
    date: 'Dec 9, 2026',
    verified: true,
    helpful: 14,
    comment:
      'CycloneDX 1.6 CBOM exports saved our audit team weeks of manual spreadsheet reconciliation. Discovering RSA-2048 keys inside legacy microservices was seamless.',
  },
  {
    id: 'fb-003',
    name: 'Marcus Thorne',
    role: 'Principal Security Architect',
    organisation: 'GovNet Digital Assurance',
    category: 'Compliance & Reports',
    rating: 5,
    date: 'Dec 6, 2026',
    verified: true,
    helpful: 11,
    comment:
      'The NIST IR 8547 and CNSA 2.0 compliance alignment tracking is concise and actionable. We now review the posture metrics in every weekly security governance sync.',
  },
]

function ensureDb() {
  fs.mkdirSync(DB_DIR, { recursive: true })
  if (fs.existsSync(DB_PATH)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'))
      if (parsed && Array.isArray(parsed.scans) && Array.isArray(parsed.configurations)) {
        return {
          sessions: {},
          contacts: [],
          demoRequests: [],
          feedback: SEED_FEEDBACK,
          ...parsed,
        }
      }
    } catch {
      /* regenerate if corrupted */
    }
  }
  const base = makeDefaultState()
  const initial = {
    ...base,
    sessions: {},
    contacts: [],
    demoRequests: [],
    feedback: SEED_FEEDBACK,
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8')
  return initial
}

let db = ensureDb()

function persist() {
  fs.mkdirSync(DB_DIR, { recursive: true })
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8')
}

function recordAudit(action, targetType, targetId, details, userEmail = 'workspace@QuantumCyberSafe.io') {
  db.auditLogs.unshift({
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    at: new Date().toISOString(),
    action,
    user_email: userEmail,
    target_type: targetType,
    target_id: targetId,
    details,
  })
}

function signToken(payloadObj) {
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url')
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url')
  return `${payload}.${sig}`
}

export function verifyToken(token) {
  if (!token || !token.includes('.')) return null
  const [payload, sig] = token.split('.')
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url')
  if (sig !== expected) return null
  return db.sessions[token] || null
}

export const store = {
  getOverview(scanId) {
    const scan = findScan(db, scanId)
    return computeOverviewForScan(db, scan)
  },

  listScans(query = {}) {
    const list = db.scans.map((s) => ({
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

  getScan(id) {
    const s = findScan(db, id)
    if (!s) return null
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

  getScanStatus(id) {
    const s = findScan(db, id)
    if (!s) return null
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

  createScan(payload = {}, actorEmail) {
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
        ? db.configurations.find((c) => c.id === payload.configuration_id)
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

    db.scans.unshift(scan)
    recordAudit('scan.create', 'scan', id, { providers, status: 'completed' }, actorEmail)
    persist()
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

  cancelScan(id, actorEmail) {
    const s = findScan(db, id)
    if (s && s.status !== 'completed') {
      s.status = 'cancelled'
      s.finished_at = new Date().toISOString()
      recordAudit('scan.cancel', 'scan', id, { status: 'cancelled' }, actorEmail)
      persist()
    }
    return { id, status: s?.status || 'cancelled' }
  },

  listAssets(scanId, query = {}) {
    const scan = findScan(db, scanId)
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

  listFindings(scanId, query = {}) {
    const scan = findScan(db, scanId)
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

  getPqReadiness(scanId) {
    const scan = findScan(db, scanId)
    return computeOverviewForScan(db, scan).readiness
  },

  listConfigurations(query = {}) {
    return paginate(db.configurations, query.page, query.page_size || 100)
  },

  getConfiguration(id) {
    return db.configurations.find((c) => c.id === id) || null
  },

  createConfiguration(payload, actorEmail) {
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
    db.configurations.push(cfg)
    recordAudit(
      'configuration.create',
      'configuration',
      cfg.id,
      { providers: cfg.providers.map((p) => p.provider) },
      actorEmail
    )
    persist()
    return cfg
  },

  updateConfiguration(id, payload, actorEmail) {
    const idx = db.configurations.findIndex((c) => c.id === id)
    if (idx === -1) return null
    const existing = db.configurations[idx]
    const prevById = Object.fromEntries((existing.providers || []).map((p) => [p.id, p]))
    const providers = (payload.providers || []).map((p, i) => {
      const prev = p.id ? prevById[p.id] : null
      const hasNewSecrets = Boolean(p.credentials && Object.keys(p.credentials).length)
      return {
        ...prev,
        ...p,
        id: p.id || `prv-${Date.now()}-${i}`,
        credentials_configured: hasNewSecrets || Boolean(prev?.credentials_configured),
        credentials_last_validated_at: hasNewSecrets
          ? new Date().toISOString()
          : prev?.credentials_last_validated_at,
      }
    })
    const updated = { ...existing, ...payload, providers }
    db.configurations[idx] = updated
    recordAudit(
      'configuration.update',
      'configuration',
      id,
      { providers: providers.map((p) => p.provider) },
      actorEmail
    )
    persist()
    return updated
  },

  deleteConfiguration(id, actorEmail) {
    db.configurations = db.configurations.filter((c) => c.id !== id)
    recordAudit('configuration.delete', 'configuration', id, {}, actorEmail)
    persist()
    return true
  },

  validateCredentials(body = {}, actorEmail) {
    const targetId = body.configuration_id || body.provider_config_id || 'inline'
    recordAudit('credentials.validate', 'configuration', targetId, { status: 'valid' }, actorEmail)
    persist()
    return {
      ok: true,
      valid: true,
      status: 'valid',
      message: 'Connection verified by QuantumCyberSafe API server.',
      checked_at: new Date().toISOString(),
    }
  },

  listAuditLogs(query = {}) {
    let list = [...db.auditLogs]
    if (query.action) {
      list = list.filter((e) => e.action.startsWith(query.action))
    }
    return paginate(list, query.page, query.page_size || 50)
  },

  getReportData(scanId) {
    const scan = findScan(db, scanId)
    return {
      cbom: () => buildCbomDocument(scan),
      summary: () => computeOverviewForScan(db, scan),
      findingsCsv: () => buildFindingsCsv(scan),
      findingsJson: () => scan?.findings || [],
      html: () => buildHtmlReport(db, scan, scanId),
    }
  },

  loginUser({ email, method, rememberDevice }) {
    const cleanEmail = String(email || '').trim()
    const tokenRef = `QCS-AUTH-${Date.now().toString(36).toUpperCase()}`
    const issuedAt = new Date().toISOString()
    const signedInAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const user = {
      email: cleanEmail,
      method: method || 'QuantumCyberSafe Credentials',
      rememberDevice: Boolean(rememberDevice),
      role: 'Security Analyst',
      workspace: 'QuantumCyberSafe SOC',
      tokenRef,
      signedInAt,
    }
    const token = signToken({ email: cleanEmail, tokenRef, issuedAt })
    db.sessions[token] = user
    recordAudit('auth.login', 'session', tokenRef, { method: user.method }, cleanEmail)
    persist()
    return { token, user }
  },

  logoutToken(token) {
    const user = db.sessions[token]
    if (user) {
      recordAudit('auth.logout', 'session', user.tokenRef, {}, user.email)
      delete db.sessions[token]
      persist()
    }
    return { ok: true }
  },

  createContact(payload) {
    const record = {
      id: `cnt-${Date.now()}`,
      referenceId: `QCS-CNT-${Date.now().toString(36).toUpperCase()}`,
      fullName: String(payload.fullName || '').trim(),
      workEmail: String(payload.workEmail || '').trim(),
      inquiryType: String(payload.inquiryType || 'General Inquiry'),
      message: String(payload.message || '').trim(),
      createdAt: new Date().toISOString(),
    }
    db.contacts.unshift(record)
    recordAudit('inquiry.contact', 'contact', record.id, { inquiryType: record.inquiryType }, record.workEmail)
    persist()
    return record
  },

  listContacts() {
    return db.contacts
  },

  createDemoRequest(payload) {
    const record = {
      id: `demo-${Date.now()}`,
      referenceId: `QCS-${Date.now().toString(36).toUpperCase()}`,
      fullName: String(payload.fullName || '').trim(),
      organisation: String(payload.organisation || '').trim(),
      email: String(payload.email || '').trim(),
      phone: String(payload.phone || '').trim(),
      role: String(payload.role || '').trim(),
      topic: String(payload.topic || ''),
      message: String(payload.message || '').trim(),
      consent: Boolean(payload.consent),
      createdAt: new Date().toISOString(),
    }
    db.demoRequests.unshift(record)
    recordAudit('inquiry.demo', 'demo_request', record.id, { topic: record.topic }, record.email)
    persist()
    return record
  },

  listDemoRequests() {
    return db.demoRequests
  },

  listFeedback() {
    return db.feedback
  },

  createFeedback(payload) {
    const entry = {
      id: `fb-${Date.now()}`,
      name: String(payload.name || '').trim(),
      role: String(payload.role || '').trim() || 'Security Engineer',
      organisation: String(payload.organisation || '').trim(),
      category: String(payload.category || 'General Platform'),
      rating: Math.max(1, Math.min(5, Number(payload.rating) || 5)),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      verified: false,
      helpful: 1,
      comment: String(payload.comment || '').trim(),
      createdAt: new Date().toISOString(),
    }
    db.feedback.unshift(entry)
    recordAudit('feedback.create', 'feedback', entry.id, { rating: entry.rating, category: entry.category })
    persist()
    return entry
  },

  markFeedbackHelpful(id) {
    const item = db.feedback.find((f) => f.id === id)
    if (!item) return null
    item.helpful = (item.helpful || 0) + 1
    persist()
    return item
  },
}
