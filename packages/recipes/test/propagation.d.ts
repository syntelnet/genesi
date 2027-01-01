import type { Identity, Recipes } from '../src/experimental.js'

type Draw = (piece: string, options: { part: string; choice: Record<string, any>; state?: string; identity?: Identity }) => Promise<void>
export const PIECES: string[]
export const VARIANTS: string[]
export const IN_BROWSER: string[]
export function probe(lose?: string): Identity
export function lost(piece: string, draw: Draw, options?: { lose?: string }): Promise<string[]>
export function wrongDefaults(piece: string, draw: Draw, options: { merge: (classes: string) => string; own?: Partial<Recipes> }): Promise<string[]>
export function missingStates(piece: string, draw: Draw): Promise<string[]>
export function expectedLoss(variant: string): string[]
