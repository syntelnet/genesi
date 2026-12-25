// Descontinuado: use animation.js. Os nomes antigos, em português, valem até a próxima versão.
import * as animation from './animation.js'

export const APAGADA = animation.OFF
export const TOTAL_DE_TRILHAS = animation.TRACK_COUNT
export const ESPALHA_MS = animation.SPREAD_MS
export const INTERVALO_MS = { menor: animation.INTERVAL_MS.min, maior: animation.INTERVAL_MS.max }
export const VOLTA_DA_LUZ_MS = animation.LIGHT_LOOP_MS
export const JANELA_ATIVA_MS = animation.ACTIVE_WINDOW_MS
export const impulso = animation.impulse
export function corrente(fase, atraso) {
  'worklet'
  const { traveled, lit } = animation.current(fase, atraso)
  return { corrido: traveled, aceso: lit }
}
export const sortearDisparo = animation.randomFiring
export const sortearIntervalo = animation.randomInterval
