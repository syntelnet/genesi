// Texto e grupo: o contrato que o lote 2 precisa encontrar pronto, antes de a forma ir para receitas. As mesmas perguntas no React
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick, ref } from 'vue'
import { ChipGroup, Dialog, DialogContent, DialogTitle, FieldGroup, FormField, Label, SearchInput, Textarea } from '../src'

let mounted
const show = (render) => (mounted = mount({ render }, { attachTo: document.body }))
afterEach(() => mounted?.unmount())
const find = (selector) => document.querySelector(selector)
const read = (node, name) => (node.getAttribute(name) ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)?.textContent.trim())
const topics = [{ value: 1, label: 'Estoque' }, { value: 2, label: 'Vendas' }]
const type = (node, value) => { node.value = value; node.dispatchEvent(new Event('input', { bubbles: true })); return nextTick() }
const escape = (node) => { node.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); return nextTick() }

describe('Textarea', () => {
  it('recebe as ligações do campo, e a classe do uso vence', () => {
    show(() => h(FormField, { label: 'Motivo', error: 'Diga o motivo' }, { default: ({ field }) => h(Textarea, { ...field, rows: 4, class: 'min-h-40' }) }))
    const box = find('textarea')
    expect([box.labels[0].textContent.trim(), box.getAttribute('aria-invalid'), read(box, 'aria-describedby'), box.getAttribute('rows')]).toEqual(['Motivo', 'true', ['Diga o motivo'], '4'])
    expect([box.classList.contains('min-h-40'), box.classList.contains('min-h-20')]).toEqual([true, false])
  })
})

describe('Label', () => {
  it('dá nome ao controle e leva o clique a ele', () => {
    show(() => [h(Label, { for: 'cidade', class: 'text-sm' }, () => 'Cidade'), h('input', { id: 'cidade' })])
    expect(find('input').labels[0].textContent).toBe('Cidade')
    expect(find('label').className).toMatch(/(^| )text-sm( |$)/)
  })
})

describe('SearchInput', () => {
  const search = (value) => h(SearchInput, { label: 'Buscar produto', modelValue: value.value, 'onUpdate:modelValue': (next) => (value.value = next) })
  const box = () => find('input[aria-label="Buscar produto"]')
  const clear = () => find('button[aria-label="Limpar busca"]')
  it('o X limpa e devolve o foco, e só existe com texto', async () => {
    const value = ref('')
    show(() => search(value))
    expect(clear()).toBeNull()
    await type(box(), 'pão')
    clear().click()
    await nextTick()
    expect([box().value, document.activeElement === box(), clear()]).toEqual(['', true, null])
  })
  it('numa janela, o primeiro Esc limpa a busca, e só o segundo fecha', async () => {
    const value = ref('')
    const closed = vi.fn()
    show(() => h(Dialog, { open: true, 'onUpdate:open': closed }, () => h(DialogContent, { 'aria-describedby': undefined }, () => [h(DialogTitle, () => 'Escolher'), search(value)])))
    await new Promise((done) => setTimeout(done, 30))
    await type(box(), 'pão')
    box().focus()
    await escape(box())
    expect([box().value, closed.mock.calls]).toEqual(['', []])
    await escape(box())
    expect(closed).toHaveBeenCalledWith(false)
  })
})

describe('FieldGroup e ChipGroup', () => {
  it('o grupo tem nome, e o de dentro se explica pelo mesmo texto', async () => {
    const error = ref('')
    show(() => h(FieldGroup, { legend: 'Assuntos', optional: true, error: error.value, description: 'Até três' }, { default: ({ field }) => h(ChipGroup, { ...field, options: topics }) }))
    const inner = find('[role=group]')
    expect([find('fieldset > legend').textContent.trim(), read(inner, 'aria-describedby')]).toEqual(['Assuntos (opcional)', ['Até três']])
    error.value = 'Escolha um'
    await nextTick()
    expect([inner.getAttribute('aria-invalid'), read(inner, 'aria-describedby')]).toEqual(['true', ['Escolha um']])
  })
  it('cada opção é uma caixa de verdade, e a ordem é a da escolha', async () => {
    const value = ref([2])
    show(() => h(ChipGroup, { 'aria-label': 'Assuntos', modelValue: value.value, 'onUpdate:modelValue': (next) => (value.value = next), options: topics }))
    const [stock, sales] = document.querySelectorAll('input[type=checkbox]')
    stock.click()
    await nextTick()
    expect(value.value).toEqual([2, 1])
    sales.click()
    await nextTick()
    expect(value.value).toEqual([1])
  })
  it('desabilitado, nenhuma responde', () => {
    show(() => h(ChipGroup, { 'aria-label': 'Assuntos', disabled: true, options: topics }))
    for (const chip of document.querySelectorAll('input[type=checkbox]')) expect(chip.disabled).toBe(true)
  })
})
