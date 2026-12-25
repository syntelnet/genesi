import { SIDES, PINS_PER_SIDE } from './drawing.js'

// Sem framework: o renderizador (Vue na web, Reanimated no React Native) só lê estas funções a cada quadro.
// A diretiva "worklet" deixa o Reanimated rodar impulso e corrente na thread da interface; fora dele, não faz nada.

export const OFF = -1
export const TRACK_COUNT = SIDES * PINS_PER_SIDE

const CROSSING_MS = 420
const RISE_MS = 100
const FALL_MS = 560

const TRACKS_START_MS = 380
const RUN_MS = 130
const FADE_MS = 650
/** Maior diferença, em ms, entre a saída das trilhas de um mesmo disparo. */
export const SPREAD_MS = 260

export const INTERVAL_MS = { min: 2400, max: 5600 }
export const LIGHT_LOOP_MS = 5000

/** Depois deste instante, nenhum disparo muda mais nada: o relógio para até o próximo. */
export const ACTIVE_WINDOW_MS = Math.max(
  CROSSING_MS + RISE_MS + FALL_MS,
  TRACKS_START_MS + SPREAD_MS + RUN_MS + FADE_MS,
)

/** Potencial de ação de um traço do logo (atraso de 0 a 1, do centro à borda): sobe rápido e apaga devagar. */
export function impulse(phase, delay) {
  'worklet'
  const t = phase - delay * CROSSING_MS
  if (t < 0) return 0
  if (t < RISE_MS) return t / RISE_MS
  if (t < RISE_MS + FALL_MS) return (1 - (t - RISE_MS) / FALL_MS) ** 2
  return 0
}

/** Uma trilha (atraso em ms ou `OFF`): a faísca a percorre (`traveled`), e ela fica acesa e se apaga (`lit`). */
export function current(phase, delay) {
  'worklet'
  if (delay === OFF) return { traveled: 0, lit: 0 }
  const t = phase - TRACKS_START_MS - delay
  const traveled = Math.min(Math.max(t / RUN_MS, 0), 1)
  const lit = t <= 0 ? 0 : t < RUN_MS ? 1 : Math.max(0, 1 - (t - RUN_MS) / FADE_MS) ** 1.6
  return { traveled, lit }
}

/**
 * O disparo da vez: para cada trilha (lado × pino), o atraso em ms ou `OFF`. Ora tudo, ora trilhas soltas,
 * um lado, dois lados ou nenhuma (apenas o pulso do logo), para não virar um loop repetitivo.
 */
export function randomFiring(random = Math.random) {
  const side = (i) => Math.floor(i / PINS_PER_SIDE)
  const mode = random()
  let isLit
  if (mode < 0.22) isLit = () => true
  else if (mode < 0.52) {
    const loose = Array.from({ length: TRACK_COUNT }, () => random() < 0.35)
    if (loose.filter(Boolean).length < 2) {
      const i = Math.floor(random() * TRACK_COUNT)
      loose[i] = loose[(i + 1) % TRACK_COUNT] = true
    }
    isLit = (i) => loose[i]
  } else if (mode < 0.74) {
    const chosen = Math.floor(random() * SIDES)
    isLit = (i) => side(i) === chosen
  } else if (mode < 0.9) {
    const first = Math.floor(random() * SIDES)
    const second = (first + 1 + Math.floor(random() * (SIDES - 1))) % SIDES
    isLit = (i) => side(i) === first || side(i) === second
  } else isLit = () => false
  return Array.from({ length: TRACK_COUNT }, (_, i) => (isLit(i) ? Math.round(random() * SPREAD_MS) : OFF))
}

export function randomInterval(random = Math.random) {
  return Math.round(INTERVAL_MS.min + random() * (INTERVAL_MS.max - INTERVAL_MS.min))
}
