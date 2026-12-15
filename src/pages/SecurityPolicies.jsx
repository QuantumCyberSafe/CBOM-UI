import { useState } from 'react'
import { AlertTriangle, CheckCircle2, ClipboardCheck } from 'lucide-react'
import { POLICY_ENFORCE_SUPPORTED, policiesApi } from '../api/policies.api'
import { useApi } from '../api/useApi'
import ActionNotice from '../components/ActionNotice'
import { SpotlightCard, StaggerContainer, StaggerItem } from '../components/animations'
import { apiStateView } from '../components/apiState'

export default function SecurityPolicies() {
  const policyState = useApi(() => policiesApi.listPolicies({ page_size: 100 }), [])
  // id -> policy as returned by the last successful PATCH
  const [updated, setUpdated] = useState({})
  const [busyId, setBusyId] = useState('')
  const [notice, setNotice] = useState(null)
  const policies = (policyState.data?.items || []).map((pol) => updated[pol.id] || pol)

  async function savePolicy(pol, patch, okText) {
    if (busyId) return
    setBusyId(pol.id)
    setNotice(null)
    try {
      const next = await policiesApi.updatePolicy(pol.id, patch)
      setUpdated((prev) => ({ ...prev, [pol.id]: next }))
      setNotice({ kind: 'ok', text: okText(next) })
    } catch (err) {
      setNotice({ kind: 'error', text: `Could not update ${pol.id}: ${err.message}` })
    } finally {
      setBusyId('')
    }
  }

  function togglePolicy(pol) {
    savePolicy(pol, { enabled: !pol.enabled }, (next) => `${next.id} ${next.enabled ? 'enabled' : 'disabled'}.`)
  }

  function toggleMode(pol) {
    savePolicy(pol, { mode: pol.mode === 'Enforce' ? 'audit' : 'enforce' }, (next) => `${next.id} set to ${next.mode} mode.`)
  }

  const stateView = apiStateView(policyState, {
    title: 'security policies',
    isEmpty: (d) => !d?.items?.length,
    emptyText: 'No cryptographic policies are defined for this workspace yet.',
  })

  const activeCount = policies.filter((p) => p.enabled).length
  const totalViolations = policies
    .filter((p) => p.enabled)
    .reduce((sum, p) => sum + (p.violations || 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
            <span>Governance</span>
            <span className="h-1 w-1 rounded-full bg-blue-600" />
            <span>Cryptographic Guardrails</span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2249] sm:text-3xl">
              Security Policies
            </h1>
          </div>
          <p className="max-w-2xl text-sm text-slate-600">
            Configure minimum key lengths, hybrid PQC requirements, and
            prohibited classical primitives across CI/CD and ingress gateways.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start lg:self-center">
          <div className="QuantumCyberSafe-card rounded-xl px-4 py-2 text-xs">
            <span className="text-slate-500">Active Rules: </span>
            <strong className="font-mono text-blue-700">
              {activeCount}/{policies.length}
            </strong>
          </div>
          <div className="QuantumCyberSafe-card rounded-xl border-rose-200/80 px-4 py-2 text-xs">
            <span className="text-slate-500">Open Violations: </span>
            <strong className="font-mono text-rose-600">
              {totalViolations}
            </strong>
          </div>
        </div>
      </div>

      <ActionNotice notice={notice} />

      {stateView || (
        <StaggerContainer className="space-y-3.5">
          {policies.map((pol) => (
            <StaggerItem key={pol.id}>
              <SpotlightCard className="QuantumCyberSafe-card flex flex-col justify-between gap-4 rounded-2xl p-5 transition hover:border-blue-300 md:flex-row md:items-center">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-blue-700">
                    {pol.id}
                  </span>
                  <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-blue-700">
                    {pol.framework}
                  </span>
                  {pol.violations > 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-rose-700">
                      <AlertTriangle className="h-3 w-3" />
                      {pol.violations} violations
                    </span>
                  ) : pol.violations === null ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-slate-500">
                      Not assessed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />0 violations
                    </span>
                  )}
                </div>
                <h2 className="text-sm font-bold text-[#0B2249]">{pol.name}</h2>
                <p className="max-w-2xl text-xs leading-relaxed text-slate-600">
                  {pol.description}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => toggleMode(pol)}
                  disabled={busyId === pol.id || !POLICY_ENFORCE_SUPPORTED}
                  title={POLICY_ENFORCE_SUPPORTED ? undefined : 'Policies run in audit mode: findings are reported, nothing is blocked.'}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    pol.mode === 'Enforce'
                      ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                      : 'border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100'
                  }`}
                >
                  Mode: {pol.mode}
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={pol.enabled}
                  aria-label={`Toggle ${pol.name}`}
                  onClick={() => togglePolicy(pol)}
                  disabled={busyId === pol.id}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition ${
                    pol.enabled
                      ? 'border-emerald-500 bg-emerald-500'
                      : 'border-slate-300 bg-slate-200'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                      pol.enabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </SpotlightCard>
            </StaggerItem>
          ))}
        </StaggerContainer>
      )}
    </div>
  )
}
