// O catálogo (inventory/catalog.csv) confere com o código: toda peça tem uma linha e um destino, a ordem dos lotes respeita a
// dependência, e "concluída" quer dizer que a peça lê receitas nos dois adaptadores
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { imports } from '../../../distribution/graph.mjs'
import { ANATOMY } from '../src/experimental-check.js'

const root = join(import.meta.dirname, '../../..')
const [head, ...lines] = readFileSync(join(root, 'inventory/catalog.csv'), 'utf8').trim().split('\n').map((line) => [...line.matchAll(/(?:^|,)(?:"([^"]*)"|([^,]*))/g)].map(([, quoted, plain]) => quoted ?? plain))
const rows = lines.map((line) => Object.fromEntries(head.map((name, at) => [name, line[at]])))
const byId = Object.fromEntries(rows.map((row) => [row.id, row]))

const ADAPTERS = ['ui-vue', 'ui-react']
const folders = (adapter) => ['components', 'blocks'].flatMap((group) => readdirSync(join(root, 'packages', adapter, 'src', group), { withFileTypes: true }).filter((item) => item.isDirectory()).map(({ name }) => ({ id: name, path: join(root, 'packages', adapter, 'src', group, name) })))
const sources = (path) => readdirSync(path).filter((name) => /\.(vue|tsx?|js)$/.test(name) && !/\.(stories|test)\./.test(name)).map((name) => ({ name, text: readFileSync(join(path, name), 'utf8') }))
const reads = (path) => sources(path).flatMap(({ text }) => [...text.matchAll(/useRecipes\(['"](\w+)['"]/g)].map(([, piece]) => piece))

test('toda peça dos dois adaptadores tem uma linha, e toda linha tem destino', () => {
  assert.equal(new Set(rows.map(({ id }) => id)).size, rows.length)
  const pieces = rows.filter(({ tipo }) => tipo !== 'conjunto').map(({ id }) => id).sort()
  for (const adapter of ADAPTERS) assert.deepEqual(folders(adapter).map(({ id }) => id).sort(), pieces, adapter)
  for (const { id, situacao, destino, lote } of rows) {
    assert.ok(['concluída', 'pendente', 'incompatível', 'fora'].includes(situacao), `${id}: ${situacao}`)
    assert.ok(destino, `${id}: falta o destino`)
    assert.equal(Boolean(lote), situacao !== 'fora', `${id}: o lote`)
  }
})

test('um lote tem no máximo cinco peças, e nenhuma peça vem antes das que ela usa', () => {
  const lots = Object.groupBy(rows.filter(({ lote }) => lote), ({ lote }) => lote)
  for (const [lot, list] of Object.entries(lots)) assert.ok(list.length <= 5, `lote ${lot}`)
  for (const adapter of ADAPTERS) for (const { id, path } of folders(adapter)) for (const { name, text } of sources(path)) for (const wanted of imports(name, text)) {
    const other = wanted.match(/^(?:\.\.\/)+(?:(?:components|blocks)\/)?([\w-]+)/)?.[1]
    if (!byId[other]?.lote || !byId[id].lote) continue
    assert.ok(Number(byId[other].lote) <= Number(byId[id].lote), `${adapter}: ${id} (lote ${byId[id].lote}) usa ${other} (lote ${byId[other].lote})`)
  }
})

test('concluída é a que lê receitas em Vue e React, e o contrato não tem peça a mais', () => {
  const inUse = ADAPTERS.map((adapter) => {
    const found = folders(adapter).map(({ id, path }) => ({ id, pieces: reads(path) })).filter(({ pieces }) => pieces.length)
    // O botão é montado com as partes dele, que ficam em experimental/
    return { ids: [...new Set(['button', ...found.map(({ id }) => id)])].sort(), pieces: [...new Set(['button', ...found.flatMap(({ pieces }) => pieces)])].sort() }
  })
  assert.deepEqual(inUse[0], inUse[1])
  assert.deepEqual(inUse[0].ids, rows.filter(({ situacao }) => situacao === 'concluída').map(({ id }) => id).sort())
  assert.deepEqual(inUse[0].pieces, Object.keys(ANATOMY).sort())
  // Ler uma receita não prova que cada variante chega a ela: isso se mede desenhando a peça, no teste de cada adaptador
  for (const file of ['ui-vue/test/propagation.test.js', 'ui-react/test/propagation.test.tsx']) assert.match(readFileSync(join(root, 'packages', file), 'utf8'), /describe\.each\(PIECES\)[\s\S]*it\.each\(VARIANTS\)/, file)
})

test('os números do CATALOG.md são os da tabela', () => {
  const text = readFileSync(join(root, 'inventory/CATALOG.md'), 'utf8')
  const count = (test) => rows.filter(test).length
  const told = (label) => Number(text.match(new RegExp(`^\\| ${label} \\| (\\d+) \\|`, 'm'))?.[1])
  const numbers = {
    'Linhas da tabela': rows.length,
    'Fora do framework': count(({ situacao }) => situacao === 'fora'),
    'Kits opcionais, pendentes': count(({ situacao, destino }) => situacao === 'pendente' && destino === 'Kit opcional'),
    'Framework, pendentes': count(({ situacao, destino }) => situacao === 'pendente' && destino === 'Framework'),
    'Framework, concluídas': count(({ situacao }) => situacao === 'concluída'),
  }
  for (const [label, total] of Object.entries(numbers)) assert.equal(told(label), total, label)
  assert.equal(Object.values(numbers).slice(1).reduce((sum, value) => sum + value), rows.length)
})
