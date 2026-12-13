// Client-side views derived from the latest completed scan (assets + findings).
// Every number here is a count or a documented formula over real scan results; nothing is invented.

import { api } from './client'
import { parseUtc, titleCase } from './format'

const PAGE_SIZE = 500

async function fetchAll(fetchPage) {
  const first = await fetchPage(1)
  const items = [...first.items]
  for (let page = 2; page <= (first.pages || 1); page += 1) {
    items.push(...(await fetchPage(page)).items)
  }
  return items
}

/** { overview, assets, findings } for the latest completed scan. assets/findings are [] when there is no scan. */
export async function loadScanData() {
  const overview = await api.overview()
  if (!overview?.kpis) return { overview, assets: [], findings: [] }
  const scanId = overview.scan.id
  const [assets, findings] = await Promise.all([
    fetchAll((page) => api.assets(scanId, { page, page_size: PAGE_SIZE })),
    fetchAll((page) => api.findings(scanId, { page, page_size: PAGE_SIZE })),
  ])
  return { overview, assets, findings }
}

// ------------------------------------------------------------------ helpers --

export const SEVERITY_RANK = { critical: 5, high: 4, medium: 3, low: 2, informational: 1, unknown: 0 }
export const RISK_SEVERITIES = ['critical', 'high', 'medium', 'low']

const PROVIDER_NAMES = { aws: 'AWS', gcp: 'GCP', azure: 'Azure' }
export const providerName = (p) => PROVIDER_NAMES[p] || titleCase(p || 'unknown')

/** Service grouping key for an asset or finding. */
export function serviceOf(item) {
  const loc = item.location || {}
  if (loc.service) return loc.service
  if (loc.namespace) return `Namespace ${loc.namespace}`
  if (loc.cluster) return `Cluster ${loc.cluster}`
  if (loc.repository) return loc.repository
  if (loc.database) return `Database ${loc.database}`
  return titleCase(item.affected_layer || 'other')
}

/** asset_id -> worst finding severity, plus asset_id -> findings[] */
export function indexFindings(findings) {
  const worst = new Map()
  const byAsset = new Map()
  for (const f of findings) {
    const id = f.affected_asset?.asset_id
    if (!id) continue
    if (!byAsset.has(id)) byAsset.set(id, [])
    byAsset.get(id).push(f)
    const cur = worst.get(id)
    if (!cur || (SEVERITY_RANK[f.severity] ?? 0) > (SEVERITY_RANK[cur] ?? 0)) worst.set(id, f.severity)
  }
  return { worst, byAsset }
}

export function isHighOrCritical(severity) {
  return severity === 'critical' || severity === 'high'
}

/** Days until validity_end (negative = expired), or null. */
export function daysToExpiry(asset) {
  const end = parseUtc(asset.validity_end)
  return end ? Math.floor((end.getTime() - Date.now()) / 86400000) : null
}

// ------------------------------------------------------ migration recommendation --

/**
 * Recommended post-quantum target for a quantum-vulnerable asset, based on its type and purpose.
 * Well-known NIST guidance (FIPS 203/204/205); a recommendation, not a verified migration.
 */
export function recommendedTarget(asset) {
  const purpose = asset.cryptographic_purpose
  const type = asset.asset_type
  const isCa = asset.certificate_metadata?.is_ca
  if (type === 'protocol' || purpose === 'transport_security' || purpose === 'key_exchange') {
    return { target: 'Hybrid TLS 1.3 key exchange X25519MLKEM768', standard: 'FIPS 203 (ML-KEM-768)' }
  }
  if (isCa) {
    return { target: 'SLH-DSA (long-lived root) or ML-DSA-87', standard: 'FIPS 205 / FIPS 204' }
  }
  if (type === 'certificate' || purpose === 'signature' || purpose === 'authentication') {
    return { target: 'ML-DSA-65 signatures', standard: 'FIPS 204' }
  }
  if (purpose === 'encryption' || purpose === 'key_wrapping' || purpose === 'key_storage' || purpose === 'data_at_rest_encryption') {
    return { target: 'ML-KEM-768 key establishment (AES-256 for data)', standard: 'FIPS 203' }
  }
  return { target: 'ML-KEM-768 (key establishment) or ML-DSA-65 (signing), by usage', standard: 'FIPS 203 / FIPS 204' }
}

const EXPOSURE_POINTS = { internet: 3, internal: 1, unknown: 1 }
const SEVERITY_POINTS = { critical: 4, high: 3, medium: 2, low: 1 }

export const PRIORITY_FORMULA =
  'Priority points = exposure (internet 3, internal/unknown 1) + worst finding severity (critical 4, high 3, medium 2, low 1) + 1 if the certificate is expired or expires within 90 days. High ≥ 5, Medium ≥ 3, otherwise Low.'

export function migrationPriority(asset, worstSeverity) {
  const days = daysToExpiry(asset)
  const points =
    (EXPOSURE_POINTS[asset.exposure] ?? 1) +
    (SEVERITY_POINTS[worstSeverity] ?? 0) +
    (days !== null && days <= 90 ? 1 : 0)
  return { points, level: points >= 5 ? 'High' : points >= 3 ? 'Medium' : 'Low' }
}

/** Migration backlog: quantum-vulnerable assets with target and priority, worst first. */
export function buildBacklog(assets, findings) {
  const { worst } = indexFindings(findings)
  return assets
    .filter((a) => a.quantum_classification === 'quantum_vulnerable')
    .map((a) => {
      const worstSeverity = worst.get(a.asset_id) || null
      return {
        asset: a,
        algorithm: a.algorithm || (a.asset_type === 'protocol' ? 'Classical TLS key exchange' : 'Algorithm not reported'),
        worstSeverity,
        days: daysToExpiry(a),
        ...recommendedTarget(a),
        priority: migrationPriority(a, worstSeverity),
      }
    })
    .sort((x, y) => y.priority.points - x.priority.points || String(x.asset.asset_name).localeCompare(String(y.asset.asset_name)))
}

// ------------------------------------------------------------------ risk score --

export const RISK_FORMULA =
  'Risk score (0–100) = 50 × (quantum-vulnerable assets ÷ assets) + min(50, 10 × critical + 5 × high + 2 × medium + 1 × low findings). Informational findings are not counted.'

/** Group assets + findings by provider or service and compute counts and the risk score. */
export function riskGroups(assets, findings, by = 'provider') {
  const keyOf = by === 'provider' ? (x) => x.provider || 'unknown' : (x) => `${x.provider || 'unknown'} · ${serviceOf(x)}`
  const groups = new Map()
  const get = (key, provider) => {
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        provider,
        label: by === 'provider' ? providerName(key) : `${providerName(provider)} · ${key.split(' · ').slice(1).join(' · ')}`,
        assets: 0,
        vulnerable: 0,
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
        informational: 0,
        findings: [],
      })
    }
    return groups.get(key)
  }
  for (const a of assets) {
    const g = get(keyOf(a), a.provider)
    g.assets += 1
    if (a.quantum_classification === 'quantum_vulnerable') g.vulnerable += 1
  }
  for (const f of findings) {
    const g = get(keyOf(f), f.provider)
    if (f.severity in g) g[f.severity] += 1
    g.findings.push(f)
  }
  return [...groups.values()]
    .map((g) => {
      const share = g.assets ? g.vulnerable / g.assets : 0
      const findingPoints = Math.min(50, 10 * g.critical + 5 * g.high + 2 * g.medium + g.low)
      const score = Math.round(50 * share + findingPoints)
      g.findings.sort((x, y) => (SEVERITY_RANK[y.severity] ?? 0) - (SEVERITY_RANK[x.severity] ?? 0))
      return { ...g, vulnerableSharePct: Math.round(share * 1000) / 10, score }
    })
    .sort((x, y) => y.score - x.score)
}

// ----------------------------------------------------------------- dependency graph --

/**
 * Layered graph: provider -> service -> asset -> algorithm.
 * At most `maxAssets` assets, highest risk first. Returns { nodes, edges, totalAssets, shownAssets }.
 */
export function buildGraph(assets, findings, { provider = '', atRiskOnly = false, maxAssets = 60 } = {}) {
  const { worst } = indexFindings(findings)
  const atRisk = (a) => a.quantum_classification === 'quantum_vulnerable' || isHighOrCritical(worst.get(a.asset_id))
  let pool = assets.filter((a) => (!provider || a.provider === provider) && (!atRiskOnly || atRisk(a)))
  const totalAssets = pool.length
  pool = [...pool]
    .sort(
      (x, y) =>
        Number(atRisk(y)) - Number(atRisk(x)) ||
        (SEVERITY_RANK[worst.get(y.asset_id)] ?? -1) - (SEVERITY_RANK[worst.get(x.asset_id)] ?? -1) ||
        String(x.asset_name).localeCompare(String(y.asset_name))
    )
    .slice(0, maxAssets)

  const nodes = new Map()
  const edges = new Map()
  const addNode = (id, tier, props) => {
    if (!nodes.has(id)) nodes.set(id, { id, tier, atRisk: false, count: 0, ...props })
    const n = nodes.get(id)
    n.count += 1
    return n
  }
  const addEdge = (from, to, risky) => {
    const key = `${from}->${to}`
    const e = edges.get(key) || { from, to, atRisk: false }
    e.atRisk = e.atRisk || risky
    edges.set(key, e)
  }

  for (const a of pool) {
    const risky = atRisk(a)
    const pId = `p:${a.provider}`
    const sId = `s:${a.provider}:${serviceOf(a)}`
    const aId = `a:${a.asset_id}`
    addNode(pId, 0, { label: providerName(a.provider), kind: 'Provider' })
    addNode(sId, 1, { label: serviceOf(a), kind: 'Service', provider: a.provider })
    const an = addNode(aId, 2, { label: a.asset_name, kind: titleCase(a.asset_type), asset: a, worstSeverity: worst.get(a.asset_id) || null })
    an.atRisk = risky
    addEdge(pId, sId, risky)
    addEdge(sId, aId, risky)
    if (a.algorithm) {
      const algId = `g:${a.algorithm}`
      const gn = addNode(algId, 3, { label: a.algorithm, kind: 'Algorithm', classification: a.quantum_classification })
      gn.atRisk = gn.atRisk || a.quantum_classification === 'quantum_vulnerable'
      addEdge(aId, algId, a.quantum_classification === 'quantum_vulnerable')
    }
  }
  // propagate risk up to services / providers
  for (const e of edges.values()) {
    if (e.atRisk) {
      nodes.get(e.from).atRisk = true
    }
  }
  for (const e of edges.values()) {
    if (nodes.get(e.to).atRisk && nodes.get(e.to).tier === 1) nodes.get(e.from).atRisk = true
  }
  return { nodes: [...nodes.values()], edges: [...edges.values()], totalAssets, shownAssets: pool.length }
}
