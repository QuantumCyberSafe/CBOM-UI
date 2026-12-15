// Overview dashboard widgets.
//
// GET /dashboard/overview (UNVERIFIED) is already served by `api.overview` in client.js and feeds the KPI
// cards, readiness ring, QuantumRiskDonut, algorithm preview and connector summary; it is re-exported here
// rather than duplicated. The two graph widgets use PROPOSED endpoints.

import { api, apiRequest, liveOrMock } from './client'
import { ENDPOINTS } from './endpoints'
import { titleCase } from './format'
import { mockModules } from './mockModules'

const E = ENDPOINTS.dashboard

// ---------------------------------------------------------------- dependency graph --

const RELATION_LABELS = { uses: 'Uses', depends_on: 'Depends on', at_risk: 'At Risk' }
/** Widget canvas is 400 x 290; used only when the backend sends no layout hints. */
const DEP_CENTER = { x: 200, y: 145 }
const DEP_SLOTS = [
  { x: 78, y: 52 },
  { x: 322, y: 52 },
  { x: 78, y: 238 },
  { x: 322, y: 238 },
]

function depPosition(node, index, count) {
  if (Number.isFinite(node.layout?.x) && Number.isFinite(node.layout?.y)) return { x: node.layout.x, y: node.layout.y }
  if (count <= DEP_SLOTS.length) return DEP_SLOTS[index]
  const angle = (2 * Math.PI * index) / count - Math.PI / 2
  return { x: Math.round(DEP_CENTER.x + 150 * Math.cos(angle)), y: Math.round(DEP_CENTER.y + 105 * Math.sin(angle)) }
}

function dependencyGraphIn(res) {
  const c = res?.center_node
  if (!c) return { centerNode: null, nodes: [] }
  const nodes = res.nodes || []
  return {
    centerNode: {
      id: c.id,
      label: c.label,
      sublabel: c.sublabel || '',
      x: Number.isFinite(c.layout?.x) ? c.layout.x : DEP_CENTER.x,
      y: Number.isFinite(c.layout?.y) ? c.layout.y : DEP_CENTER.y,
      variant: c.variant || 'danger',
      status: c.status || '—',
      riskScore: c.risk_score ?? null,
    },
    nodes: nodes.map((n, i) => ({
      id: n.id,
      label: n.label,
      ...depPosition(n, i, nodes.length),
      relation: RELATION_LABELS[n.relation] || titleCase(n.relation),
      variant: n.variant || 'glass',
      protocol: n.protocol || '',
    })),
  }
}

// ------------------------------------------------------------------ security graph --

const CATEGORY_TONES = {
  Compute: 'indigo',
  Identity: 'violet',
  Container: 'purple',
  Network: 'teal',
  Registry: 'rose',
  Crypto: 'orange',
  Data: 'emerald',
}

function securityGraphIn(res) {
  const nodes = res?.nodes || []
  const cols = 4
  return {
    query: res?.query || '',
    scope: res?.scope || 'preview',
    totalResults: Number(res?.total_results) || 0,
    returnedResults: Number(res?.returned_results) || 0,
    nodes: nodes.map((n, i) => ({
      id: n.id,
      label: n.label,
      category: n.category || 'Other',
      severity: titleCase(n.severity),
      // canvas is 460 x 290; grid fallback when the backend sends no layout hints
      x: Number.isFinite(n.layout?.x) ? n.layout.x : 70 + (i % cols) * 105,
      y: Number.isFinite(n.layout?.y) ? n.layout.y : 50 + Math.floor(i / cols) * 90,
      tone: n.layout?.tone || CATEGORY_TONES[n.category] || 'blue',
      detail: n.detail || '',
    })),
    edges: (res?.edges || []).map((e) => ({ from: e.from, to: e.to, color: e.layout?.color || '#94A3B8' })),
    vulnerabilities: (res?.vulnerabilities || []).map((v) => ({
      id: v.id,
      label: v.cve_id,
      severity: titleCase(v.severity),
      pkg: v.package || '—',
      asset: v.asset || '—',
    })),
  }
}

export const dashboardApi = {
  /** GET /dashboard/overview (existing; see client.js) */
  getOverview: api.overview,

  /** GET /dashboard/dependency-graph?limit */
  async getDependencyGraph(query = {}) {
    return dependencyGraphIn(
      await liveOrMock(() => apiRequest(E.dependencyGraph, { query }), () => mockModules.dependencyGraph(query))
    )
  },

  /** GET /dashboard/security-graph?scope=preview|full&q */
  async getSecurityGraph(query = { scope: 'preview' }) {
    return securityGraphIn(await liveOrMock(() => apiRequest(E.securityGraph, { query }), () => mockModules.securityGraph(query)))
  },

  /** POST /dashboard/security-graph/queries  body: { name, query } */
  async saveSecurityGraphQuery({ name, query }) {
    const body = { name, query }
    return liveOrMock(
      () => apiRequest(E.securityGraphQueries, { method: 'POST', body }),
      () => mockModules.saveSecurityGraphQuery(body)
    )
  },
}
