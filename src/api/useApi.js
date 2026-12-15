import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Load data from the backend. `loader` is called whenever `deps` change and on `reload()`.
 * Returns { data, error, loading, reload }.
 */
export function useApi(loader, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const seq = useRef(0)
  const loaderRef = useRef(loader)
  useEffect(() => {
    loaderRef.current = loader
  })

  const run = useCallback(({ silent = false } = {}) => {
    const id = ++seq.current
    if (!silent) setState((s) => ({ ...s, loading: true, error: null }))
    return loaderRef
      .current()
      .then((data) => {
        if (id === seq.current) setState({ data, error: null, loading: false })
      })
      .catch((error) => {
        if (id === seq.current) setState((s) => ({ ...s, error, loading: false }))
      })
  }, [])

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- fetching is the external sync here
    run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { ...state, reload: run }
}
