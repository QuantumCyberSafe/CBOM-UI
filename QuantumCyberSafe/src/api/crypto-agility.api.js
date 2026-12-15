// Crypto Agility.
//
// Live backend: GET /crypto-agility/overview returns counts from the latest completed scan (algorithm
// distribution, TLS / key-rotation / post-quantum indicators, per-provider classification). It deliberately has
// no composite agility score. Per-system agility scores and hot-swap simulations (/crypto-agility/systems,
// /simulations) are not implemented by the backend and exist only in demo mode.

import { apiRequest, IS_DEMO_MODE, liveOrMock } from './client'
import { ENDPOINTS } from './endpoints'
import { mockModules } from './mockModules'

const E = ENDPOINTS.cryptoAgility

function systemIn(s) {
  return {
    id: s.id,
    system: s.system,
    layer: s.layer || '—',
    abstraction: s.abstraction || '—',
    agilityScore: Number(s.agility_score) || 0,
    hotSwapReady: Boolean(s.hot_swap_ready),
    activeProfile: s.active_profile || '—',
  }
}

export const AGILITY_SIMULATION_SUPPORTED = IS_DEMO_MODE

export const cryptoAgilityApi = {
  /** GET /crypto-agility/overview?scan_id — live backend only. */
  async overview(scanId) {
    return apiRequest(E.overview, { query: { scan_id: scanId } })
  },

  /** GET /crypto-agility/systems */
  async listSystems(query = { page_size: 100 }) {
    const res = await liveOrMock(() => apiRequest(E.systems, { query }), () => mockModules.listAgilitySystems(query))
    return { ...res, items: (res?.items || []).map(systemIn) }
  },

  /** POST /crypto-agility/simulations  body: { profile_id } — dry run, changes nothing. */
  async simulateProfileSwap(profileId) {
    const body = { profile_id: profileId }
    const res = await liveOrMock(
      () => apiRequest(E.simulations, { method: 'POST', body }),
      () => mockModules.simulateProfileSwap(body)
    )
    const results = res?.results || []
    return {
      simulationId: res?.simulation_id || null,
      status: res?.status || 'completed',
      compatible: results.filter((r) => r.compatible).length,
      total: results.length,
      results,
    }
  },
}
