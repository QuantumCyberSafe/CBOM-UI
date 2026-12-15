import { createContext, useContext, useEffect } from 'react'

export const MigrationContext = createContext(null)

/** Access migration progress; the first consumer triggers GET /migration/progress. */
export function useMigration() {
  const ctx = useContext(MigrationContext)
  const load = ctx?.load
  useEffect(() => {
    load?.()
  }, [load])
  if (!ctx) {
    throw new Error('useMigration must be used within a MigrationProvider')
  }
  return ctx
}
