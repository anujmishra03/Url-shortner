import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const DataRefreshContext = createContext(null)

/** Lets a mutation on one page refresh data shown on every other page. */
export function DataRefreshProvider({ children }) {
  const [version, setVersion] = useState(0)
  const refresh = useCallback(() => setVersion((current) => current + 1), [])
  const value = useMemo(() => ({ version, refresh }), [version, refresh])

  return <DataRefreshContext.Provider value={value}>{children}</DataRefreshContext.Provider>
}

export function useDataRefresh() {
  const context = useContext(DataRefreshContext)
  if (!context) throw new Error('useDataRefresh must be used inside DataRefreshProvider')
  return context
}
