// Controles de escolha (caixa, opção e chave): o que não muda sem identidade, e o que a identidade pode mudar
import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createSSRApp, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { recipes } from '@syntelnet/recipes/experimental'
import { MARKS } from '@syntelnet/recipes/experimental-check'
import { Checkbox, FieldGroup, FormField, RadioGroup, RadioGroupItem, Switch } from '../src'
import { GenesiScope } from '../src/experimental'

let mounted
const show = (render) => (mounted = mount({ render }, { attachTo: document.body }))
afterEach(() => mounted?.unmount())
const find = (selector) => document.querySelector(selector)
const sorted = (text) => text.split(/\s+/).filter(Boolean).sort().join(' ')
/** Só os traços: basta para saber qual sinal está na tela */
const glyph = () => find('svg')?.getAttribute('class').match(/lucide-(check|minus)/)?.[1]

const options = (props = {}, item = {}) => h(RadioGroup, { defaultValue: 'a', 'aria-label': 'Envio', ...props }, () => [h(RadioGroupItem, { value: 'a', label: 'Aéreo', description: 'Um dia', ...item }), h(RadioGroupItem, { value: 'b', label: 'Terrestre', disabled: true })])

describe('sem identidade', () => {
  it('as classes são as publicadas, mais a que guarda o estado no papel', () => {
    const ring = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
    show(() => [h(Checkbox, { modelValue: true }), h(Switch), options()])
    expect(sorted(find('[role=checkbox]').className)).toBe(sorted(`print-color-exact peer h-4 w-4 shrink-0 border border-foreground ${ring} aria-[invalid=true]:border-error disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground`))
    expect(sorted(find('[role=switch]').className)).toBe(sorted(`print-color-exact peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors ${ring} disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input`))
    expect(sorted(find('[role=switch] span').className)).toBe(sorted('pointer-events-none block h-5 w-5 rounded-full bg-on-color ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=checked]:bg-primary-foreground'))
    expect(sorted(find('[role=radio]').className)).toBe(sorted(`print-color-exact mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-foreground bg-transparent ${ring} group-aria-[invalid=true]/radio:border-error`))
    expect(sorted(find('[role=radiogroup]').className)).toBe(sorted('group/radio flex flex-col gap-3'))
  })
  it('a classe do uso vence, inclusive nos estados', () => {
    show(() => [h(Checkbox, { class: 'h-6 disabled:opacity-100' }), h(Switch, { class: 'w-14' })])
    expect(find('[role=checkbox]').className).toMatch(/h-6/)
    expect(find('[role=checkbox]').className).not.toMatch(/(^| )h-4|opacity-50/)
    expect(find('[role=switch]').className).not.toMatch(/w-11/)
  })
})

describe('estado parcial da caixa', () => {
  it('tem sinal próprio, diferente do marcado, com ou sem v-model', () => {
    for (const [props, expected] of [[{ modelValue: true }, 'check'], [{ modelValue: 'indeterminate' }, 'minus'], [{ defaultValue: 'indeterminate' }, 'minus'], [{ modelValue: false }, undefined]]) {
      show(() => h(Checkbox, { ...props, 'aria-label': 'Todos' }))
      expect(glyph(), JSON.stringify(props)).toBe(expected)
      mounted.unmount()
    }
  })
  it('um clique marca, e o ícone do uso continua valendo', async () => {
    const value = ref('indeterminate')
    show(() => h(Checkbox, { modelValue: value.value, 'onUpdate:modelValue': (next) => (value.value = next) }, () => h('i')))
    expect(find('[role=checkbox]').getAttribute('aria-checked')).toBe('mixed')
    expect(find('[role=checkbox] i')).not.toBeNull()
    find('[role=checkbox]').click()
    await nextTick()
    expect(value.value).toBe(true)
  })
})

describe('nome e descrição', () => {
  it('a opção tem o rótulo como nome e a descrição só como descrição', () => {
    show(options)
    const radio = find('[role=radio]')
    const read = (name) => radio.getAttribute(name).split(' ').map((id) => document.getElementById(id).textContent.trim())
    expect([read('aria-labelledby'), read('aria-describedby')]).toEqual([['Aéreo'], ['Um dia']])
  })
  it('todo id citado existe', () => {
    show(() => [h(FormField, { label: 'Aceito', error: 'Falta', inline: true }, { default: ({ field }) => h(Checkbox, field) }), h(FieldGroup, { legend: 'Envio' }, { default: ({ field }) => options(field) }), h('label', [h(Switch), 'Aberto'])])
    const cited = [...document.querySelectorAll('[aria-labelledby], [aria-describedby]')].flatMap((node) => ['aria-labelledby', 'aria-describedby'].flatMap((name) => (node.getAttribute(name) ?? '').split(' ').filter(Boolean)))
    expect(cited.length).toBeGreaterThan(2)
    expect(cited.filter((id) => !document.getElementById(id))).toEqual([])
    expect(new Set([...document.querySelectorAll('[id]')].map(({ id }) => id)).size).toBe(document.querySelectorAll('[id]').length)
  })
})

describe('estados por atributo, iguais aos do React', () => {
  const has = (selector, state) => find(selector).matches(MARKS[state])
  it('marcado, desabilitado e com erro, na peça e na opção inteira', async () => {
    const invalid = ref('true')
    const chosen = ref('a')
    show(() => [h(Checkbox, { modelValue: true, disabled: true, 'aria-invalid': invalid.value }), h(Switch, { 'aria-invalid': invalid.value }), options({ modelValue: chosen.value, 'aria-invalid': invalid.value })])
    for (const selector of ['[role=checkbox]', '[role=switch]', '[role=radio]', 'label']) expect(has(selector, 'invalid'), selector).toBe(true)
    expect([has('[role=checkbox]', 'checked'), has('[role=checkbox]', 'disabled'), has('[role=switch]', 'unchecked'), has('label', 'checked'), has('label', 'disabled'), has('label:nth-of-type(2)', 'disabled')]).toEqual([true, true, true, true, false, true])
    invalid.value = undefined
    chosen.value = 'b'
    await nextTick()
    for (const selector of ['[role=checkbox]', '[role=switch]', '[role=radio]', 'label']) expect(has(selector, 'invalid'), selector).toBe(false)
    expect([has('label', 'checked'), has('label:nth-of-type(2)', 'checked')]).toEqual([false, true])
  })
  it('opção com valor em objeto é comparada pelo conteúdo, como no reka-ui', () => {
    show(() => h(RadioGroup, { modelValue: { id: 1 } }, () => h(RadioGroupItem, { value: { id: 1 }, label: 'Um' })))
    expect([find('[role=radio]').dataset.state, find('label').dataset.state]).toEqual(['checked', 'checked'])
  })
})

describe('com identidade', () => {
  const norte = { name: 'norte', recipes: { checkbox: { root: () => 'norte-caixa', icon: () => 'norte-sinal' }, radioGroup: { root: ({ orientation } = {}) => `norte-opcoes-${orientation}`, item: () => 'norte-opcao', control: () => 'norte-circulo', indicator: () => 'norte-bolinha', label: () => 'norte-nome', description: () => 'norte-ajuda' }, switch: { root: () => 'norte-chave', thumb: () => 'norte-pino' } } }
  it('cada parte recebe a receita, com a estrutura da peça e a classe do uso', () => {
    show(() => h(GenesiScope, { identity: norte }, () => [h(Checkbox, { modelValue: true, class: 'minha' }), h(Switch, { class: 'minha' }), options({ orientation: 'horizontal', class: 'minha' })]))
    expect(['[role=checkbox]', '[role=checkbox] svg', '[role=switch]', '[role=switch] span', '[role=radiogroup]', 'label', '[role=radio]', '[role=radio] span'].map((selector) => [...find(selector).classList].filter((name) => /norte|minha/.test(name)).join(' ')))
      .toEqual(['norte-caixa minha', 'norte-sinal', 'norte-chave minha', 'norte-pino', 'norte-opcoes-horizontal minha', 'norte-opcao', 'norte-circulo', 'norte-bolinha'])
    expect([document.getElementsByClassName('norte-nome')[0].textContent, document.getElementsByClassName('norte-ajuda')[0].textContent]).toEqual(['Aéreo', 'Um dia'])
    expect(find('[role=checkbox]').className).not.toMatch(/h-4|border/)
  })
  it('a parte não declarada é a padrão', () => {
    show(() => h(GenesiScope, { identity: { name: 'sul', recipes: { switch: { thumb: () => 'sul-pino' } } } }, () => [h(Checkbox), h(Switch)]))
    expect([...find('[role=checkbox]').classList]).toEqual(expect.arrayContaining(sorted(recipes.checkbox.root()).split(' ')))
    expect([...find('[role=switch]').classList]).toContain('duration-fast')
  })
})

describe('no servidor', () => {
  it('nome e estado já saem prontos', async () => {
    const html = await renderToString(createSSRApp({ render: () => h(GenesiScope, { identity: { name: 'sul' } }, () => [h(Checkbox, { modelValue: 'indeterminate', 'aria-invalid': 'true' }), options()]) }))
    const page = new DOMParser().parseFromString(html, 'text/html')
    expect(page.querySelector('[role=checkbox]').matches(MARKS.invalid + MARKS.indeterminate)).toBe(true)
    expect(page.querySelector('label').matches(MARKS.checked)).toBe(true)
  })
})
