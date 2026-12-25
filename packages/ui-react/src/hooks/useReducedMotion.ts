'use client'
import { useMediaQuery } from './useMediaQuery'

/** Se o sistema pede menos movimento; muda junto com a preferência */
export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)')
