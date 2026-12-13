import { createContext, useContext } from 'react'

export const MigrationContext = createContext(null)

export function useMigration() {
  const ctx = useContext(MigrationContext)
  if (!ctx) {
    throw new Error('useMigration must be used within a MigrationProvider')
  }
  return ctx
}
