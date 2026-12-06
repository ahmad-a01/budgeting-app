import { useCallback, useEffect, useState } from 'react'
import { load, save, type TallyData } from '../lib/storage'

/** The app's saved data, kept in sync with localStorage on every change. */
export function useTally() {
  const [data, setData] = useState<TallyData>(() => load())

  useEffect(() => {
    save(data)
  }, [data])

  const update = useCallback((change: (current: TallyData) => TallyData) => {
    setData((current) => change(current))
  }, [])

  return { data, update, replace: setData }
}
