// Publicado, experimental, inédito e testado fora, cada mentira plantada ao lado da verdade. Sem rede: o registro é o do teste
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { checkReadme, checkReleases, collect, compare, entriesOf, fetchPackage, pendingOf, readmeWith, stateOf } from '../../../../distribution/releases.mjs'
import { namesOf } from '../../../../distribution/surface.mjs'
import { catalogOf } from '../catalog.mjs'
import { availabilityOf, checkClaims, checkDelivered, checkIndex, evidenceOf, loadReleases } from './availability.mjs'
import { PACKAGES, ROOT, manifest } from './packages.mjs'
import { indexText, pieceText } from './text.mjs'

const sum = (text) => `sha512-${createHash('sha512').update(text).digest('base64')}`
const releases = { schema: 1, packages: { '@syntelnet/ui-vue': { latest: '0.6.0', versions: { '0.5.0': { integrity: sum('a') }, '0.6.0': { integrity: sum('b') } }, entries: ['.', './button', './experimental'], experimental: { './experimental': ['GenesiScope'] } } } }
const README = '| Pacote | No npm | O que tem |\n|---|---|---|\n| [`@syntelnet/ui-vue`](packages/ui-vue) | 0.6.0 | Peças |\n'

test('versão: a tabela segue o npm, e não a pasta', () => {
  assert.deepEqual(checkReadme(README, releases), [])
  assert.match(checkReadme(README.replace('0.6.0', '0.5'), releases)[0], /está na 0\.6\.0 no npm, e a tabela diz 0\.5/)
  assert.match(checkReadme('', releases)[0], /não está na tabela/)
  assert.equal(readmeWith(README.replace('0.6.0', '0.5'), releases), README)
  // Pacote que ainda não foi ao npm: a tabela diz isso, e a primeira publicação a troca
  const row = (version) => `${README}| [\`@genesi/vue\`](distribution) | ${version} | Sem marca |\n`
  assert.deepEqual(checkReadme(row('não publicado'), releases), [])
  assert.match(checkReadme(row('0.1.0'), releases)[0], /@genesi\/vue não está no npm, e a tabela diz 0\.1\.0/)
  const next = { packages: { ...releases.packages, '@genesi/vue': { latest: '0.1.0' } } }
  assert.equal(readmeWith(row('não publicado'), next), row('0.1.0'))
})
test('a versão seguinte, preparada e depois publicada: nada a corrigir à mão', () => {
  // Preparada: a pasta já diz 0.7.0, e o npm ainda entrega a 0.6.0
  assert.deepEqual([...checkReleases(releases, { 'ui-vue': '0.7.0' }), ...checkReadme(README, releases)], [])
  assert.deepEqual(stateOf(releases, { 'ui-vue': '0.7.0' }), { 'ui-vue': { published: '0.6.0', development: '0.7.0', ahead: true } })
  // Publicada: o arquivo é lido de novo, e a tabela muda com ele
  const next = structuredClone(releases)
  Object.assign(next.packages['@syntelnet/ui-vue'], { latest: '0.7.0', versions: { ...next.packages['@syntelnet/ui-vue'].versions, '0.7.0': { integrity: sum('c') } } })
  assert.match(checkReadme(README, next)[0], /está na 0\.7\.0 no npm, e a tabela diz 0\.6\.0/)
  assert.deepEqual([...checkReleases(next, { 'ui-vue': '0.7.0' }), ...checkReadme(readmeWith(README, next), next)], [])
  assert.match(checkReleases(next, { 'ui-vue': '0.6.0' })[0], /está na 0\.7\.0 no npm, e esta pasta, na 0\.6\.0/)
})
test('arquivo do registro: pacote que falta, resumo estragado, versão sem resumo', () => {
  assert.deepEqual(checkReleases(releases, { core: '0.2.0' }), ['releases.json: falta @syntelnet/core'])
  const broken = structuredClone(releases)
  broken.packages['@syntelnet/ui-vue'].versions = { '0.5.0': { integrity: 'sha512-x' } }
  assert.deepEqual(checkReleases(broken, { 'ui-vue': '0.6.0' }).map((line) => line.split(': ')[1]), ['@syntelnet/ui-vue diz 0.6.0, e não tem o resumo dela', '@syntelnet/ui-vue@0.5.0 sem resumo válido'])
})
test('mudança pendente põe a pasta à frente, mesmo com o mesmo número', () => {
  assert.deepEqual(pendingOf(["---\n'@syntelnet/ui-vue': minor\n\"@syntelnet/core\": patch\n---\n\nTexto com '@syntelnet/tokens': minor", 'sem cabeçalho']), ['@syntelnet/core', '@syntelnet/ui-vue'])
  assert.equal(stateOf(releases, { 'ui-vue': '0.6.0' }, ['@syntelnet/ui-vue'])['ui-vue'].ahead, true)
  assert.equal(stateOf(releases, { 'ui-vue': '0.6.0' })['ui-vue'].ahead, false)
})
test('entrada: publicada, ausente e com nome que o npm ainda não tem', () => {
  assert.deepEqual(availabilityOf('@syntelnet/ui-vue/experimental', ['GenesiScope'], releases), { published: true, version: '0.6.0', environment: 'empacotador que compile .vue, como o Vite' })
  assert.deepEqual(availabilityOf('@syntelnet/ui-vue/experimental', ['GenesiScope', 'Novo'], releases).unpublished, ['Novo'])
  assert.equal(availabilityOf('@syntelnet/ui-vue/novo', ['Novo'], releases).published, false)
  assert.equal(availabilityOf('@syntelnet/ui-svelte/button', [], releases).published, false)
})
test('índice: experimental publicado dado por inédito, e inédito dado por publicado', () => {
  const index = (spec, more) => ({ pieces: [], experimental: [{ import: spec, ...more }] })
  assert.deepEqual(checkIndex(index('@syntelnet/ui-vue/experimental', { published: true, version: '0.6.0' }), releases, null, {}), [])
  assert.match(checkIndex(index('@syntelnet/ui-vue/experimental', { published: false }), releases, null, {})[0], /está no npm desde a 0\.6\.0, e o índice diz não publicada/)
  assert.match(checkIndex(index('@syntelnet/ui-vue/novo', { published: true, version: '0.6.0' }), releases, null, {})[0], /está fora do npm/)
})
test('frase que nega o que está no npm', () => {
  const live = [{ published: true }]
  for (const text of ['**Experimental:** ainda não está no npm', 'recursos experimentais, que ainda não estão no npm', '| x | **Experimental**, neste repositório |', 'um recurso <strong>experimental</strong> que ainda não está no npm']) assert.equal(checkClaims(text, live, 'a').length, 1, text)
  for (const text of ['**Experimental:** está no npm, e pode mudar', 'Pacotes sem marca: não estão no npm', '| Receitas | experimental | o candidato não está no npm |']) assert.deepEqual(checkClaims(text, live, 'a'), [], text)
  assert.deepEqual(checkClaims('**Experimental:** ainda não está no npm', [{ published: false }], 'a'), [])
})

const sources = { vue: '<Button />', react: '<Button>x</Button>' }
const hash = (text) => createHash('sha256').update(text).digest('hex')
const proof = (more = {}) => ({ revision: 'abc1234', date: '2026-01-02T00:00:00Z', changes: false, origin: 'checkout', packages: { '@syntelnet/ui-vue': { version: '0.6.0' }, '@syntelnet/ui-react': { version: '0.3.0' } }, examples: { Button: { vue: { source: hash(sources.vue), checks: 3, passed: true }, react: { source: hash(sources.react), checks: 3, passed: true } } }, ...more })
test('exemplo não é prova: pede revisão, execução e o mesmo código', () => {
  assert.equal(evidenceOf('Button', sources, proof()).versions.react, '0.3.0')
  assert.equal(evidenceOf('Button', sources, null), null, 'sem execução')
  assert.equal(evidenceOf('Button', sources, proof({ revision: '' })), null, 'sem revisão')
  assert.equal(evidenceOf('Button', { ...sources, vue: 'outro' }, proof()), null, 'o código mudou depois')
  const failed = proof(); failed.examples.Button.react.passed = false
  assert.equal(evidenceOf('Button', sources, failed), null, 'um dos lados falhou')
  const none = proof(); none.examples.Button.vue.checks = 0
  assert.equal(evidenceOf('Button', sources, none), null, 'nada foi conferido')
  assert.match(checkIndex({ experimental: [], pieces: [{ name: 'Button', testedOutside: true }] }, releases, null, { Button: sources })[0], /"testado fora" sem execução registrada/)
})
test('a ficha e o índice dizem a mesma coisa que os dados', () => {
  const one = (more = {}) => ({ name: 'Button', id: 'componentes-button', section: 'Componentes', group: 'Ações', slug: 'button', path: 'button', status: 'stable', summary: 'Ação.', stories: [], recipes: true, docs: { guide: {} }, vue: { exports: ['Button'], needs: [], components: { Button: { props: [] } } }, react: { exports: ['Button'], needs: [], components: { Button: { props: [] } } }, ...more })
  const experimental = [{ import: '@syntelnet/ui-vue/experimental', exports: [], published: true, version: '0.6.0' }, { import: '@syntelnet/ui-vue/novo', exports: [], published: false }]
  const index = catalogOf({ pieces: [one()], anatomy: {}, versions: {}, examples: { Button: sources }, experimental })
  assert.equal(index.pieces[0].testedOutside, false)
  assert.ok(index.pieces[0].example)
  const versions = { 'ui-vue': '0.7.0', 'ui-react': '0.3.0' }
  const text = pieceText(one(), versions, sources, {}, { 'ui-vue': { published: '0.6.0', development: '0.7.0', ahead: true } })
  assert.match(text, /No npm: a 0\.6\.0\. Esta ficha descreve o que virá depois dela, na 0\.7\.0/)
  assert.match(text, /Ainda sem execução registrada/)
  assert.match(pieceText(one({ evidence: evidenceOf('Button', sources, proof()) }), versions, sources, {}), /num projeto de fora com a versão 0\.6\.0 \(revisão `abc1234`, 2026-01-02\)/)
  const list = indexText({ pieces: [one()], versions, pages: [], experimental })
  assert.match(list, /Experimental, publicado no npm:\*\* `@syntelnet\/ui-vue\/experimental` \(desde a 0\.6\.0\)/)
  assert.match(list, /Experimental, ainda não publicado:\*\* `@syntelnet\/ui-vue\/novo`/)
})

test('pacote aberto: curinga só com o que foi, nomes, e arquivo que ficou de fora', () => {
  const dir = mkdtempSync(join(tmpdir(), 'genesi-entradas-'))
  try {
    mkdirSync(join(dir, 'src/a'), { recursive: true })
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ exports: { '.': './src/index.js', './falta': './src/falta.js', './*': './src/*/index.js' } }))
    writeFileSync(join(dir, 'src/index.js'), "export * from './a/index.js'\nexport { b as c } from './b.js'\nexport const d = 1\n// export { nada }\n")
    writeFileSync(join(dir, 'src/a/index.js'), 'export default 1\nexport function a() {}\n')
    assert.deepEqual(entriesOf(dir), ['.', './a'])
    assert.deepEqual(namesOf(dir, '.'), ['a', 'c', 'd'])
    const packed = (files) => ({ '@syntelnet/x': { dir, files: new Set(files) } })
    assert.deepEqual(checkDelivered(['@syntelnet/x/a'], packed(['src/a/index.js'])), [])
    assert.deepEqual(checkDelivered(['@syntelnet/x/a'], packed([])), ['@syntelnet/x/a: aponta para src/a/index.js, que não vai no pacote'])
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
test('registro: 404 é resposta, o resto é falha, e diferença de resumo aparece', async () => {
  const answer = (status, body = {}) => async () => ({ ok: status < 300, status, json: async () => body })
  assert.equal(await fetchPackage('@syntelnet/x', { get: answer(404) }), null)
  await assert.rejects(fetchPackage('@syntelnet/x', { get: answer(503) }), { code: 'REGISTRY_UNAVAILABLE' })
  await assert.rejects(fetchPackage('@syntelnet/x', { get: async () => { throw new Error('sem rede') } }), { code: 'REGISTRY_UNAVAILABLE' })
  const dist = (version, text) => ({ dist: { integrity: sum(text), tarball: `https://x/${version}` } })
  const data = { 'dist-tags': { latest: '0.6.0' }, time: {}, versions: { '0.0.0-stage': dist('s', 's'), '0.5.0': dist('a', 'a'), '0.6.0': dist('b', 'b') } }
  const found = await collect({ names: ['@syntelnet/ui-vue'], known: releases, get: answer(200, data) })
  assert.deepEqual(Object.keys(found.packages['@syntelnet/ui-vue'].versions), ['0.5.0', '0.6.0'], 'a prévia de ensaio não entra')
  assert.deepEqual(compare(releases, found), [])
  data.versions['0.5.0'] = dist('a', 'outro')
  assert.deepEqual(compare(releases, await collect({ names: ['@syntelnet/ui-vue'], known: releases, get: answer(200, data) })), ['@syntelnet/ui-vue@0.5.0: o resumo do arquivo não é o do npm'])
})
test('o arquivo que está aqui serve aos pacotes e ao README daqui', () => {
  const real = loadReleases()
  assert.deepEqual(checkReleases(real, Object.fromEntries(PACKAGES.map((name) => [name, manifest(name).version]))), [])
  assert.deepEqual(checkReadme(readFileSync(join(ROOT, 'README.md'), 'utf8'), real), [])
})
