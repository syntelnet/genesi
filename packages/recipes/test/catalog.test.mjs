// As peças que aceitam receitas são as mesmas em Vue e React, e são as que a anatomia descreve
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { ANATOMY } from '../src/check.js'

const packages = join(import.meta.dirname, '../..')
const ADAPTERS = ['vue', 'react']
const folders = (adapter) => ['components', 'blocks'].flatMap((group) => readdirSync(join(packages, adapter, 'src', group), { withFileTypes: true }).filter((item) => item.isDirectory()).map(({ name }) => ({ id: name, path: join(packages, adapter, 'src', group, name) })))
const sources = (path) => readdirSync(path).filter((name) => /\.(vue|tsx?|js)$/.test(name) && !/\.(stories|test)\./.test(name)).map((name) => readFileSync(join(path, name), 'utf8'))
const reads = (path) => sources(path).flatMap((text) => [...text.matchAll(/useRecipes\(['"](\w+)['"]/g)].map(([, piece]) => piece))

test('os dois adaptadores têm as mesmas peças', () => {
  const [vue, react] = ADAPTERS.map((adapter) => folders(adapter).map(({ id }) => id).sort())
  assert.deepEqual(vue, react)
})

test('toda peça que lê receitas lê nos dois adaptadores, e a anatomia não tem peça a mais', () => {
  // O botão é montado com as partes dele, que ficam em parts/
  const [vue, react] = ADAPTERS.map((adapter) => [...new Set(['button', ...folders(adapter).flatMap(({ path }) => reads(path))])].sort())
  assert.deepEqual(vue, react)
  assert.deepEqual(vue, Object.keys(ANATOMY).sort())
  // Ler uma receita não prova que cada variante chega a ela: isso se mede desenhando a peça, no teste de cada adaptador
  for (const file of ['vue/test/propagation.test.js', 'react/test/propagation.test.tsx']) assert.match(readFileSync(join(packages, file), 'utf8'), /describe\.each\(PIECES\)[\s\S]*it\.each\(VARIANTS\)/, file)
})
