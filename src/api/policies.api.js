// Security Policies. Live backend: policies are per-tenant switches over the scanner's finding rules and run in
// audit mode only (PATCH with mode 'enforce' is rejected), so the mode toggle is demo-only. violations is null
// when the policy is disabled or no completed scan exists.

import { apiRequest, IS_DEMO_MODE, liveOrMock } from './client'
import { ENDPOINTS } from './endpoints'
import { titleCase } from './format'
import { mockModules } from './mockModules'

const E = ENDPOINTS.policies

export const POLICY_ENFORCE_SUPPORTED = IS_DEMO_MODE

function policyIn(p) {
  return {
    id: p.id,
    name: p.name,
    framework: p.framework || '—',
    mode: titleCase(p.mode), // 'enforce' | 'audit' -> 'Enforce' | 'Audit'
    enabled: Boolean(p.enabled),
    violations: typeof p.violations === 'number' ? p.violations : null,
    description: p.description || '',
    updatedAt: p.updated_at || null,
  }
}

export const policiesApi = {
  /** GET /policies */
  async listPolicies(query = { page_size: 100 }) {
    const res = await liveOrMock(() => apiRequest(E.list, { query }), () => mockModules.listPolicies(query))
    return { ...res, items: (res?.items || []).map(policyIn) }
  },

  /** PATCH /policies/{id}  body: { enabled?: boolean, mode?: 'enforce' | 'audit' } */
  async updatePolicy(id, { enabled, mode } = {}) {
    const body = {}
    if (enabled !== undefined) body.enabled = Boolean(enabled)
    if (mode !== undefined) body.mode = String(mode).toLowerCase()
    const res = await liveOrMock(() => apiRequest(E.detail(id), { method: 'PATCH', body }), () => mockModules.updatePolicy(id, body))
    return policyIn(res)
  },
}
