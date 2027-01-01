// Publicado, inédito e testado fora, cada mentira plantada ao lado da verdade. Sem rede: o registro é o do teste
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { checkReadme, checkReleases, collect, compare, entriesOf, fetchPackage, pendingOf, readmeWith, stateOf } from '../../../../distribution/releases.mjs'
import { catalogOf } from '../catalog.mjs'
import { availabilityOf, checkDelivered, checkIndex, evidenceOf, loadReleases } from './availability.mjs'
import { checkCounts, checkExamples } from './check.mjs'
import { PACKAGES, ROOT, manifest } from './packages.mjs'
import { indexText, pieceText } from './text.mjs'

const sum = (text) => `sha512-${createHash('sha512').update(text).digest('base64')}`
const releases = { schema: 1, packages: { '@genesi/vue': { latest: '0.6.0', versions: { '0.5.0': { integrity: sum('a') }, '0.6.0': { integrity: sum('b') } }, entries: ['.', './button'] } } }
const README = '| Pacote | No npm | O que tem |\n|---|---|---|\n| [`@genesi/vue`](packages/vue) | 0.6.0 | Peças |\n'

test('versão: a tabela segue o npm, e não a pasta', () => {
  assert.deepEqual(checkReadme(README, releases), [])
  assert.match(checkReadme(README.replace('0.6.0', '0.5'), releases)[0], /está na 0\.6\.0 no npm, e a tabela diz 0\.5/)
  assert.match(checkReadme('', releases)[0], /não está na tabela/)
  assert.equal(readmeWith(README.replace('0.6.0', '0.5'), releases), README)
})
test('a versão seguinte, preparada e depois publicada: nada a corrigir à mão', () => {
  // Preparada: a pasta já diz 0.7.0, e o npm ainda entrega a 0.6.0
  assert.deepEqual([...checkReleases(releases, { 'vue': '0.7.0' }), ...checkReadme(README, releases)], [])
  assert.deepEqual(stateOf(releases, { 'vue': '0.7.0' }), { 'vue': { published: '0.6.0', development: '0.7.0', ahead: true } })
  // Publicada: o arquivo é lido de novo, e a tabela muda com ele
  const next = structuredClone(releases)
  Object.assign(next.packages['@genesi/vue'], { latest: '0.7.0', versions: { ...next.packages['@genesi/vue'].versions, '0.7.0': { integrity: sum('c') } } })
  assert.match(checkReadme(README, next)[0], /está na 0\.7\.0 no npm, e a tabela diz 0\.6\.0/)
  assert.deepEqual([...checkReleases(next, { 'vue': '0.7.0' }), ...checkReadme(readmeWith(README, next), next)], [])
  assert.match(checkReleases(next, { 'vue': '0.6.0' })[0], /está na 0\.7\.0 no npm, e esta pasta, na 0\.6\.0/)
})
test('arquivo do registro: pacote inédito, resumo estragado, versão sem resumo', () => {
  assert.deepEqual(checkReleases(releases, { core: '0.2.0' }), [], 'pacote que ainda não saiu não é erro')
  const broken = structuredClone(releases)
  broken.packages['@genesi/vue'].versions = { '0.5.0': { integrity: 'sha512-x' } }
  assert.deepEqual(checkReleases(broken, { 'vue': '0.6.0' }).map((line) => line.split(': ')[1]), ['@genesi/vue diz 0.6.0, e não tem o resumo dela', '@genesi/vue@0.5.0 sem resumo válido'])
})
test('mudança pendente põe a pasta à frente, mesmo com o mesmo número', () => {
  assert.deepEqual(pendingOf(["---\n'@genesi/vue': minor\n\"@genesi/core\": patch\n---\n\nTexto com '@genesi/tokens': minor", 'sem cabeçalho']), ['@genesi/core', '@genesi/vue'])
  assert.equal(stateOf(releases, { 'vue': '0.6.0' }, ['@genesi/vue'])['vue'].ahead, true)
  assert.equal(stateOf(releases, { 'vue': '0.6.0' })['vue'].ahead, false)
})
test('entrada: publicada, ausente, e pacote que o npm não tem', () => {
  assert.deepEqual(availabilityOf('@genesi/vue/button', releases), { published: true, version: '0.6.0', environment: 'empacotador que compile .vue, como o Vite' })
  assert.deepEqual(availabilityOf('@genesi/vue/novo', releases).published, false)
  assert.deepEqual(availabilityOf('@genesi/react/button', releases), { published: false, version: null, environment: 'Node 22.13 ou mais novo, ou qualquer empacotador' })
})

const sources = { vue: '<Button />', react: '<Button>x</Button>' }
const hash = (text) => createHash('sha256').update(text).digest('hex')
const proof = (more = {}) => ({ revision: 'abc1234', date: '2026-01-02T00:00:00Z', changes: false, origin: 'checkout', packages: { '@genesi/vue': { version: '0.6.0' }, '@genesi/react': { version: '0.3.0' } }, examples: { Button: { vue: { source: hash(sources.vue), checks: 3, passed: true }, react: { source: hash(sources.react), checks: 3, passed: true } } }, ...more })
test('exemplo não é prova: pede revisão, execução e o mesmo código', () => {
  assert.equal(evidenceOf('Button', sources, proof()).versions.react, '0.3.0')
  assert.equal(evidenceOf('Button', sources, null), null, 'sem execução')
  assert.equal(evidenceOf('Button', sources, proof({ revision: '' })), null, 'sem revisão')
  assert.equal(evidenceOf('Button', { ...sources, vue: 'outro' }, proof()), null, 'o código mudou depois')
  const failed = proof(); failed.examples.Button.react.passed = false
  assert.equal(evidenceOf('Button', sources, failed), null, 'um dos lados falhou')
  const none = proof(); none.examples.Button.vue.checks = 0
  assert.equal(evidenceOf('Button', sources, none), null, 'nada foi conferido')
  assert.match(checkIndex({ pieces: [{ name: 'Button', testedOutside: true }] }, null, { Button: sources })[0], /"testado fora" sem execução registrada/)
})
test('a ficha e o índice dizem a mesma coisa que os dados', () => {
  const one = (more = {}) => ({ name: 'Button', id: 'componentes-button', section: 'Componentes', group: 'Ações', slug: 'button', path: 'button', status: 'stable', summary: 'Ação.', stories: [], recipes: true, docs: { guide: {} }, vue: { exports: ['Button'], needs: [], components: { Button: { props: [] } } }, react: { exports: ['Button'], needs: [], components: { Button: { props: [] } } }, ...more })
  const index = catalogOf({ pieces: [one()], anatomy: {}, versions: {}, examples: { Button: sources } })
  assert.equal(index.pieces[0].testedOutside, false)
  assert.ok(index.pieces[0].example)
  const versions = { 'vue': '0.7.0', 'react': '0.3.0' }
  const text = pieceText(one(), versions, sources, {}, { 'vue': { published: '0.6.0', development: '0.7.0', ahead: true } })
  assert.match(text, /No npm: a 0\.6\.0\. Esta ficha descreve o que virá depois dela, na 0\.7\.0/)
  assert.match(text, /Ainda sem execução registrada/)
  assert.match(pieceText(one({ evidence: evidenceOf('Button', sources, proof()) }), versions, sources, {}), /num projeto de fora em 2026-01-02:/)
  assert.match(indexText({ pieces: [one(), one({ name: 'Tag', recipes: false })], versions, pages: [] }), /1 das 2 trocam também a forma, por receita: Button\./)
})

test('pacote aberto: curinga só com o que foi, e arquivo que ficou de fora', () => {
  const dir = mkdtempSync(join(tmpdir(), 'genesi-entradas-'))
  try {
    mkdirSync(join(dir, 'src/a'), { recursive: true })
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ exports: { '.': './src/index.js', './falta': './src/falta.js', './*': './src/*/index.js' } }))
    writeFileSync(join(dir, 'src/index.js'), 'export const d = 1\n')
    writeFileSync(join(dir, 'src/a/index.js'), 'export default 1\nexport function a() {}\n')
    assert.deepEqual(entriesOf(dir), ['.', './a'])
    const packed = (files) => ({ '@genesi/x': { dir, files: new Set(files) } })
    assert.deepEqual(checkDelivered(['@genesi/x/a'], packed(['src/a/index.js'])), [])
    assert.deepEqual(checkDelivered(['@genesi/x/a'], packed([])), ['@genesi/x/a: aponta para src/a/index.js, que não vai no pacote'])
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
test('registro: 404 é resposta, o resto é falha, e diferença de resumo aparece', async () => {
  const answer = (status, body = {}) => async () => ({ ok: status < 300, status, json: async () => body })
  assert.equal(await fetchPackage('@genesi/x', { get: answer(404) }), null)
  await assert.rejects(fetchPackage('@genesi/x', { get: answer(503) }), { code: 'REGISTRY_UNAVAILABLE' })
  await assert.rejects(fetchPackage('@genesi/x', { get: async () => { throw new Error('sem rede') } }), { code: 'REGISTRY_UNAVAILABLE' })
  const dist = (version, text) => ({ dist: { integrity: sum(text), tarball: `https://x/${version}` } })
  const data = { 'dist-tags': { latest: '0.6.0' }, time: {}, versions: { '0.0.0-stage': dist('s', 's'), '0.5.0': dist('a', 'a'), '0.6.0': dist('b', 'b') } }
  const found = await collect({ names: ['@genesi/vue'], known: releases, get: answer(200, data) })
  assert.deepEqual(Object.keys(found.packages['@genesi/vue'].versions), ['0.5.0', '0.6.0'], 'a prévia de ensaio não entra')
  assert.deepEqual(compare(releases, found), [])
  data.versions['0.5.0'] = dist('a', 'outro')
  assert.deepEqual(compare(releases, await collect({ names: ['@genesi/vue'], known: releases, get: answer(200, data) })), ['@genesi/vue@0.5.0: o resumo do arquivo não é o do npm'])
})
test('o arquivo que está aqui serve aos pacotes e ao README daqui', () => {
  const real = loadReleases()
  assert.deepEqual(checkReleases(real, Object.fromEntries(PACKAGES.map((name) => [name, manifest(name).version]))), [])
  assert.deepEqual(checkReadme(readFileSync(join(ROOT, 'README.md'), 'utf8'), real), [])
})

test('número de peças escrito num texto, e receita sem exemplo', () => {
  const pieces = [{ name: 'Button', recipes: true }, { name: 'Tag' }]
  assert.deepEqual(checkCounts('São **2 peças**, e **1 peças**.', pieces, 'a'), [])
  assert.deepEqual(checkCounts('São **3 peças**.', pieces, 'a'), ['a:1: diz 3 peças; são 2 no catálogo e 1 com receita'])
  assert.deepEqual(checkExamples(pieces, { Button: { vue: 'x', react: 'x' } }), [])
  assert.match(checkExamples(pieces, { Button: { vue: 'x' } })[0], /Button: lê receita e não tem exemplo/)
})
