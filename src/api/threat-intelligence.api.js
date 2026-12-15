// Threat Intelligence. Adapters turn the snake_case contract into the shape the ThreatIntelligence page renders.
//
// Live backend: GET /threat-intelligence/advisories serves a curated, sourced and versioned catalogue matched
// against the latest scan (severity = worst finding severity on matched assets, null when nothing matched).
// There is no feed sync and no mitigation queue on the backend, so those actions are demo-only.

import { apiRequest, IS_DEMO_MODE, liveOrMock } from './client'
import { ENDPOINTS } from './endpoints'
import { formatShortDate, formatStamp, titleCase } from './format'
import { mockModules } from './mockModules'

const E = ENDPOINTS.threatIntelligence

/** Feed sync and mitigation queueing exist only in the demo sample backend. */
export const THREAT_ACTIONS_SUPPORTED = IS_DEMO_MODE

function advisoryIn(a) {
  return {
    id: a.id,
    category: titleCase(a.category),
    severity: a.severity ? titleCase(a.severity) : 'Not Observed',
    cvss: typeof a.cvss_score === 'number' ? a.cvss_score.toFixed(1) : '—',
    published: formatShortDate(a.published_at),
    title: a.title,
    affected: a.affected || (IS_DEMO_MODE ? '—' : 'Not observed in latest scan'),
    source: a.source || '—',
    summary: a.summary || '',
    mitigation: a.mitigation || '',
    mitigationQueued: Boolean(a.mitigation_queued),
  }
}

export const threatIntelligenceApi = {
  /** GET /threat-intelligence/advisories?q&category&severity&page&page_size&sort */
  async listAdvisories(query = { page_size: 100 }) {
    const res = await liveOrMock(() => apiRequest(E.advisories, { query }), () => mockModules.listAdvisories(query))
    return {
      ...res,
      items: (res?.items || []).map(advisoryIn),
      categories: (res?.categories || []).map(titleCase),
      lastSynced: res?.last_synced_at
        ? formatStamp(res.last_synced_at)
        : res?.catalogue_version
          ? `${res.catalogue_version}${res.catalogue_updated ? ` (${formatShortDate(res.catalogue_updated)})` : ''}`
          : 'Never',
    }
  },

  /** POST /threat-intelligence/sync */
  async syncFeeds() {
    if (!THREAT_ACTIONS_SUPPORTED) throw new Error('Feed sync is not available on this backend.')
    const res = await liveOrMock(() => apiRequest(E.sync, { method: 'POST' }), () => mockModules.syncAdvisories())
    return { ...res, lastSynced: res?.last_synced_at ? formatStamp(res.last_synced_at) : 'Just now' }
  },

  /** POST (queue) or DELETE (un-queue) /threat-intelligence/advisories/{id}/mitigation */
  async setMitigationQueued(advisoryId, queued) {
    if (!THREAT_ACTIONS_SUPPORTED) throw new Error('Mitigation queueing is not available on this backend.')
    const res = queued
      ? await liveOrMock(() => apiRequest(E.mitigation(advisoryId), { method: 'POST' }), () => mockModules.queueMitigation(advisoryId))
      : await liveOrMock(
          () => apiRequest(E.mitigation(advisoryId), { method: 'DELETE' }),
          () => mockModules.unqueueMitigation(advisoryId)
        )
    // 204 from DELETE is valid: fall back to the requested state
    return { advisoryId, queued: res ? Boolean(res.mitigation_queued) : queued, taskId: res?.task_id || null }
  },
}
