import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Loads data from the API service layer and exposes manual reload.
 * `deps` controls when a fresh request is issued; changing the fetcher alone
 * does not trigger a request, but the latest fetcher is always used.
 */
export function useAsyncData(fetcher, deps = []) {
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  const [state, setState] = useState({ data: null, loading: true, error: null })

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setState((prev) => ({ ...prev, loading: true, error: null }))

    try {
      const data = await fetcherRef.current()
      setState({ data, loading: false, error: null })
      return data
    } catch (error) {
      setState((prev) => ({ ...prev, loading: false, error }))
      return null
    }
  }, [])

  useEffect(() => {
    load()
    // The caller controls refresh through `deps`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { ...state, reload: load }
}
