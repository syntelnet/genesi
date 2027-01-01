// A entrega contra um npm, um git e um GitHub de mentira: nada sai desta máquina, e nenhuma credencial é lida
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { gzipSync } from 'node:zlib'
import { integrity, run, sha256 } from '../tools/lib.mjs'
import { contentOf } from './pack.mjs'
import { ORDER, checkFiles, deliver, noteOf, planDelivery } from './publish.mjs'
import { fetchPackage } from './releases.mjs'

const sum = (text) => `sha512-${createHash('sha512').update(text).digest('base64')}`
/** tokens não mudou, e os outros quatro têm versão nova */
const packages = ORDER.map((name) => ({ name, version: name.endsWith('tokens') ? '0.4.0' : '0.9.0', file: `${name.slice(1).replace('/', '-')}.tgz`, integrity: sum(`${name} novo`), content_sha256: `${name} conteúdo` }))
const releases = { packages: Object.fromEntries(ORDER.map((name) => [name, { latest: name.endsWith('tokens') ? '0.4.0' : '0.8.0', versions: { [name.endsWith('tokens') ? '0.4.0' : '0.8.0']: { integrity: sum(`${name} velho`) } } }])) }

function world() {
  const store = Object.fromEntries(ORDER.map((name) => [name, { ...Object.fromEntries(Object.entries(releases.packages[name].versions).map(([version, { integrity }]) => [version, integrity])) }]))
  const [tags, notes, calls] = [new Map([['@genesi/tokens@0.4.0', 'antiga']]), new Set(['@genesi/tokens@0.4.0']), []]
  const down = { read: false, publish: null, bytes: null }
  return {
    store, tags, notes: { all: notes, exists: async (tag) => notes.has(tag), create: async (row, tag) => { calls.push(`nota ${tag}`); notes.add(tag) } }, calls, down,
    registry: {
      content: async (tarball) => `${tarball.match(/@genesi\/\w+/)[0]} conteúdo`,
      read: async (name) => { if (down.read) throw Object.assign(new Error('sem resposta'), { code: 'REGISTRY_UNAVAILABLE' }); return { versions: Object.fromEntries(Object.entries(store[name]).map(([version, integrity]) => [version, { dist: { integrity, tarball: `https://npm/${name}/${version}`, attestations: {} } }])) } },
      publish: async (row) => { if (down.publish === row.name) throw new Error(`o envio de ${row.name} caiu`); calls.push(`envio ${row.name}`); store[row.name][row.version] = down.bytes === row.name ? sum('trocado no caminho') : row.integrity },
    },
    git: { revision: 'revisao-nova', find: async (tag) => tags.get(tag) ?? null, tag: async (tag) => { if (tags.has(tag)) throw new Error('a marca já existe'); calls.push(`marca ${tag}`); tags.set(tag, 'revisao-nova') } },
  }
}
const go = async (at) => deliver({ ...at, rows: await planDelivery({ packages, releases, registry: at.registry }) })

test('caminho feliz: na ordem das dependências, cada um inteiro antes do seguinte, e o que não mudou fica', async () => {
  const at = world()
  const { ok, report } = await go(at)
  assert.equal(ok, true)
  assert.deepEqual(report.map(({ action }) => action), ['keep', 'publish', 'publish', 'publish', 'publish'])
  assert.deepEqual(at.calls.slice(0, 6), ['envio @genesi/recipes', 'marca @genesi/recipes@0.9.0', 'nota @genesi/recipes@0.9.0', 'envio @genesi/core', 'marca @genesi/core@0.9.0', 'nota @genesi/core@0.9.0'])
  assert.ok(report.slice(1).every((row) => row.done && row.provenance && row.tag === 'revisao-nova' && row.tarball))
  assert.equal(at.tags.get('@genesi/tokens@0.4.0'), 'antiga')
})
test('falha no meio, e a retomada: nada sai duas vezes, e ninguém fica sem marca', async () => {
  const at = world()
  at.down.publish = '@genesi/core'
  const first = await go(at)
  assert.equal(first.ok, false)
  assert.match(first.error, /core caiu/)
  assert.deepEqual(first.report.filter(({ done }) => done).map(({ name }) => name), ['@genesi/tokens', '@genesi/recipes'])
  assert.ok(at.tags.has('@genesi/recipes@0.9.0'))
  at.down.publish = null
  at.calls.length = 0
  const second = await go(at)
  assert.equal(second.ok, true)
  assert.deepEqual(second.report.map(({ action }) => action), ['keep', 'resume', 'publish', 'publish', 'publish'])
  assert.deepEqual(at.calls.filter((call) => call.startsWith('envio')), ['envio @genesi/core', 'envio @genesi/vue', 'envio @genesi/react'])
})
test('caiu entre o envio e a marca: a retomada cria só o que falta, e não move a marca que existe', async () => {
  const at = world()
  for (const { name, version, integrity } of packages.slice(1)) at.store[name][version] = integrity
  at.tags.set('@genesi/core@0.9.0', 'outra-revisao')
  at.notes.all.add('@genesi/core@0.9.0')
  const { ok, report } = await go(at)
  assert.equal(ok, true)
  assert.ok(!at.calls.some((call) => call.startsWith('envio') || call.includes('core@')))
  assert.equal(at.calls.length, 6, 'marca e nota dos outros três')
  assert.equal(at.tags.get('@genesi/core@0.9.0'), 'outra-revisao')
  assert.match(report.find(({ name }) => name.endsWith('core')).warning, /ficou onde estava/)
})
test('a versão já existe com outros bytes: para antes de enviar qualquer um', async () => {
  const at = world()
  at.store['@genesi/react']['0.9.0'] = sum('de outra pessoa')
  const { ok, error } = await go(at)
  assert.equal(ok, false)
  assert.match(error, /react@0\.9\.0: o npm já tem esta versão com outros bytes/)
  assert.deepEqual(at.calls, [])
})
test('versão antiga que mudou ou sumiu do npm também para', async () => {
  const at = world()
  at.store['@genesi/tokens']['0.4.0'] = sum('trocado')
  assert.match((await go(at)).error, /outro resumo para uma versão já registrada/)
  delete at.store['@genesi/tokens']['0.4.0']
  assert.match((await go(at)).error, /não está no npm/)
  assert.deepEqual(at.calls, [])
})
test('o npm devolve bytes diferentes dos enviados', async () => {
  const at = world()
  at.down.bytes = '@genesi/recipes'
  const { ok, error } = await go(at)
  assert.equal(ok, false)
  assert.match(error, /recipes@0\.9\.0: o npm devolveu outro resumo/)
  assert.ok(!at.tags.has('@genesi/recipes@0.9.0'))
  assert.deepEqual(at.calls, ['envio @genesi/recipes'])
})
test('o npm não responde: erro próprio, e nunca "não publicado"', async () => {
  const at = world()
  at.down.read = true
  await assert.rejects(planDelivery({ packages, releases, registry: at.registry }), { code: 'REGISTRY_UNAVAILABLE' })
  for (const status of [401, 429, 500, 503]) await assert.rejects(planDelivery({ packages, releases, registry: { read: (name) => fetchPackage(name, { get: async () => ({ ok: false, status }) }) } }), { code: 'REGISTRY_UNAVAILABLE' }, String(status))
})
test('o npm demora a mostrar: espera, e depois confere', async () => {
  const at = world()
  const read = at.registry.read
  let hidden = 0
  at.registry.read = async (name) => { const data = await read(name); if (name === '@genesi/recipes' && data.versions['0.9.0'] && hidden++ < 3) delete data.versions['0.9.0']; return data }
  assert.equal((await go(at)).ok, true)
  assert.equal(hidden, 4)
})
test('mudou sem changeset: o número é o do npm, e o conteúdo não', async () => {
  const at = world()
  at.registry.content = async () => 'outro conteúdo'
  const { ok, error } = await go(at)
  assert.equal(ok, false)
  assert.match(error, /tokens@0\.4\.0: mudou, e o número é o que o npm já tem: falta um changeset/)
  assert.deepEqual(at.calls, [])
})
test('arquivo trocado na pasta dos pacotes, e o mesmo conteúdo comprimido em outro sistema', () => {
  const dir = mkdtempSync(join(tmpdir(), 'genesi-entrega-'))
  try {
    const [a, b] = [gzipSync('x'), gzipSync('x')]
    b[9] = a[9] === 3 ? 19 : 3 // o byte do sistema, no cabeçalho do gzip
    writeFileSync(join(dir, 'a.tgz'), a)
    writeFileSync(join(dir, 'b.tgz'), b)
    const item = { name: 'a', version: '1', file: 'a.tgz', sha256: sha256(join(dir, 'a.tgz')), integrity: integrity(join(dir, 'a.tgz')) }
    assert.deepEqual(checkFiles(dir, [item]), [])
    assert.match(checkFiles(dir, [{ ...item, file: 'b.tgz' }])[0], /não é o arquivo do manifesto/)
    assert.match(checkFiles(dir, [{ ...item, file: 'c.tgz' }])[0], /falta/)
    assert.equal(contentOf(join(dir, 'a.tgz')), contentOf(join(dir, 'b.tgz')))
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
test('a nota sai do CHANGELOG, só a da versão', () => {
  assert.equal(noteOf('# x\n\n## 0.9.0\n\n### Minor\n\n- a\n\n## 0.8.0\n\n- b\n', '0.9.0'), '### Minor\n\n- a')
  assert.equal(noteOf('# x\n', '0.9.0'), '')
})
test('fora do workflow, publicar é recusado', async () => {
  const { code, output } = await run('node', [join(import.meta.dirname, 'publish.mjs'), '--from', '/nada', '--deliver'], { env: { GITHUB_ACTIONS: '' } })
  assert.notEqual(code, 0)
  assert.match(output, /só roda no workflow/)
})
