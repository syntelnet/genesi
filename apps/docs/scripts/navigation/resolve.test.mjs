// Para onde cada endereço leva, sem navegador: o que o endereço pede, a escolha guardada e a abertura, nesta ordem
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ADAPTERS, CATALOG, HOME, isCommon, MOVED, navigation, ORDER, pageId, resolve, START } from '../../.storybook/navigation.js'

const vue = navigation('vue', 'PRODUCTION')
const react = navigation('react', 'PRODUCTION')
const SITE = 'https://exemplo.org/genesi/'
const to = (href, nav = vue, preference = null) => { const found = resolve(href, nav, preference); return found && { ...found, url: decodeURIComponent(found.url) } }

test('endereço que existe fica onde está, com qualquer escolha guardada', () => {
  assert.equal(to(`${SITE}?path=/docs/componentes-button--visão-geral`, vue, 'react'), null)
  assert.equal(to(`${SITE}react/?path=/docs/componentes-button--visão-geral`, react, 'vue'), null)
})
test('a escolha guardada só vale na raiz, sem página pedida, e não manda para o desenvolvimento', () => {
  assert.equal(to(SITE, vue, null), null)
  assert.deepEqual(to(`${SITE}?globals=theme:dark`, vue, 'react'), { url: `${SITE}react/?globals=theme:dark` })
  assert.equal(to(SITE, vue, 'vue'), null)
  assert.equal(to(SITE, vue, 'svelte'), null, 'escolha antiga ou desconhecida')
  assert.equal(to(`${SITE}react/`, react, 'vue'), null, 'a pasta do React é sempre React')
  assert.equal(to('http://localhost:6006/', navigation('vue', 'DEVELOPMENT'), 'react'), null)
})
test('endereço antigo: página que mudou de lugar, com tema e seção', () => {
  assert.deepEqual(to(`${SITE}?path=/docs/introdução-comece-aqui--visão-geral&globals=theme:dark#x`), { url: `${SITE}?path=/docs/${START}&globals=theme:dark#x`, own: true })
  assert.deepEqual(to(`${SITE}?path=/docs/react_componentes-button--visão-geral`), { url: `${SITE}react/?path=/docs/componentes-button--visão-geral` })
  assert.deepEqual(to(`${SITE}?path=/story/react_componentes-dialog--grande`), { url: `${SITE}react/?path=/story/componentes-dialog--grande` })
  assert.deepEqual(to(`${SITE}react/?path=/docs/react_componentes-button--visão-geral`, react), { url: `${SITE}react/?path=/docs/componentes-button--visão-geral`, own: true })
})
test('o destino nunca pede outra mudança: não há volta', () => {
  for (const [old, now] of Object.entries(MOVED)) { assert.ok(!(now in MOVED), now); assert.equal(to(to(`${SITE}?path=/docs/${old}`).url), null) }
})
test('os caminhos entre as tecnologias funcionam em qualquer pasta, e localhost só no desenvolvimento', () => {
  assert.deepEqual(vue.adapters.map(({ base }) => base), ['react/', './'])
  assert.deepEqual(react.adapters.map(({ base }) => base), ['./', '../'])
  assert.doesNotMatch(JSON.stringify([vue, react]), /localhost/)
  assert.deepEqual(navigation('react', 'DEVELOPMENT').adapters.map(({ base }) => base), ['./', 'http://localhost:6006/'])
})
test('o menu tem as partes comuns e as páginas de partida', () => {
  assert.deepEqual([HOME, START, CATALOG].map(isCommon), [true, false, false])
  assert.equal(isCommon(`${pageId('Fundamentos/Cores')}--visão-geral`), true)
  assert.equal(ADAPTERS.filter(({ path }) => !path).length, 1, 'uma só na raiz')
  assert.equal(new Set(ORDER.filter((item) => typeof item === 'string')).size, ORDER.filter((item) => typeof item === 'string').length)
})
