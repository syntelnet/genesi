'use client'
import { useCallback, useSyncExternalStore } from 'react'

/** Se a consulta de mídia vale agora; muda junto com a tela ou a preferência. No servidor, false */
export function useMediaQuery(query: string) {
  const subscribe = useCallback((listener: () => void) => {
    const media = window.matchMedia(query)
    media.addEventListener('change', listener)
    return () => media.removeEventListener('change', listener)
  }, [query])
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false)
}
