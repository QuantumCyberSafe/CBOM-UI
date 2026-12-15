import { useCallback, useMemo, useRef, useState } from 'react'
import { IS_DEMO_MODE } from '../api/config'
import { migrationApi } from '../api/migration.api'
import { MigrationContext } from './useMigration'

/**
 * PQC migration progress for the Overview widget and the executive report.
 * Data: GET /migration/progress (PROPOSED), loaded once when the first consumer mounts (see useMigration).
 * Demo mode only: completeMigrationBatch() simulates migrations on top of the sample progress with the
 * original formula  base + migrated / candidates × (100 − base).
 */
export function MigrationProvider({ children }) {
  const [migratedAssets, setMigratedAssets] = useState({})
  const [remote, setRemote] = useState({ data: null, error: null, loading: false })
  const requested = useRef(false)

  const load = useCallback((force = false) => {
    if (requested.current && !force) return
    requested.current = true
    setRemote((r) => ({ ...r, loading: true, error: null }))
    migrationApi.getProgress().then(
      (data) => setRemote({ data, error: null, loading: false }),
      (error) => setRemote((r) => ({ ...r, error, loading: false }))
    )
  }, [])

  const value = useMemo(() => {
    const base = remote.data
    const simulated = IS_DEMO_MODE ? Object.keys(migratedAssets).length : 0
    const migratedCount = IS_DEMO_MODE ? simulated : (base?.migratedCount ?? 0)
    const totalCandidates = base?.totalCandidates ?? 0

    let progressPercent = base ? base.progressPercent : null
    let milestones = base?.milestones ?? []
    if (IS_DEMO_MODE && base && totalCandidates) {
      const remainingBudget = 100 - base.progressPercent
      progressPercent = Math.min(
        100,
        Math.round(base.progressPercent + (simulated / totalCandidates) * remainingBudget)
      )
      milestones = base.milestones.map((step) => {
        if (step.id === 'implementation') return { ...step, completed: simulated >= 1 }
        if (step.id === 'validation') return { ...step, completed: simulated === totalCandidates }
        return step
      })
    }

    function completeMigrationBatch(assetIds, targetStandard) {
      if (!IS_DEMO_MODE) return // live progress comes from the backend only
      setMigratedAssets((prev) => {
        const next = { ...prev }
        for (const id of assetIds) {
          next[id] = {
            targetStandard,
            migratedAt: `${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} • Simulated`,
          }
        }
        return next
      })
    }

    function resetMigrationSimulation() {
      setMigratedAssets({})
    }

    return {
      migratedAssets,
      migratedCount,
      totalCandidates,
      progressPercent,
      milestones,
      loading: remote.loading || (!remote.data && !remote.error),
      error: remote.error,
      load,
      reload: () => load(true),
      completeMigrationBatch,
      resetMigrationSimulation,
    }
  }, [migratedAssets, remote, load])

  return (
    <MigrationContext.Provider value={value}>
      {children}
    </MigrationContext.Provider>
  )
}
