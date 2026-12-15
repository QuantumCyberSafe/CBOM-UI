// DEMO MODE ONLY. In-browser sample implementations of the PROPOSED module endpoints
// (threat intelligence, policies, crypto agility, compliance, migration progress, dashboard graphs,
// executive report, customer feedback). Each function returns exactly the response schema documented in
// docs/frontend_api_contracts.md, built from the sample data in src/data/mockData.js, so demo mode exercises
// the same adapters (src/api/*.api.js) as live mode. Never imported by live-mode code paths.

import {
  COMPLIANCE_STATUS_SUMMARY,
  CRYPTO_AGILITY_SYSTEMS,
  CUSTOMER_FEEDBACK_ENTRIES,
  DEPENDENCY_GRAPH_OVERVIEW,
  HERO_POSTURE,
  NIST_COMPLIANCE_CONTROLS,
  OVERVIEW_KPI_CARDS,
  PQC_MIGRATION_BASE_PERCENT,
  PQC_MIGRATION_CANDIDATES,
  PQC_MIGRATION_MILESTONES,
  SECURITY_GRAPH_EDGES,
  SECURITY_GRAPH_NODES,
  SECURITY_GRAPH_PREVIEW_RESULTS,
  SECURITY_GRAPH_TOTAL_RESULTS,
  SECURITY_GRAPH_VULNERABILITIES,
  SECURITY_POLICIES_LIST,
  THREAT_INTELLIGENCE_FEEDS,
} from '../data/mockData'

const FEEDBACK_STORAGE_KEY = 'QuantumCyberSafe.customerFeedback.v1'
const MONTHS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 }

const pad = (n) => String(n).padStart(2, '0')

/** 'Dec 9, 2026' or 'Dec 9, 2026 • 14:32' -> ISO date / datetime string (local time, no invented values). */
function sampleDate(label) {
  const m = /^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})(?:\s*•\s*(\d{1,2}):(\d{2}))?/.exec(String(label || ''))
  if (!m) return null
  const [, mon, day, year, hh, mm] = m
  if (hh === undefined) return `${year}-${pad(MONTHS[mon] + 1)}-${pad(day)}`
  return new Date(Number(year), MONTHS[mon], Number(day), Number(hh), Number(mm)).toISOString()
}

const lower = (v) => String(v || '').toLowerCase()
const slug = (v) => lower(v).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
const clone = (v) => JSON.parse(JSON.stringify(v))

function paginate(list, { page = 1, page_size = 100 } = {}) {
  const ps = Math.max(1, Number(page_size) || 100)
  const total = list.length
  const pages = Math.max(1, Math.ceil(total / ps))
  const p = Math.min(Math.max(1, Number(page) || 1), pages)
  return { items: list.slice((p - 1) * ps, p * ps), total, page: p, page_size: ps, pages }
}

function notFound(what) {
  const err = new Error(`${what} not found`)
  err.status = 404
  return err
}

// ------------------------------------------------------------------------- state --

const state = {
  threatSyncedAt: sampleDate('Dec 9, 2026 • 14:32'),
  queuedMitigations: {},
  policies: SECURITY_POLICIES_LIST.map((p) => ({
    id: p.id,
    name: p.name,
    framework: p.framework,
    mode: lower(p.mode),
    enabled: p.enabled,
    violations: p.violations,
    description: p.description,
    updated_at: null,
  })),
}

// ------------------------------------------------------------- threat intelligence --

function advisoryOut(a) {
  return {
    id: a.id,
    category: a.category,
    severity: lower(a.severity),
    cvss_score: a.cvss !== undefined && a.cvss !== '' ? Number(a.cvss) : null,
    published_at: sampleDate(a.published),
    title: a.title,
    affected: a.affected,
    source: a.source,
    summary: a.summary,
    mitigation: a.mitigation,
    mitigation_queued: Boolean(state.queuedMitigations[a.id]),
  }
}

// --------------------------------------------------------------------- feedback --

function feedbackOut(e) {
  // stored entries may be in the legacy UI shape (date / helpful) or the contract shape
  return {
    id: e.id,
    name: e.name,
    role: e.role || null,
    organisation: e.organisation || null,
    category: e.category,
    rating: Number(e.rating),
    comment: e.comment,
    verified: Boolean(e.verified),
    helpful_count: Number(e.helpful_count ?? e.helpful ?? 0),
    status: e.status || 'published',
    created_at: e.created_at || sampleDate(e.date) || null,
  }
}

function loadFeedback() {
  try {
    const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed.map(feedbackOut)
    }
  } catch {
    /* ignore storage errors */
  }
  return CUSTOMER_FEEDBACK_ENTRIES.map(feedbackOut)
}

function saveFeedback(items) {
  try {
    localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(items))
  } catch {
    /* ignore storage errors */
  }
}

// ------------------------------------------------------------------- migration --

function migrationProgress() {
  return {
    progress_pct: PQC_MIGRATION_BASE_PERCENT,
    migrated_count: 0,
    total_candidates: PQC_MIGRATION_CANDIDATES.length,
    milestones: PQC_MIGRATION_MILESTONES.map((m) => ({ id: m.id, label: m.label, completed: m.completed })),
    updated_at: null,
  }
}

function complianceSummary() {
  return {
    score: COMPLIANCE_STATUS_SUMMARY.score,
    label: COMPLIANCE_STATUS_SUMMARY.label,
    next_audit_date: sampleDate(COMPLIANCE_STATUS_SUMMARY.nextAuditDate),
    items: COMPLIANCE_STATUS_SUMMARY.items.map((i) => ({ id: i.id, label: i.label, status: i.status, detail: i.detail })),
  }
}

function complianceControls() {
  return NIST_COMPLIANCE_CONTROLS.map((c) => ({
    id: c.id,
    framework: c.framework,
    control: c.control,
    coverage_pct: Number.parseFloat(c.coverage),
    status: slug(c.status),
    evidence: c.evidence,
  }))
}

// ----------------------------------------------------------------------- export --

export const mockModules = {
  // threat intelligence
  async listAdvisories(query = {}) {
    let list = THREAT_INTELLIGENCE_FEEDS.map(advisoryOut)
    if (query.category) list = list.filter((a) => a.category === query.category)
    if (query.severity) list = list.filter((a) => a.severity === lower(query.severity))
    if (query.q) {
      const q = lower(query.q)
      list = list.filter((a) => [a.id, a.title, a.affected, a.summary].some((v) => lower(v).includes(q)))
    }
    return { ...paginate(list, query), last_synced_at: state.threatSyncedAt }
  },
  async syncAdvisories() {
    state.threatSyncedAt = new Date().toISOString()
    return { status: 'completed', last_synced_at: state.threatSyncedAt, new_advisories: 0 }
  },
  async queueMitigation(id) {
    if (!THREAT_INTELLIGENCE_FEEDS.some((a) => a.id === id)) throw notFound(`Advisory ${id}`)
    state.queuedMitigations[id] = true
    return { advisory_id: id, mitigation_queued: true, task_id: `demo-task-${id}`, queued_at: new Date().toISOString() }
  },
  async unqueueMitigation(id) {
    delete state.queuedMitigations[id]
    return { advisory_id: id, mitigation_queued: false, task_id: null, queued_at: null }
  },

  // security policies
  async listPolicies(query = {}) {
    return paginate(clone(state.policies), query)
  },
  async updatePolicy(id, patch) {
    const p = state.policies.find((x) => x.id === id)
    if (!p) throw notFound(`Policy ${id}`)
    if (patch.enabled !== undefined) p.enabled = Boolean(patch.enabled)
    if (patch.mode !== undefined) p.mode = patch.mode
    p.updated_at = new Date().toISOString()
    return clone(p)
  },

  // crypto agility
  async listAgilitySystems(query = {}) {
    return paginate(
      CRYPTO_AGILITY_SYSTEMS.map((s) => ({
        id: s.id,
        system: s.system,
        layer: s.layer,
        abstraction: s.abstraction,
        agility_score: s.agilityScore,
        hot_swap_ready: s.hotSwapReady,
        active_profile: s.activeProfile,
      })),
      query
    )
  },
  async simulateProfileSwap(body) {
    return {
      simulation_id: `demo-sim-${Date.now()}`,
      profile_id: body.profile_id,
      status: 'completed',
      simulated_at: new Date().toISOString(),
      results: CRYPTO_AGILITY_SYSTEMS.map((s) => ({ system_id: s.id, compatible: s.hotSwapReady, message: null })),
    }
  },

  // compliance
  async complianceSummary() {
    return complianceSummary()
  },
  async complianceControls(query = {}) {
    let list = complianceControls()
    if (query.status) list = list.filter((c) => c.status === query.status)
    return paginate(list, query)
  },

  // executive report
  async executiveReport() {
    const readinessDelta = Number.parseFloat(String(HERO_POSTURE.readinessDelta).replace('+', ''))
    return {
      generated_at: sampleDate('Dec 9, 2026 • 14:32'),
      compliance: { score: COMPLIANCE_STATUS_SUMMARY.score, label: COMPLIANCE_STATUS_SUMMARY.label },
      readiness: {
        pct: HERO_POSTURE.readinessPercent,
        label: HERO_POSTURE.readinessStatus,
        delta_pct_points: Number.isFinite(readinessDelta) ? readinessDelta : null,
      },
      migration_progress_pct: migrationProgress().progress_pct,
      total_assets: Number(String(OVERVIEW_KPI_CARDS[0].value).replace(/,/g, '')),
      kpis: OVERVIEW_KPI_CARDS.map((k) => ({ id: k.id, title: k.title, value: k.value, subtitle: k.subtitle })),
      controls: complianceControls(),
    }
  },

  // migration
  async migrationProgress() {
    return migrationProgress()
  },

  // dashboard graphs
  async dependencyGraph() {
    const { centerNode, nodes } = DEPENDENCY_GRAPH_OVERVIEW
    return {
      center_node: {
        id: centerNode.id,
        label: centerNode.label,
        sublabel: centerNode.sublabel,
        status: centerNode.status,
        variant: centerNode.variant,
        risk_score: centerNode.riskScore,
        layout: { x: centerNode.x, y: centerNode.y },
      },
      nodes: nodes.map((n) => ({
        id: n.id,
        label: n.label,
        relation: slug(n.relation),
        protocol: n.protocol,
        variant: n.variant,
        layout: { x: n.x, y: n.y },
      })),
    }
  },
  async securityGraph(query = {}) {
    const full = query.scope === 'full'
    return {
      query: query.q || '',
      scope: full ? 'full' : 'preview',
      total_results: SECURITY_GRAPH_TOTAL_RESULTS,
      returned_results: full ? SECURITY_GRAPH_TOTAL_RESULTS : SECURITY_GRAPH_PREVIEW_RESULTS,
      nodes: SECURITY_GRAPH_NODES.map((n) => ({
        id: n.id,
        label: n.label,
        category: n.category,
        severity: lower(n.severity),
        detail: n.detail,
        layout: { x: n.x, y: n.y, tone: n.tone },
      })),
      edges: SECURITY_GRAPH_EDGES.map((e) => ({ from: e.from, to: e.to, layout: { color: e.color } })),
      vulnerabilities: SECURITY_GRAPH_VULNERABILITIES.map((v) => ({
        id: v.id,
        cve_id: v.label,
        severity: lower(v.severity),
        package: v.pkg,
        asset: v.asset,
      })),
    }
  },
  async saveSecurityGraphQuery(body) {
    return { id: `demo-query-${Date.now()}`, name: body.name, query: body.query, created_at: new Date().toISOString() }
  },

  // customer feedback
  async listFeedback(query = {}) {
    let list = loadFeedback().filter((e) => e.status === 'published')
    if (query.category) list = list.filter((e) => e.category === query.category)
    if (query.q) {
      const q = lower(query.q)
      list = list.filter((e) => [e.name, e.role, e.organisation, e.category, e.comment].some((v) => lower(v).includes(q)))
    }
    return paginate(list, query)
  },
  async submitFeedback(body) {
    const entry = feedbackOut({
      ...body,
      id: `fb-${Date.now()}`,
      verified: false,
      helpful_count: 0,
      status: 'published',
      created_at: new Date().toISOString(),
    })
    saveFeedback([entry, ...loadFeedback()])
    return entry
  },
  async markFeedbackHelpful(id) {
    const items = loadFeedback()
    const item = items.find((e) => e.id === id)
    if (!item) throw notFound(`Feedback ${id}`)
    item.helpful_count += 1
    saveFeedback(items)
    return { id, helpful_count: item.helpful_count }
  },
}
