import { useState } from 'react'
import { ClipboardList, Save } from 'lucide-react'
import { formatDateTime, titleCase } from '../../api/format'
import { migrationApi } from '../../api/migration.api'
import { useApi } from '../../api/useApi'
import { useMigration } from '../../context/useMigration'
import ActionNotice from '../ActionNotice'
import { apiStateView } from '../apiState'

const VERIFICATION_STYLES = {
  verified: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  still_vulnerable: 'border-rose-200 bg-rose-50 text-rose-700',
  not_observed: 'border-slate-200 bg-white text-slate-500',
  pending_rescan: 'border-blue-200 bg-blue-50 text-blue-700',
}

/**
 * Saved migration plan (GET /migration/plans, POST /migration/generate). Progress counts only assets that a
 * newer completed scan verified as no longer quantum-vulnerable. Live backend only.
 */
export default function MigrationPlanPanel({ scanId }) {
  const planState = useApi(() => migrationApi.latestPlan(), [])
  const migration = useMigration()
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)
  const plan = planState.data

  async function generate() {
    if (busy) return
    setBusy(true)
    setNotice(null)
    try {
      const created = await migrationApi.generatePlan({ scanId })
      setNotice({ kind: 'ok', text: `Saved "${created.name}" with ${created.itemCount} item(s).` })
      await planState.reload({ silent: true })
      migration.reload?.()
    } catch (err) {
      setNotice({ kind: 'error', text: `Could not generate a migration plan: ${err.message}` })
    } finally {
      setBusy(false)
    }
  }

  const stateView = apiStateView(planState, { title: 'migration plans', compact: true })
  const v = plan?.verification

  return (
    <div className="QuantumCyberSafe-card space-y-4 rounded-2xl p-5">
      <div className="flex flex-col justify-between gap-3 border-b border-blue-100 pb-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-4 w-4 text-blue-600" />
          <h2 className="font-display text-base font-bold text-[#0B2249]">Saved migration plan</h2>
        </div>
        <button
          type="button"
          onClick={generate}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-xs font-semibold text-[#0B2249] transition hover:bg-blue-50 disabled:opacity-50"
        >
          <Save className="h-4 w-4 text-blue-600" />
          {busy ? 'Generating…' : plan ? 'Generate new plan from this scan' : 'Generate plan from this scan'}
        </button>
      </div>

      <ActionNotice notice={notice} />

      {stateView ||
        (!plan ? (
          <p className="text-xs text-slate-500">
            No migration plan has been saved yet. Generating one records the recommended NIST PQC replacement for each
            quantum-vulnerable asset; progress is then verified by later scans.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 text-xs md:grid-cols-5">
              {[
                ['Plan items', plan.itemCount],
                ['Verified by rescan', v.verified],
                ['Still vulnerable', v.stillVulnerable],
                ['Not observed', v.notObserved],
                ['Manual review', plan.manualReview],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-3">
                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
                  <p className="mt-1 font-display text-lg font-bold text-[#0B2249]">{value}</p>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-500">
              {plan.name} · created {formatDateTime(plan.createdAt)} · mapping {plan.mappingVersion} ·{' '}
              {v.checkedAgainstScanId
                ? `verified against scan ${v.checkedAgainstScanId}`
                : 'awaiting a newer completed scan to verify changes'}
            </p>
            {plan.items.length > 0 && (
              <div className="max-h-72 overflow-auto rounded-xl border border-blue-100">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-[#F8FAFF] text-[10.5px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Asset</th>
                      <th className="px-3 py-2">Current</th>
                      <th className="px-3 py-2">Recommended</th>
                      <th className="px-3 py-2">Priority</th>
                      <th className="px-3 py-2">Verification</th>
                    </tr>
                  </thead>
                  <tbody>
                    {plan.items.map((item) => (
                      <tr key={item.id} className="border-t border-blue-50">
                        <td className="px-3 py-2 font-medium text-[#0B2249]">{item.assetName}</td>
                        <td className="px-3 py-2 font-mono text-slate-700">{item.currentAlgorithm}</td>
                        <td className="px-3 py-2 font-mono text-blue-700" title={item.rationale}>
                          {item.recommendedAlgorithm}
                          {item.standard ? <span className="ml-1 text-slate-500">({item.standard})</span> : null}
                        </td>
                        <td className="px-3 py-2">{titleCase(item.priority)}</td>
                        <td className="px-3 py-2">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${
                              VERIFICATION_STYLES[item.verificationStatus] || VERIFICATION_STYLES.pending_rescan
                            }`}
                          >
                            {titleCase(item.verificationStatus || 'pending_rescan')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ))}
    </div>
  )
}
