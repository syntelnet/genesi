// A seleção das versões e o julgamento da volta, sem rede. O ensaio inteiro roda em candidate-check.mjs
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { historyWith, readReleases } from './releases.mjs'
import { json } from '../reference/lib.mjs'
import { checkLocks, checkPlan, judge, plan } from './upgrade.mjs'

const real = readReleases()
// O arquivo cresce a cada publicação; os testes partem das duas trocas que não mudam, e valem também no dia seguinte
const file = json(new URL('./upgrades.json', import.meta.url).pathname)
const history = { note: 'x', published: [{ side: 'react', from: '0.2.1', to: '0.3.0' }, { side: 'vue', from: '0.5.0', to: '0.6.0' }] }
const at = (react, vue) => [{ name: '@syntelnet/ui-react', version: react }, { name: '@syntelnet/ui-vue', version: vue }]
const registry = (react, vue) => { const copy = structuredClone(real); for (const [name, version] of [['ui-react', react], ['ui-vue', vue]]) { copy.packages[`@syntelnet/${name}`].latest = version; copy.packages[`@syntelnet/${name}`].versions[version] ??= { integrity: 'x' } } return copy }

test('a matriz histórica é a mesma antes e depois de publicar o destino', () => {
  const ids = (releases) => plan(history, releases, at('9.0.0', '9.0.0')).filter(({ kind }) => kind === 'published').map(({ id }) => id)
  const wanted = ['react-0.2.1-0.3.0', 'vue-0.5.0-0.6.0']
  assert.deepEqual(ids(registry('0.2.1', '0.5.0')), wanted, 'latest na origem')
  assert.deepEqual(ids(registry('0.3.0', '0.6.0')), wanted, 'latest no destino')
})
test('upgrades.json: as duas históricas continuam lá, e toda versão citada está no registro', () => {
  assert.deepEqual(file.published.slice(0, 2), history.published)
  assert.deepEqual(checkPlan(plan(file, real, at('9.0.0', '9.0.0')), real), [])
})
test('o candidato parte da última do npm; publicado, a troca dele deixa de existir', () => {
  const rows = (releases) => plan(history, releases, at('0.4.0', '0.7.0')).filter(({ kind }) => kind === 'candidate').map(({ id }) => id)
  assert.deepEqual(rows(registry('0.3.0', '0.6.0')), ['react-0.3.0-0.4.0', 'vue-0.6.0-0.7.0'])
  assert.deepEqual(rows(registry('0.4.0', '0.7.0')), [])
})
test('publicado o candidato, a troca dele passa para o histórico, uma vez só', () => {
  const grown = historyWith(history, registry('0.3.0', '0.6.0'), registry('0.4.0', '0.6.0'))
  assert.deepEqual(grown.published, [...history.published, { side: 'react', from: '0.3.0', to: '0.4.0' }])
  assert.deepEqual(historyWith(grown, registry('0.4.0', '0.6.0'), registry('0.4.0', '0.6.0')), grown, 'sem versão nova, nada muda')
  assert.deepEqual(historyWith(grown, registry('0.3.0', '0.6.0'), registry('0.4.0', '0.6.0')), grown, 'rodar de novo não repete')
  assert.deepEqual(historyWith(history, registry('0.4.0', '0.6.0'), registry('0.3.0', '0.6.0')), history, 'latest devolvido à anterior não é atualização')
})
test('versão igual, inexistente ou móvel é recusada', () => {
  const problems = (from, to) => checkPlan([{ id: 'x', side: 'react', from, to, kind: 'published' }], real).join()
  assert.match(problems('0.3.0', '0.3.0'), /mesma versão/)
  assert.match(problems('0.2.1', '0.2.9'), /0\.2\.9 não está/)
  assert.match(problems('latest', '0.3.0'), /não é uma versão exata/)
})
const state = (version, more = {}) => ({ version, tree: version, html: version, assets: version, problems: [], ...more })
const row = { id: 'x', side: 'react', from: '0.2.1', to: '0.3.0', kind: 'published' }
test('a volta tem de ser igual, e a ida tem de mudar', () => {
  assert.deepEqual(judge(row, { before: state('0.2.1'), next: state('0.3.0'), back: state('0.2.1') }), [])
  assert.match(judge(row, { before: state('0.3.0'), next: state('0.3.0'), back: state('0.3.0') }).join(), /a origem instalou a 0\.3\.0.*a versão não mudou/)
  for (const key of ['tree', 'html', 'assets']) assert.equal(judge(row, { before: state('0.2.1'), next: state('0.3.0'), back: state('0.2.1', { [key]: 'outro' }) }).length, 1, key)
  assert.match(judge(row, { before: state('0.2.1'), next: state('0.3.0', { problems: ['destino: o foco caiu'] }), back: state('0.2.1') }).join(), /o foco caiu/)
})
test('trava com outros bytes', () => {
  const good = { version: '0.2.1', integrity: real.packages['@syntelnet/ui-react'].versions['0.2.1'].integrity }
  const next = { version: '0.3.0', integrity: real.packages['@syntelnet/ui-react'].versions['0.3.0'].integrity }
  const locked = (destino) => ({ ...row, origem: { packages: { '@syntelnet/ui-react': good } }, destino: { packages: { '@syntelnet/ui-react': destino } } })
  assert.deepEqual(checkLocks(locked(next), real, []), [])
  assert.match(checkLocks(locked({ ...next, integrity: 'sha512-outro' }), real, [])[0], /destino: @syntelnet\/ui-react@0\.3\.0 não tem o resumo/)
})
