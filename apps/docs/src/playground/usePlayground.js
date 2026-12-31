import { onScopeDispose, shallowRef } from 'vue'
import { lab } from './identities.js'

/** O estado do laboratório em Vue: { lab, state } */
export function usePlayground() {
  const state = shallowRef(lab.get())
  onScopeDispose(lab.subscribe(() => { state.value = lab.get() }))
  return { lab, state }
}
