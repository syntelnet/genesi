// O limite precisa reprovar o que cresce e o que vem sem ninguém pedir
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { compare, limit } from './size-rules.mjs'

const weight = (gzip) => ({ bytes: gzip * 3, gzip })
const item = { js: weight(40000), later: weight(0), css: weight(20000), packages: ['vue'], downloaded: [] }

test('dentro da folga passa; acima, não', () => {
  assert.equal(limit(40000), 42000)
  assert.equal(limit(2000), 3000)
  assert.deepEqual(compare({ button: item }, { button: { ...item, js: weight(42000) } }), [])
  assert.match(compare({ button: item }, { button: { ...item, js: weight(42001) } })[0], /JS com 42\.0 KB, limite 42\.0 KB/)
  assert.match(compare({ button: item }, { button: { ...item, css: weight(30000) } })[0], /CSS/)
})

test('biblioteca, fonte ou caso a mais reprova, mesmo leve', () => {
  assert.deepEqual(compare({ button: item }, { button: { ...item, packages: ['chart.js', 'vue'] } }), ['button: passou a trazer chart.js'])
  assert.deepEqual(compare({ button: item }, { button: { ...item, downloaded: ['inter.woff2'] } }), ['button: o navegador passou a baixar inter.woff2'])
  assert.match(compare({}, { button: item })[0], /não tem linha de base/)
  assert.match(compare({ button: item }, {})[0], /não foi medido/)
})
