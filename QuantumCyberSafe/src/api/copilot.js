// AI Security Copilot: answers questions from the organisation's real scan results (QuantumCyberSafe CBOM API).
// Deterministic: it routes the question to an intent and summarises live data. It never invents numbers.

import { api } from './client'
import { classification, formatDateTime, parseUtc, titleCase } from './format'

export const COPILOT_SUGGESTED_PROMPTS = [
  'Show my PQ readiness',
  'What are my top risks?',
  'Which algorithms are quantum vulnerable?',
  'How do I fix them?',
]

const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low']
const PROVIDERS = ['aws', 'azure', 'gcp', 'snowflake', 'network', 'host', 'application', 'kubernetes', 'database']
const STOPWORDS = new Set(
  'what which where when show list find tell give about with from that this have does many much your mine there their them they these those into over under need needs should could would please assets asset using used my our the and for are how why who'.split(
    ' '
  )
)

const LINKS = {
  inventory: { to: '/cbom-inventory', label: 'Open CBOM Inventory' },
  reports: { to: '/audit-reports', label: 'Open Audit & Reports' },
  overview: { to: '/', label: 'Open Overview' },
}

const PROVIDER_NAMES = { aws: 'AWS', gcp: 'GCP', azure: 'Azure', kubernetes: 'Kubernetes', snowflake: 'Snowflake' }
const providerName = (p) => PROVIDER_NAMES[p] || titleCase(p)

const has = (q, re) => re.test(q)
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

async function topFindings(scanId, { limit = 5, extra = {} } = {}) {
  const out = []
  for (const severity of SEVERITY_ORDER) {
    if (out.length >= limit) break
    const page = await api.findings(scanId, { severity, page_size: limit - out.length, ...extra })
    out.push(...page.items)
  }
  return out
}

// ------------------------------------------------------------------ intents --

function help(ov) {
  const k = ov.kpis
  return {
    text: `I answer from your latest scan "${ov.scan.name || ov.scan.id}" (${formatDateTime(ov.scan.finished_at)}). It found ${k.total_assets.value} cryptographic assets, of which ${k.quantum_vulnerable_assets.value} are quantum vulnerable. Ask me about PQ readiness, top risks, vulnerable algorithms, certificates, TLS, a cloud provider (e.g. "AWS"), how to fix findings, or search for an asset by name.`,
    highlights: [
      `PQ readiness: ${k.pq_migration_readiness_pct.value ?? '—'}%`,
      `Critical / High findings: ${k.critical_findings.value ?? 0} / ${k.high_findings.value ?? 0}`,
    ],
    links: [LINKS.overview],
  }
}

function readiness(ov) {
  const r = ov.readiness || {}
  const pct = r.pq_migration_readiness_pct
  return {
    text:
      `PQ migration readiness is ${pct ?? '—'}% (${r.label || 'not assessed'}). ` +
      `${r.quantum_resistant_share_pct ?? '—'}% of in-scope assets are already quantum-resistant, and ` +
      `${ov.kpis.quantum_vulnerable_assets.value} assets are quantum vulnerable and need migration. ` +
      `Discovery coverage is ${r.discovery_coverage_pct ?? '—'}% and classification coverage is ${r.classification_coverage_pct ?? '—'}%.` +
      (typeof r.delta_pct_points === 'number' ? ` Change since the previous scan: ${r.delta_pct_points > 0 ? '+' : ''}${r.delta_pct_points} pts.` : ''),
    highlights: [
      `Readiness: ${pct ?? '—'}%`,
      `Quantum-resistant share: ${r.quantum_resistant_share_pct ?? '—'}%`,
      `Vulnerable assets: ${ov.kpis.quantum_vulnerable_assets.value}`,
      ...(r.reasons || []).slice(0, 2),
    ],
    links: [LINKS.inventory],
  }
}

async function topRisks(ov, extra = {}, scope = '') {
  const items = await topFindings(ov.scan.id, { limit: 5, extra })
  if (!items.length) {
    return { text: `There are no critical, high, medium or low findings${scope} in the latest scan.`, links: [LINKS.inventory] }
  }
  const sev = Object.fromEntries((ov.severity_distribution || []).map((s) => [s.severity, s.findings]))
  return {
    text: scope
      ? `Top findings${scope}, worst first:`
      : `Your scan has ${sev.critical ?? 0} critical, ${sev.high ?? 0} high and ${sev.medium ?? 0} medium findings. Highest-priority items:`,
    highlights: items.map(
      (f) => `[${titleCase(f.severity)}] ${f.finding_name}: ${f.affected_asset?.asset_name || f.location?.resource_name || f.provider}`
    ),
    links: [LINKS.inventory],
  }
}

async function remediation(ov) {
  const items = await topFindings(ov.scan.id, { limit: 25 })
  const seen = new Map()
  for (const f of items) {
    if (!f.recommendation) continue
    const key = f.finding_name
    if (!seen.has(key)) seen.set(key, { ...f, count: 0 })
    seen.get(key).count += 1
  }
  const groups = [...seen.values()].slice(0, 4)
  if (!groups.length) return { text: 'There are no findings with remediation guidance in the latest scan.', links: [LINKS.inventory] }
  return {
    text: 'Recommended remediation, in priority order (from the scan findings):',
    highlights: groups.map(
      (g) => `${g.finding_name} (${titleCase(g.severity)}, ${plural(g.count, 'item')}): ${g.recommendation}`
    ),
    links: [LINKS.inventory, LINKS.reports],
  }
}

async function vulnerableAlgorithms(ov) {
  const page = await api.assets(ov.scan.id, { quantum_classification: 'quantum_vulnerable', page_size: 500 })
  const counts = {}
  for (const a of page.items) {
    const key = a.algorithm || a.algorithm_family || 'Algorithm not reported'
    counts[key] = (counts[key] || 0) + 1
  }
  const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1])
  if (!ranked.length) return { text: 'No quantum-vulnerable algorithms were found in the latest scan.', links: [LINKS.inventory] }
  return {
    text: `${page.total} assets use quantum-vulnerable algorithms (RSA, ECC, DH and similar are broken by Shor's algorithm). Migrate key exchange to ML-KEM (FIPS 203), or hybrid X25519MLKEM768 for TLS, and signatures to ML-DSA (FIPS 204).`,
    highlights: ranked.slice(0, 6).map(([alg, n]) => `${alg}: ${plural(n, 'asset')}`),
    links: [LINKS.inventory],
  }
}

async function algorithmLookup(ov, token) {
  const page = await api.assets(ov.scan.id, { q: token, page_size: 500 })
  if (!page.total) return null
  const byAlg = {}
  for (const a of page.items) {
    const key = a.algorithm || 'Algorithm not reported'
    byAlg[key] ??= { n: 0, cls: a.quantum_classification, status: a.classical_status }
    byAlg[key].n += 1
  }
  return {
    text: `Found ${plural(page.total, 'asset')} matching "${token}":`,
    highlights: Object.entries(byAlg)
      .sort((a, b) => b[1].n - a[1].n)
      .slice(0, 6)
      .map(([alg, v]) => `${alg}: ${plural(v.n, 'asset')}, ${classification(v.cls).label}, classical ${titleCase(v.status || 'unknown')}`),
    links: [LINKS.inventory],
  }
}

async function certificates(ov) {
  const page = await api.assets(ov.scan.id, { asset_type: 'certificate', page_size: 500 })
  const now = Date.now()
  const soon = now + 30 * 24 * 3600 * 1000
  const expired = []
  const expiring = []
  for (const c of page.items) {
    const end = parseUtc(c.validity_end)?.getTime()
    if (!end) continue
    if (end < now) expired.push(c)
    else if (end < soon) expiring.push(c)
  }
  const vulnerable = page.items.filter((c) => c.quantum_classification === 'quantum_vulnerable').length
  return {
    text: `${plural(page.total, 'certificate')} found: ${expired.length} expired, ${expiring.length} expiring within 30 days, and ${vulnerable} using quantum-vulnerable keys.`,
    highlights: [
      ...expired.slice(0, 3).map((c) => `Expired: ${c.asset_name} (${formatDateTime(c.validity_end)})`),
      ...expiring.slice(0, 3).map((c) => `Expiring: ${c.asset_name} (${formatDateTime(c.validity_end)})`),
    ],
    links: [LINKS.inventory],
  }
}

async function providerBreakdown(ov, provider) {
  if (provider) {
    const [assets, findings] = await Promise.all([
      api.assets(ov.scan.id, { provider, page_size: 1 }),
      api.findings(ov.scan.id, { provider, page_size: 1 }),
    ])
    if (!assets.total && !findings.total) {
      return { text: `The latest scan has no results for ${providerName(provider)}. It may not have been included in the scan.`, links: [LINKS.reports] }
    }
    const risks = await topRisks(ov, { provider }, ` for ${providerName(provider)}`)
    return {
      ...risks,
      text: `${providerName(provider)}: ${plural(assets.total, 'asset')} and ${plural(findings.total, 'finding')}. ${risks.text}`,
    }
  }
  const scan = await api.getScan(ov.scan.id)
  const rows = await Promise.all(
    scan.providers.map(async (p) => [p, (await api.findings(ov.scan.id, { provider: p, page_size: 1 })).total])
  )
  return {
    text: `The latest scan covered ${plural(scan.providers.length, 'provider')}. Findings per provider:`,
    highlights: rows.sort((a, b) => b[1] - a[1]).map(([p, n]) => `${providerName(p)}: ${plural(n, 'finding')}`),
    links: [LINKS.reports],
  }
}

function report(ov) {
  const k = ov.kpis
  const sev = Object.fromEntries((ov.severity_distribution || []).map((s) => [s.severity, s.findings]))
  return {
    text: `Executive snapshot for "${ov.scan.name || ov.scan.id}" (${formatDateTime(ov.scan.finished_at)}): ${k.total_assets.value} cryptographic assets, ${k.quantum_vulnerable_assets.value} quantum vulnerable, PQ readiness ${k.pq_migration_readiness_pct.value ?? '—'}%. Download the full HTML report, CycloneDX CBOM or findings CSV from Audit & Reports.`,
    highlights: [
      `Findings: ${sev.critical ?? 0} critical, ${sev.high ?? 0} high, ${sev.medium ?? 0} medium, ${sev.low ?? 0} low`,
      `Scan status: ${titleCase(ov.scan.status)}`,
      ...(ov.limitations || []).slice(0, 1).map((l) => `Limitation: ${l}`),
    ],
    links: [LINKS.reports],
  }
}

function compliance(ov) {
  return {
    text: `QuantumCyberSafe does not map results to compliance frameworks (NIST/CNSA attestation) yet, so I can't give a compliance percentage. What it does measure: PQ readiness ${ov.kpis.pq_migration_readiness_pct.value ?? '—'}% and ${ov.kpis.quantum_vulnerable_assets.value} assets that need migration to NIST FIPS 203/204/205 algorithms (ML-KEM, ML-DSA, SLH-DSA).`,
    links: [LINKS.inventory],
  }
}

async function findingLookup(ov, token) {
  const page = await api.findings(ov.scan.id, { q: token, page_size: 5 })
  if (!page.total) return null
  return {
    text: `${plural(page.total, 'finding')} mention "${token}":`,
    highlights: page.items.map(
      (f) => `[${titleCase(f.severity)}] ${f.finding_name}: ${f.affected_asset?.asset_name || f.location?.resource_name || f.provider}`
    ),
    links: [LINKS.inventory],
  }
}

/** Search asset names/algorithms, then finding names/descriptions. */
async function lookup(ov, terms) {
  for (const t of terms) {
    const hit = (await algorithmLookup(ov, t)) || (await findingLookup(ov, t))
    if (hit) return hit
  }
  return null
}

async function search(ov, question) {
  const tokens = question
    .toLowerCase()
    .split(/[^a-z0-9._-]+/)
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t))
    .sort((a, b) => b.length - a.length)
  return lookup(ov, tokens.slice(0, 3))
}

// --------------------------------------------------------------------- entry --

export async function askCopilot(question) {
  const q = question.toLowerCase().trim()
  const ov = await api.overview()

  if (!ov?.kpis) {
    return {
      text:
        ov?.scans_in_progress > 0
          ? 'A scan is still running. Ask me again once it finishes.'
          : 'There is no completed scan yet, so there is no data to analyse. Run a scan (the Overview page has an offline demo scan) and ask again.',
      links: [LINKS.overview],
    }
  }

  const provider = PROVIDERS.find((p) => new RegExp(`\\b${p}\\b`).test(q))
  const algToken = q.match(/\b(rsa|ecdsa|ecdh|ecc|dsa|dh|x25519|ed25519|aes|3des|des|rc4|md5|sha-?1|sha-?256|ml-?kem|ml-?dsa|slh-?dsa|p-?256|p-?384)\b/)?.[0]

  if (has(q, /^(hi|hello|hey|help)\b|what can you/)) return help(ov)
  if (has(q, /\b(fix|remediat|mitigat|recommend|upgrade)|\bhow (do|can|should) (i|we)\b/)) return remediation(ov)
  if (provider) return providerBreakdown(ov, provider)
  if (has(q, /\b(providers?|clouds?|connectors?|sources?)\b/)) return providerBreakdown(ov, null)
  if (has(q, /\b(certificat|certs?\b|expir)/)) return certificates(ov)
  if (has(q, /\b(complian\w*|nist|fips|cnsa|polic\w*|audit)\b/) && !has(q, /\breports?\b/)) return compliance(ov)
  if (has(q, /\b(report|summary|snapshot|export|download|executive)s?\b/)) return report(ov)
  if (has(q, /\b(readiness|ready|posture|progress|migrat|score)/)) return readiness(ov)
  if (algToken) {
    // asset names use "ML-KEM", "SHA-1" etc.; try the typed form, then the hyphenated form
    const hyphenated = algToken.replace(/^(ml|slh|sha|p)-?/, '$1-')
    return (
      (await lookup(ov, [...new Set([algToken, hyphenated])])) || {
        text: `Nothing in the latest scan uses or mentions "${algToken}".`,
        links: [LINKS.inventory],
      }
    )
  }
  if (has(q, /\b(vulnerab|algorithm|cipher|quantum|shor|pqc)/)) return vulnerableAlgorithms(ov)
  if (has(q, /\b(tls|ssl|protocol|endpoint)/)) return topRisks(ov, { q: 'TLS' }, ' related to TLS')
  if (has(q, /\b(risk|critical|high|worst|priorit|finding|issue|threat|top)/)) return topRisks(ov)

  return (
    (await search(ov, q)) || {
      ...help(ov),
      text: `I couldn't match that to your scan data. ${help(ov).text}`,
    }
  )
}
