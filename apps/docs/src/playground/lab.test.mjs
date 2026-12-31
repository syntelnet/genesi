// O laboratório sem navegador: o painel cobre o contrato, e cada edição dá uma identidade válida ou uma mensagem
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ROLES } from '@syntelnet/tokens/experimental'
import { SECTIONS, createLab, fromText, primitivesOf, toText, unplaced } from './lab.js'

const example = new URL('../../../../experiments/identity/', import.meta.url)
const files = { neutral: '../../distribution/identity.json' }
const read = (name) => JSON.parse(readFileSync(new URL(files[name] ?? `shared/${name}.json`, example), 'utf8'))
const make = () => createLab({
  slots: { norte: { label: 'Norte', source: read('norte') }, sul: { label: 'Sul', source: read('sul') } },
  forms: { padrao: { recipes: undefined }, norte: { recipes: {} }, sul: { recipes: {} } },
  examples: read('neutral').modes,
})
const field = (lab, id, name) => lab.sections(id).flatMap((section) => section.fields).find((item) => item.name === name)

test('todo papel do contrato tem uma seção, uma vez só', () => {
  assert.deepEqual(unplaced, [], 'papel novo no contrato: escolha a seção dele em SECTIONS')
  const names = SECTIONS.flatMap((section) => section.roles)
  assert.deepEqual([...names].sort(), Object.keys(ROLES).sort())
})

test('todo valor vai para o campo e volta igual', () => {
  for (const id of ['norte', 'sul', 'neutral']) for (const list of [read(id).base ?? {}, ...Object.values(read(id).modes)]) {
    for (const [name, value] of Object.entries(list)) assert.deepEqual(fromText(ROLES[name].type, toText(ROLES[name].type, value)), value, `${id} ${name}`)
  }
})

test('a edição muda só a identidade escolhida, e restaurar volta ao original', () => {
  const lab = make()
  const before = lab.get().slots
  field(lab, 'norte', 'primary').setColor('#123456')
  assert.match(lab.get().slots.norte.css, /--primary: 18 52 86;/)
  assert.equal(lab.get().slots.sul, before.sul)
  assert.equal(field(lab, 'norte', 'primary').changed, true)
  field(lab, 'norte', 'primary').restore()
  assert.equal(lab.get().slots.norte.css, before.norte.css)
  assert.equal(lab.get().slots.norte.changed, false)
})

test('com erro, diz qual é no campo certo e mantém o último CSS bom', () => {
  const lab = make()
  const { css } = lab.get().slots.norte
  field(lab, 'norte', 'primary').setText('{palette.petrole}')
  assert.match(field(lab, 'norte', 'primary').error, /você quis dizer "palette.petroleo"/)
  assert.equal(lab.get().slots.norte.css, css)
})

test('papel opcional entra e sai dos dois modos juntos', () => {
  const lab = make()
  field(lab, 'sul', 'link').setColor('#8a2be2')
  assert.deepEqual(lab.get().slots.sul.errors, [])
  assert.equal(lab.get().slots.sul.source.modes.dark.link, '#ffb078')
  field(lab, 'sul', 'link').setText('')
  assert.equal(lab.get().slots.sul.changed, false)
})

test('a medida vai para a densidade escolhida, e a cor para o modo à vista', () => {
  const lab = make()
  lab.set('norte', { density: 'touch', mode: 'dark' })
  field(lab, 'norte', 'control-height').sliders[0].apply(3)
  field(lab, 'norte', 'control-height').set('3rem')
  field(lab, 'norte', 'layer').setColor('#101010')
  const { source } = lab.get().slots.norte
  assert.deepEqual([source.base['control-height'], source.density.touch['control-height'], source.modes.light.layer, source.modes.dark.layer], ['2rem', '3rem', '#ecf1f4', '#101010'])
})

test('todo controle deslizante, nos dois extremos, dá um valor aceito', () => {
  for (const id of ['norte', 'sul']) for (const name of Object.keys(ROLES)) {
    for (let at = 0; ; at++) {
      const lab = make()
      const item = field(lab, id, name)
      if (!item?.sliders[at]) break
      for (const end of [item.sliders[at].min, item.sliders[at].max]) {
        item.set(item.sliders[at].apply(end))
        assert.deepEqual(lab.get().slots[id].errors, [], `${id} ${name} ${end}`)
      }
    }
    const lab = make()
    for (const preset of field(lab, id, name)?.presets ?? []) { field(lab, id, name).set(JSON.parse(preset.value)); assert.deepEqual(lab.get().slots[id].errors, [], name) }
  }
})

test('grupo não declarado entra inteiro', () => {
  const lab = make()
  const status = lab.sections('sul').find((section) => section.missing?.group === 'status')
  status.missing.declare()
  assert.deepEqual(lab.get().slots.sul.errors, [])
  assert.ok(field(lab, 'sul', 'success'))
})

test('dados colados e DTCG: entram, e o nome é sempre o da coluna', () => {
  const lab = make()
  lab.setSource('sul', { ...read('norte'), name: 'outra' })
  assert.match(lab.get().slots.sul.css, /\[data-genesi-scope='sul'\]/)
  lab.importDtcg('sul', lab.dtcg('norte').text)
  assert.deepEqual(lab.get().slots.sul.errors, [])
  assert.throws(() => lab.importDtcg('sul', '{"light":{"x":{"$value":1}}}'), /sem \$type/)
  lab.setSource('sul', [])
  assert.equal(lab.get().slots.sul.errors.length, 1)
  assert.ok(lab.sections('sul').length && lab.palette('sul'))
})

test('as duas composições usam as mesmas primitivas da janela', () => {
  const [norte, sul] = ['Norte', 'Sul'].map((name) => primitivesOf(readFileSync(new URL(`vue/src/${name}Edit.vue`, example), 'utf8')))
  for (const name of ['Dialog', 'DialogContent', 'DialogTitle', 'Button', 'Input']) assert.ok(norte.includes(name) && sul.includes(name), name)
})
