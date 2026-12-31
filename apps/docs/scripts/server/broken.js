// Histórias quebradas de propósito, uma para cada regra: o teste confere que a conferência acusa todas (server.test.mjs)
import { h } from 'vue'

let count = 0
const setups = {
  Certa: () => () => h('p', 'igual'),
  NaoDesenha: () => { const width = window.innerWidth; return () => h('p', width) },
  NaoBate: () => () => h('p', typeof window === 'undefined' ? 'servidor' : 'navegador'),
  Vaza: () => { const turn = ++count; return () => h('p', turn) },
}
const story = (setup) => ({ render: () => ({ setup }) })
export const files = {
  'quebradas.js': async () => ({ default: { title: 'Quebradas' }, ...Object.fromEntries(Object.entries(setups).map(([name, setup]) => [name, story(setup)])) }),
  'nao-importa.js': async () => { throw new ReferenceError('document is not defined') },
}
export { draw, hydrate } from './vue.js'
