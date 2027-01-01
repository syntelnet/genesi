'use client'
import { useCallback, useRef, useState } from 'react'

/**
 * Valor que o componente guarda sozinho (defaultValue) ou que vem de fora (value + onChange), como os campos do
 * React: o componente funciona dos dois jeitos.
 */
export function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (value: T) => void) {
  const [inner, setInner] = useState(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? value : inner
  const latest = useRef(onChange)
  latest.current = onChange
  const set = useCallback(
    (next: T) => {
      if (!controlled) setInner(next)
      latest.current?.(next)
    },
    [controlled],
  )
  return [current, set] as const
}
