import { useCallback, useSyncExternalStore } from 'react'
import { usePaceStore } from './usePaceStore.ts'

type HydrationSource = {
  persist: {
    hasHydrated: () => boolean
    onFinishHydration: (listener: () => void) => () => void
  }
}

function notHydrated(): boolean {
  return false
}

/** True once the persisted snapshot has been read. Pass a store in tests. */
export function useHydrated(source: HydrationSource = usePaceStore): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => source.persist.onFinishHydration(onStoreChange),
    [source],
  )
  const hydrated = useCallback(() => source.persist.hasHydrated(), [source])

  return useSyncExternalStore(subscribe, hydrated, notHydrated)
}
