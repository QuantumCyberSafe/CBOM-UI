import { useMemo, useState } from 'react'
import {
  PQC_MIGRATION_BASE_PERCENT,
  PQC_MIGRATION_CANDIDATES,
  PQC_MIGRATION_MILESTONES,
} from '../data/mockData'
import { MigrationContext } from './useMigration'

export function MigrationProvider({ children }) {
  const [migratedAssets, setMigratedAssets] = useState({})

  const value = useMemo(() => {
    const migratedCount = Object.keys(migratedAssets).length
    const totalCandidates = PQC_MIGRATION_CANDIDATES.length
    const remainingBudget = 100 - PQC_MIGRATION_BASE_PERCENT
    const progressPercent = Math.min(
      100,
      Math.round(
        PQC_MIGRATION_BASE_PERCENT +
          (migratedCount / totalCandidates) * remainingBudget
      )
    )

    const milestones = PQC_MIGRATION_MILESTONES.map((step) => {
      if (step.id === 'implementation') {
        return { ...step, completed: migratedCount >= 1 }
      }
      if (step.id === 'validation') {
        return { ...step, completed: migratedCount === totalCandidates }
      }
      return step
    })

    function completeMigrationBatch(assetIds, targetStandard) {
      setMigratedAssets((prev) => {
        const next = { ...prev }
        for (const id of assetIds) {
          next[id] = {
            targetStandard,
            migratedAt: 'Dec 9, 2026 • Simulated',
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
      completeMigrationBatch,
      resetMigrationSimulation,
    }
  }, [migratedAssets])

  return (
    <MigrationContext.Provider value={value}>
      {children}
    </MigrationContext.Provider>
  )
}
