import { useSyncExternalStore } from 'react'
import { lab } from '../../../docs/src/playground/identities.js'

/** O estado do laboratório em React: { lab, state } */
export const usePlayground = () => ({ lab, state: useSyncExternalStore(lab.subscribe, lab.get, lab.get) })
