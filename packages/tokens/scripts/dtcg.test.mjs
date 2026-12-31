// A troca com o formato do Design Tokens Community Group (2025.10): só o subconjunto declarado em experimental/dtcg.js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fromDtcg, identityCss, toDtcg, validateIdentity } from '../experimental/index.js'

const read = (name) => JSON.parse(readFileSync(join(import.meta.dirname, 'fixtures', name), 'utf8'))
const farol = read('farol.json')
const { files, lost } = toDtcg(farol)

test('exporta valores na forma do formato, com apelidos que se resolvem no próprio arquivo', () => {
  assert.deepEqual(files.light.palette.mar, { $value: { colorSpace: 'srgb', components: [0.0431, 0.3333, 0.3882], hex: '#0b5563' } })
  assert.equal(files.light.palette.acao.$value, '{palette.mar}')
  assert.deepEqual(files.light.role.ring, { $type: 'color', $value: '{role.primary}' })
  assert.deepEqual(files.light.role['shadow-float'].$value, {
    color: { colorSpace: 'srgb', components: [0.1686, 0.1137, 0.0706], alpha: 0.25, hex: '#2b1d12' },
    offsetX: { value: 0, unit: 'px' }, offsetY: { value: 4, unit: 'px' }, blur: { value: 12, unit: 'px' }, spread: { value: 0, unit: 'px' },
  })
  assert.deepEqual(files.base.role['corner-control'], { $type: 'dimension', $value: { value: 0.5, unit: 'rem' } })
  assert.deepEqual(files.base.role['duration-fast'], { $type: 'duration', $value: { value: 80, unit: 'ms' } })
  assert.deepEqual(files.base.role['curve-entrance'], { $type: 'cubicBezier', $value: [0, 0.2, 0.2, 1] })
  assert.deepEqual(files.base.role['font-text'], { $type: 'fontFamily', $value: ['Verdana', 'sans-serif'] })
  assert.deepEqual(files.density.compact.role['control-height'].$value, { value: 2, unit: 'rem' })
})

test('segue as regras do formato: todo token tem tipo, nenhum nome proibido e nenhum apelido solto', () => {
  const allowed = new Set(['color', 'dimension', 'number', 'duration', 'cubicBezier', 'fontFamily', 'shadow'])
  for (const file of [files.base, files.light, files.dark, files.density.compact]) {
    const paths = {}
    const walk = (node, path, type) => {
      const own = node.$type ?? type
      if ('$value' in node) return (paths[path.join('.')] = { type: own, value: node.$value })
      for (const [key, child] of Object.entries(node)) if (!key.startsWith('$')) { assert.doesNotMatch(key, /[{}.]/); walk(child, [...path, key], own) }
    }
    walk(file, [], undefined)
    for (const [path, { type, value }] of Object.entries(paths)) {
      assert.ok(allowed.has(type), `${path}: ${type}`)
      for (const [, to] of JSON.stringify(value).matchAll(/"\{([^{}]+)\}"/g)) assert.ok(paths[to], `${path} aponta para ${to}`)
    }
  }
})

test('diz o que não coube', () => {
  assert.deepEqual(lost, [
    'nome da identidade e relação entre os arquivos: quem recebe precisa saber qual é cada modo e cada densidade',
    'base.font-heading-variation: o formato não tem um tipo para isto',
    'base.font-heading-word-spacing: o formato não tem um tipo para isto',
    'modes.light.shadow-float: o apelido da cor da sombra; foi o valor',
  ])
})

test('ida e volta: o CSS é o mesmo, menos o que foi declarado como perdido', () => {
  const back = fromDtcg({ name: 'farol', ...files })
  assert.deepEqual(back.lost, [])
  assert.deepEqual(validateIdentity(back.source).errors, [])
  const expected = structuredClone(farol)
  delete expected.base['font-heading-variation']
  delete expected.base['font-heading-word-spacing']
  assert.equal(identityCss(back.source), identityCss(expected))
})

test('arquivo de outra ferramenta: o mapa diz o papel, o resto vira paleta, e o que se perde aparece', () => {
  const { source, lost: dropped } = fromDtcg({ name: 'de-fora', ...read('de-fora.json') })
  assert.deepEqual(validateIdentity(source).errors, [])
  assert.equal(source.modes.light.foreground, '{palette.cor-neutra-900}')
  assert.equal(source.modes.light.ring, '{primary}')
  assert.equal(source.palette['cor-destaque'], '#0b5563', 'fora de srgb, entra o hex de reserva')
  assert.equal(source.base['corner-control'], '8px', 'apelido para medida sem papel vira valor')
  assert.deepEqual(dropped, [
    'base.medida.canto.$description',
    'base.medida.canto: dimension sem papel; diga em roles qual é, se houver',
    'base.botao.canto: o apelido para medida.canto; entrou o valor',
    'base.texto.titulo: typography sem papel; diga em roles qual é, se houver',
    'light.cor.neutra.$extensions',
    'light.cor.destaque.$deprecated',
    'light.cor.destaque: cor em display-p3; entrou o hex de reserva, que pode ter menos gama',
  ])
})

const token = (value, type = 'color') => ({ $type: type, $value: value })
const red = { colorSpace: 'srgb', components: [1, 0, 0] }
const REFUSED = {
  'JSON Pointer': [{ a: { $type: 'color', $ref: '#/b' } }, 'light.a: $ref não é aceito aqui'],
  '$extends': [{ a: { $extends: '{b}' } }, 'light.a: $extends não é aceito aqui'],
  '$root': [{ a: { $root: token(red) } }, 'light.a: $root não é aceito aqui'],
  'nome com ponto': [{ 'a.b': token(red) }, 'o nome "a.b" tem ponto ou chave'],
  'token sem tipo': [{ a: { $value: red } }, 'light.a: sem $type no token nem no grupo'],
  'cor em texto': [{ a: token('#ff0000') }, 'texto como "#1a2b3c" é de rascunhos antigos'],
  'cor com transparência': [{ a: token({ ...red, alpha: 0.5 }) }, 'light.a: a cor tem alpha 0.5'],
  'espaço de cor sem reserva': [{ a: token({ colorSpace: 'oklch', components: [0.7, 0.1, 200] }) }, 'o espaço de cor oklch não é aceito sem hex'],
  'apelido circular': [{ a: token('{b}'), b: token('{a}') }, 'light.a: o apelido dá a volta: a → b → a'],
  'apelido sem destino': [{ cor: token('{core}') }, 'light.cor: {core} não existe neste arquivo; você quis dizer "cor"?'],
  'nomes que colidem na paleta': [{ 'a-b': token(red), a: { b: token(red) } }, 'vira palette.a-b, o mesmo nome de a-b'],
  'papel com o tipo errado': [{ role: { primary: token({ value: 1, unit: 'px' }, 'dimension') } }, 'o papel primary pede color, e o token é dimension'],
}
for (const [title, [light, message]] of Object.entries(REFUSED)) {
  test(`recusa: ${title}`, () => assert.throws(() => fromDtcg({ name: 'x', light }), (error) => error.message.includes(message) || assert.fail(error.message)))
}
test('recusa: a mesma cor da paleta com valores diferentes em cada modo', () => {
  assert.throws(() => fromDtcg({ name: 'x', light: { a: token(red) }, dark: { a: token({ ...red, components: [0, 0, 0] }) } }), /palette\.a já tem outro valor em outro arquivo/)
})
