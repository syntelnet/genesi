// O que cada parte de uma peça recebe, medido na página. Chamar useRecipes numa pasta não prova que a variante chega à receita: aqui cada
// receita vira uma sonda, que escreve numa classe o que recebeu. Quem desenha é o teste de cada adaptador (packages/ui-*/test/propagation.test.*).
import { recipesOf } from '../src/experimental.js'
import { ANATOMY, MARKS, STATES } from '../src/experimental-check.js'

const combinations = (variants = {}) => Object.entries(variants).reduce((list, [name, values]) => list.flatMap((item) => values.map((value) => ({ ...item, [name]: value }))), [{}])
const mark = (piece, part, choice) => ['sonda', piece, part, ...Object.entries(choice).map(([name, value]) => `${name}=${value}`)].join('_')

/** Uma identidade em que toda receita é uma sonda. lose: 'dialog.footer.divider', como se o componente esquecesse de passar essa variante */
export const probe = (lose) => ({
  name: 'sonda',
  recipes: Object.fromEntries(Object.entries(ANATOMY).map(([piece, parts]) => [piece, Object.fromEntries(Object.entries(parts).map(([part, { variants = {} }]) => [part, (given = {}) =>
    mark(piece, part, Object.fromEntries(Object.keys(variants).map((name) => [name, lose === `${piece}.${part}.${name}` ? undefined : given[name]])))]))])),
})

export const PIECES = Object.keys(ANATOMY)
/** Cada variante de cada parte: 'button.root.size' */
export const VARIANTS = Object.entries(ANATOMY).flatMap(([piece, parts]) => Object.entries(parts).flatMap(([part, { variants = {} }]) => Object.keys(variants).map((name) => `${piece}.${part}.${name}`)))
const partsOf = (piece) => Object.entries(ANATOMY[piece]).flatMap(([part, { variants }]) => combinations(variants).map((choice) => ({ part, choice })))
const found = (piece, part, choice) => document.getElementsByClassName(mark(piece, part, choice))[0]

/**
 * As partes e combinações que não chegaram à página. draw(piece, { part, choice, state, identity }) desenha a peça, só ela, com a
 * variante naquela parte; sem identity, fora de um escopo
 */
export async function lost(piece, draw, { lose } = {}) {
  const missing = []
  for (const { part, choice } of partsOf(piece)) {
    await draw(piece, { part, choice, identity: probe(lose) })
    if (!found(piece, part, choice)) missing.push(mark(piece, part, choice))
  }
  return missing
}

/**
 * Onde a forma padrão não é a esperada: no mesmo elemento que a sonda achou, dentro de um escopo; e, fora dele, a publicada em algum elemento
 * merge: o cn do adaptador. own: a forma publicada que só ele tem
 */
export async function wrongDefaults(piece, draw, { merge, own = {} }) {
  const wrong = []
  const has = (node, classes) => merge(classes).split(' ').filter(Boolean).every((name) => node?.classList.contains(name))
  const all = () => [...document.querySelectorAll('*')]
  for (const { part, choice } of partsOf(piece)) {
    await draw(piece, { part, choice, identity: probe() })
    const at = all().indexOf(found(piece, part, choice))
    await draw(piece, { part, choice, identity: { name: 'padrao' } })
    if (!has(all()[at], recipesOf({ name: 'padrao' }, piece)[part](choice))) wrong.push(`no escopo: ${mark(piece, part, choice)}`)
    await draw(piece, { part, choice })
    if (document.querySelector('[data-genesi-scope]')) wrong.push('fora do escopo, ficou um')
    if (!all().some((node) => has(node, recipesOf(null, piece, own[piece])[part](choice)))) wrong.push(`fora do escopo: ${mark(piece, part, choice)}`)
  }
  return wrong
}

/** Só no navegador: experiments/identity/check-pieces.mjs (ponteiro, foco pelo teclado) e a saída da janela */
export const IN_BROWSER = ['hover', 'focus', 'closed']
/** Os estados que a parte promete à receita e não mostra, pelo seletor que o guia ensina */
export async function missingStates(piece, draw) {
  const missing = []
  for (const [part, { states = [], marks }] of Object.entries(ANATOMY[piece])) for (const state of states) {
    if (IN_BROWSER.includes(state)) continue
    const [{ choice }] = partsOf(piece).filter((item) => item.part === part)
    await draw(piece, { part, choice, state, identity: probe() })
    if (!found(piece, part, choice)?.matches((marks ? MARKS : STATES)[state])) missing.push(`${piece}.${part}: ${state}`)
  }
  return missing
}
/** Quantas combinações perder uma variante apaga: todas as daquela parte, e nenhuma outra */
export const expectedLoss = (variant) => { const [piece, part] = variant.split('.'); return partsOf(piece).filter((item) => item.part === part).map(({ choice }) => mark(piece, part, choice)) }
