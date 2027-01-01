// Cada jeito de a comparação passar sem conferir nada, provocado de propósito
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { PNG } from 'pngjs'
import { compareSeries, confirmDifferences, difference, differences, pairStories, regressionErrors } from './compare.mjs'
import { EXCEPTIONS } from './exceptions.mjs'

const photo = (width, height, dots = []) => {
  const png = new PNG({ width, height })
  png.data.fill(255)
  for (const [x, y] of dots) png.data.set([0, 0, 0, 255], (y * width + x) * 4)
  return PNG.sync.write(png)
}
const series = async (files) => {
  const dir = await mkdtemp(join(tmpdir(), 'fotos-'))
  await Promise.all(Object.entries(files).map(([name, data]) => writeFile(join(dir, `${name}.png`), data)))
  return dir
}
const run = (args) => new Promise((done) => execFile(process.execPath, [join(import.meta.dirname, '../visual.mjs'), ...args], { env: { ...process.env, CI: '' } }, (error, stdout) => done({ code: error?.code ?? 0, stdout })))

test('diferença de um pixel e de tamanho', () => {
  assert.equal(difference(photo(9, 9), photo(9, 9)).pixels, 0)
  assert.equal(difference(photo(9, 9), photo(9, 9, [[4, 4]])).pixels, 1)
  assert.equal(difference(photo(9, 9), photo(9, 12)).size, true)
})
test('regressão: mudou, sumiu ou não comparou nada reprova; história nova não', async () => {
  const base = await series({ a: photo(9, 9), b: photo(9, 9) })
  const errors = async (files) => regressionErrors(await compareSeries(base, await series(files)))
  assert.deepEqual(await errors({ a: photo(9, 9), b: photo(9, 9), nova: photo(9, 9) }), [])
  assert.deepEqual(await errors({ a: photo(9, 9), b: photo(9, 9, [[1, 1]]) }), ['1 histórias mudaram'])
  assert.deepEqual(await errors({ a: photo(9, 9) }), ['1 histórias saíram'])
  assert.deepEqual(await errors({}), ['nenhuma história comparada', '2 histórias saíram'])
})
test('o programa sai com erro quando não há o que comparar, com ou sem --fail', async () => {
  const [base, head, out] = await Promise.all([series({}), series({}), series({})])
  assert.equal((await run(['compare', '--base', base, '--head', head, '--out', out])).code, 1)
  const same = await series({ a: photo(9, 9) })
  assert.equal((await run(['compare', '--base', same, '--head', same, '--out', out, '--fail'])).code, 0)
  const other = await series({ a: photo(9, 9, [[2, 2]]) })
  assert.equal((await run(['compare', '--base', same, '--head', other, '--out', out])).code, 0, 'sem --fail, a mudança só é relatada')
  assert.equal((await run(['compare', '--base', same, '--head', other, '--out', out, '--fail'])).code, 1)
})
test('paridade: a diferença que se repete reprova; a que só apareceu na primeira foto é relatada', async () => {
  const [same, dot] = [photo(9, 9), photo(9, 9, [[4, 4]])]
  const found = differences(['igual', 'outra', 'letra', 'sem-foto'], { vue: { igual: same, outra: same, letra: same, 'sem-foto': same }, react: { igual: same, outra: dot, letra: dot } })
  assert.deepEqual(found.map(({ id }) => id), ['outra', 'letra'])
  const names = async (again) => { const { different, unstable } = await confirmDifferences(found, async () => again); return [different, unstable].map((list) => list.map(({ id }) => id)) }
  assert.deepEqual(await names({ vue: { outra: same, letra: same }, react: { outra: dot, letra: same } }), [['outra'], ['letra']])
  assert.deepEqual(await names({ vue: { outra: same }, react: {} }), [['outra', 'letra'], []], 'sem a segunda foto, vale a primeira')
  assert.deepEqual(await confirmDifferences([], () => assert.fail('nada a repetir')), { different: [], unstable: [] })
})
test('paridade: sem par, zero pares e exceção que sobrou', () => {
  const button = { id: 'button', title: 'Componentes/Button' }
  const page = { id: 'pagina', title: 'Interno/Página' }
  const only = { page: 'Interno/Página', only: 'vue', why: 'x', review: 'y' }
  assert.deepEqual(pairStories([button, page], [button], [only]).errors, [])
  assert.deepEqual(pairStories([button, page], [button], []).errors, ['pagina: só existe no Vue, sem explicação'])
  assert.deepEqual(pairStories([button], [button, page], [only]).errors, ['pagina: só existe no React, sem explicação', 'exceção sobrando: Interno/Página já tem par ou não existe'])
  assert.deepEqual(pairStories([button], [], []).errors, ['nenhum par para comparar', 'button: só existe no Vue, sem explicação'])
  assert.deepEqual(pairStories([button], [button], [{ story: 'sumiu', hide: 'i', why: 'x', review: 'y' }]).errors, ['exceção sobrando: sumiu não é um par'])
  assert.deepEqual(pairStories([button], [button], [{ story: 'button', hide: 'i' }]).errors, ['exceção sem motivo ou sem revisão: button'])
})
test('cada exceção diz um caso só', () => {
  for (const { story, page, hide, only, why, review } of EXCEPTIONS) {
    assert.ok(why && review, story ?? page)
    assert.ok(story ? hide : only, 'uma história esconde um trecho; uma página diz de que lado está')
    assert.doesNotMatch(story ?? page, /[*]/, 'exceção não vale para um grupo')
  }
})
