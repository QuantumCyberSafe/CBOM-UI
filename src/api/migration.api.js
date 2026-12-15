// PQC migration.
//
// Live backend:
//   GET  /migration/plans     - saved migration plans (newest first), each with rescan verification counts
//   POST /migration/generate  - build a plan from the latest completed scan (analyst/admin)
// Progress is derived from the newest plan: an item counts as migrated only when a newer completed scan no
// longer classifies the asset as quantum-vulnerable ("verified"). Generating a plan is never counted as progress.
// Demo mode keeps the sample progress (mockModules.migrationProgress). The migration backlog on the PQC
// Migration Center page is still derived from scan results in src/api/analytics.js (buildBacklog).

import { apiRequest, IS_DEMO_MODE, liveOrMock } from './client'
import { ENDPOINTS } from './endpoints'
import { mockModules } from './mockModules'

const E = ENDPOINTS.migration

function itemIn(i) {
  return {
    id: i.id,
    position: i.position,
    assetId: i.asset_id,
    assetName: i.asset_name || i.asset_id,
    assetType: i.asset_type,
    provider: i.provider,
    currentAlgorithm: i.current_algorithm || '—',
    recommendedAlgorithm: i.recommended_algorithm || '—',
    standard: i.standard || '',
    rationale: i.rationale || '',
    priority: i.priority,
    status: i.status,
    verificationStatus: i.verification_status,
  }
}

function planIn(p) {
  const v = p.verification || {}
  return {
    id: p.id,
    name: p.name,
    status: p.status,
    scanId: p.scan_id,
    mappingVersion: p.mapping_version,
    createdAt: p.created_at,
    itemCount: Number(p.item_count) || 0,
    itemsByPriority: p.items_by_priority || {},
    manualReview: Number(p.manual_review) || 0,
    verification: {
      checkedAgainstScanId: v.checked_against_scan_id || null,
      verified: Number(v.verified) || 0,
      stillVulnerable: Number(v.still_vulnerable) || 0,
      notObserved: Number(v.not_observed) || 0,
    },
    items: (p.items || []).map(itemIn),
  }
}

function progressFromPlan(plan) {
  const total = plan?.itemCount || 0
  const verified = plan?.verification.verified || 0
  return {
    progressPercent: total ? Math.round((verified / total) * 100) : 0,
    migratedCount: verified,
    totalCandidates: total,
    milestones: [
      { id: 'plan', label: 'Migration plan generated', completed: Boolean(plan) },
      { id: 'rescan', label: 'Verification rescan completed', completed: Boolean(plan?.verification.checkedAgainstScanId) },
      { id: 'validation', label: 'All planned assets verified', completed: total > 0 && verified === total },
    ],
    updatedAt: plan?.createdAt || null,
  }
}

export const migrationApi = {
  /** Progress widget data (live: derived from the newest plan of GET /migration/plans; demo: sample progress). */
  async getProgress() {
    if (!IS_DEMO_MODE) {
      const res = await apiRequest(E.plans, { query: { page_size: 1, include_items: false } })
      return progressFromPlan(res?.items?.length ? planIn(res.items[0]) : null)
    }
    const res = await mockModules.migrationProgress()
    return {
      progressPercent: Number(res?.progress_pct) || 0,
      migratedCount: Number(res?.migrated_count) || 0,
      totalCandidates: Number(res?.total_candidates) || 0,
      milestones: (res?.milestones || []).map((m) => ({ id: m.id, label: m.label, completed: Boolean(m.completed) })),
      updatedAt: res?.updated_at || null,
    }
  },

  /** Saved plans exist only on the live backend (the demo sample backend has none). */
  plansSupported: !IS_DEMO_MODE,

  /** GET /migration/plans — newest plan with its items, or null. */
  async latestPlan() {
    const res = await liveOrMock(
      () => apiRequest(E.plans, { query: { page_size: 1, include_items: true } }),
      () => Promise.resolve({ items: [] })
    )
    return res?.items?.length ? planIn(res.items[0]) : null
  },

  /** POST /migration/generate — creates a plan from the latest completed scan (analyst or admin). */
  async generatePlan({ scanId, name } = {}) {
    const body = {}
    if (scanId) body.scan_id = scanId
    if (name) body.name = name
    return planIn(await apiRequest(E.generate, { method: 'POST', body }))
  },
}
