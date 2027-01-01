import type { describe } from '../shared/content.js'

export type View = ReturnType<typeof describe>
/** O que é de cada identidade na cena: o fundo do palco e os desenhos (looks.js) */
export type Look = { stage: string; due: string; forecast: string; cap: 'butt' | 'round' }
