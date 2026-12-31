// Só para o tsc: o que o editor aceita e recusa numa identidade em dados
import { fromDtcg, identityCss, resolveIdentity, toDtcg, type IdentitySource, type RoleName } from '@syntelnet/tokens/experimental'

const light = {
  background: '#ffffff', layer: '#eeeeee', 'layer-hover': '#dddddd', overlay: '#000000', foreground: '#111111', 'muted-foreground': '#555555', placeholder: '#555555',
  primary: '#003366', 'primary-hover': '#002244', 'primary-foreground': '#ffffff', border: '#dddddd', 'border-strong': '#777777', ring: '{primary}', error: '#aa0000',
}
export const good: IdentitySource = { name: 'tipos', base: { 'curve-exit': [0.2, 0, 1, 0.9], 'font-text': ['Arial', 'sans-serif'] }, modes: { light }, density: { compact: { gutter: '0.5rem' } } }
export const css: string = identityCss([good])
export const primary: string | undefined = resolveIdentity(good).light.primary
export const role: RoleName = 'control-height'
export const back: IdentitySource = fromDtcg({ name: 'volta', ...toDtcg(good).files, roles: { 'cor.texto': 'foreground' } }).source

// @ts-expect-error falta papel obrigatório
export const missing: IdentitySource = { name: 'x', modes: { light: { background: '#ffffff' } } }
// @ts-expect-error papel que não existe
export const unknown: IdentitySource = { name: 'x', modes: { light: { ...light, 'primary-hovr': '#000000' } } }
// @ts-expect-error cor não entra na densidade
export const misplaced: IdentitySource = { name: 'x', modes: { light }, density: { compact: { primary: '#000000' } } }
