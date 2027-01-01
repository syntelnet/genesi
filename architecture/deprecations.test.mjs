// O registro das depreciações contra o código: nome antigo que ninguém registrou, registro de nome que já não existe, e saída
// anunciada antes da hora. `removal` é a versão em que o nome sai; enquanto for null, ele precisa continuar funcionando.
//   node --test architecture/*.test.mjs
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import * as brainRed from '../packages/brand/brain-red/index.js'
import { normalizeHours, toLegacyHours } from '../packages/core/src/businessHours.js'
import { avatarVariant } from '../packages/recipes/src/avatar.js'
import { buttonVariants } from '../packages/recipes/src/button.js'
import { fieldVariants } from '../packages/recipes/src/field.js'

const root = join(import.meta.dirname, '..')
const read = (path) => readFileSync(join(root, path), 'utf8')
const { criteria, items } = JSON.parse(read('architecture/deprecations.json'))
const item = (id) => items.find((entry) => entry.id === id)
const manifest = (name) => JSON.parse(read(`packages/${name}/package.json`))
const newer = (a, b) => { const [x, y] = [a, b].map((text) => text.split('.').map(Number)); const at = x.findIndex((n, i) => n !== y[i]); return at >= 0 && x[at] > y[at] }

/** O que impede uma saída anunciada. Vazio quando pode */
export function blockers({ removal, notice, names, package: owner }, met = criteria, current = (name) => manifest(name).version) {
  if (!removal) return []
  return [
    ...Object.entries(met).filter(([, { met: done }]) => !done).map(([number]) => `critério ${number} em aberto`),
    ...(notice === 'none' ? ['sai sem aviso'] : []),
    ...(Object.values(names).some((to) => to === null) ? ['sem substituto'] : []),
    ...owner.split(', ').filter((name) => !newer(removal, current(name))).map((name) => `${name} já está na ${current(name)}`),
  ]
}

test('cada registro está completo', () => {
  for (const entry of items) {
    for (const key of ['id', 'contracts', 'package', 'since', 'state', 'notice', 'removal', 'names', 'test', 'condition', 'owner', 'coexistence', 'revert']) assert.ok(key in entry, `${entry.id}: falta ${key}`)
    assert.ok(['deprecated', 'candidate'].includes(entry.state), entry.id)
    assert.ok(['console', 'types', 'none'].includes(entry.notice), entry.id)
    assert.ok(existsSync(join(root, entry.test)), `${entry.id}: ${entry.test} não existe`)
    if (entry.notice === 'none' && entry.state === 'deprecated') assert.ok(entry.missing, `${entry.id}: sem aviso, e não diz o que falta`)
    const contracts = read('inventory/contracts.csv')
    for (const id of entry.contracts) assert.match(contracts, new RegExp(`^\\d+,${id},`, 'm'), `${entry.id}: ${id} não está no inventário`)
    if (entry.since) { const [name, version] = entry.since.split('@'); assert.match(read(`packages/${name}/CHANGELOG.md`), new RegExp(`^## ${version.replaceAll('.', '\\.')}$`, 'm'), `${entry.id}: ${entry.since} não foi publicada`) }
  }
})

test('critério dado por cumprido tem prova, e o que falta nos outros está escrito', () => {
  for (const [number, { met, evidence, missing }] of Object.entries(criteria)) {
    assert.ok(evidence?.length > 10, `critério ${number}: sem prova`)
    assert.equal(Boolean(missing), !met, `critério ${number}: ${met ? 'cumprido, e diz que falta algo' : 'em aberto, e não diz o que falta'}`)
  }
})

test('a caixa parcial do Vue: a publicada mantém a regra antiga e avisa; a neutra já tem a nova', () => {
  assert.match(read('packages/ui-vue/src/legacy/Checkbox.vue'), /:submit-partial="submitPartial \?\? true"/)
  assert.match(read('packages/ui-vue/src/legacy/Checkbox.vue'), /warnOnce\('Checkbox\.submitPartial'/)
  assert.match(read('packages/ui-vue/src/neutral/checkbox.js'), /components\/checkbox\/Checkbox\.vue/)
})

test('nenhuma saída é anunciada antes dos critérios, e a conferência enxerga cada falta', () => {
  for (const entry of items) assert.deepEqual(blockers(entry), [], entry.id)
  const ready = Object.fromEntries(Object.keys(criteria).map((key) => [key, { met: true }]))
  const leaving = { removal: '9.0.0', notice: 'console', names: { antigo: 'novo' }, package: 'core' }
  assert.deepEqual(blockers(leaving, ready), [])
  assert.deepEqual(blockers(leaving, { ...ready, 4: { met: false } }), ['critério 4 em aberto'])
  assert.deepEqual(blockers({ ...leaving, notice: 'none' }, ready), ['sai sem aviso'])
  assert.deepEqual(blockers({ ...leaving, names: { antigo: null } }, ready), ['sem substituto'])
  assert.deepEqual(blockers({ ...leaving, removal: '0.1.0' }, ready, () => '0.1.0'), ['core já está na 0.1.0'])
})

test('propriedades do Vue: o que o código aceita é o que está registrado', () => {
  const src = join(root, 'packages/ui-vue/src')
  const code = readdirSync(src, { recursive: true }).filter((name) => name.endsWith('.vue')).map((name) => readFileSync(join(src, name), 'utf8')).join('\n')
  const accepted = [
    ...[...code.matchAll(/renamed\(props, '(\w+)', '(\w+)', '(\w+)'/g)].map(([, old, to, component]) => [`${component} ${old}`, to]),
    ...[...code.matchAll(/warnDeprecated\(['"](\w+)['"], '([^']+)', ['"]([^)]+)['"]\)/g)].map(([, component, old, to]) => [`${component} ${old}`, to === 'icon-only' ? 'iconOnly' : to]),
  ]
  assert.deepEqual(Object.fromEntries(accepted.sort()), Object.fromEntries(Object.entries(item('propriedades-vue').names).sort()))
  assert.match(read('packages/ui-vue/src/blocks/pagination/Pagination.vue'), /emit\('go', page\)/)
})

// A marca fica de fora: o texto dela já está publicado na 0.4.0, e só muda com versão nova
test('nada do que vai no pacote promete uma saída que não foi marcada', () => {
  for (const folder of ['tokens/experimental', 'recipes/src', 'core/src', 'ui-vue/src', 'ui-react/src']) {
    const files = readdirSync(join(root, 'packages', folder), { recursive: true }).filter((file) => /\.(js|ts|tsx|vue|css)$/.test(file) && !/\.(test|stories)\./.test(file))
    assert.ok(files.length > 3, folder)
    const text = (file) => read(join('packages', folder, file)).replace(/\s*\n\s*(\*|\/\/)?\s*/g, ' ')
    assert.deepEqual(files.filter((file) => /(até a|sai na|saem na) próxima versão/.test(text(file))), [], folder)
  }
})

test('receitas, marca e horário: o nome antigo dá o mesmo que o novo', () => {
  const recipes = { buttonVariants, fieldVariants, avatarVariant }
  for (const [name, size] of Object.entries(item('tamanhos-das-receitas').names)) {
    const [recipe, old] = name.split(' ')
    const [before, after] = [recipes[recipe]({ size: old }), recipes[recipe]({ size, iconOnly: old === 'icon' })]
    // `icon` escreve só a medida; `md` com iconOnly chega à mesma, tirando o espaço interno depois
    if (old === 'icon') for (const measure of ['h-10', 'w-10']) assert.ok(before.split(' ').includes(measure) && after.split(' ').includes(measure), `${name}: ${measure}`)
    else assert.equal(before, after, name)
  }
  for (const [old, name] of Object.entries(item('brain-red-em-portugues').names)) assert.ok(old in brainRed && name in brainRed, `${old} → ${name}`)
  const legacy = readdirSync(join(root, 'packages/brand/brain-red')).filter((file) => /^(desenho|animacao|cores)\.js$/.test(file)).flatMap((file) => [...read(`packages/brand/brain-red/${file}`).matchAll(/^export (?:const|function) (\w+)/gm)].map(([, name]) => name))
  assert.deepEqual(legacy.sort(), Object.keys(item('brain-red-em-portugues').names).sort())
  const old = [{ dia: 'segunda', aberto: true, abertura: '08:00', fechamento: '18:00' }]
  assert.deepEqual(toLegacyHours(normalizeHours(old)), old)
})

test('caminhos antigos do Vue: cada um existe, e o novo entrega a mesma peça', () => {
  const { exports } = manifest('ui-vue')
  const paths = item('caminhos-blocks').names
  assert.deepEqual(Object.keys(paths).sort(), Object.keys(exports).filter((key) => key.startsWith('./blocks/')).sort())
  for (const [old, to] of Object.entries(paths)) {
    const file = exports[old]
    assert.ok(existsSync(join(root, 'packages/ui-vue', file)), old)
    assert.match(read(join('packages/ui-vue', exports[to])), new RegExp(`export \\{ default as ${file.match(/(\w+)\.vue$/)[1]} \\} from ['"]\\./${file.match(/(\w+\.vue)$/)[1]}['"]`), `${old} → ${to}`)
  }
  for (const [old, to] of Object.entries(item('core-pelo-vue').names)) assert.match(read(`packages/ui-vue/src${old.slice(1)}.js`), new RegExp(`from '${to}'`), old)
})

test('entradas abertas e marca continuam nos pacotes publicados', () => {
  for (const [name, keys] of Object.entries({ 'ui-vue': ['./lib/*', './composables/*', './explainer/*'], 'ui-react': ['./lib/*', './hooks/*'], core: ['./*'], recipes: ['./*'] })) for (const key of keys) assert.ok(key in manifest(name).exports, `${name} ${key}`)
  for (const name of ['ui-vue', 'ui-react']) {
    assert.ok(manifest(name).dependencies['@syntelnet/brand'], name)
    // published-surface.json é o que o published-contract.test de cada adaptador confere contra a raiz
    const { root: published } = JSON.parse(read(`packages/${name}/test/published-surface.json`))
    for (const piece of Object.keys(item('marca-nos-adaptadores').names)) assert.ok(published.includes(piece), `${name} ${piece}`)
  }
})
