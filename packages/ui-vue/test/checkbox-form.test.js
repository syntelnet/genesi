// O que a caixa manda num formulário enviado pelo navegador. A mesma tabela vale no React: packages/ui-react/test/checkbox-form.test.tsx
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { Checkbox as Published } from '../src'
import { Checkbox } from '../src/neutral'

const mounted = []
afterEach(() => mounted.splice(0).forEach((wrapper) => wrapper.unmount()))
const show = (props, component = Checkbox) => {
  const wrapper = mount({ render: () => h('form', h(component, { name: 'misto', value: 'sim', 'aria-label': 'Todos', ...props })) }, { attachTo: document.body })
  mounted.push(wrapper)
  const form = wrapper.element
  const box = form.querySelector('[role=checkbox]')
  return { form, box, sent: () => Array.from(new FormData(form)), state: () => box.getAttribute('aria-checked') }
}
const SENT = [['misto', 'sim']]

describe('o que vai no envio', () => {
  it.each([
    ['marcada', { modelValue: true }, SENT, true],
    ['desmarcada', { modelValue: false }, [], false],
    ['parcial', { modelValue: 'indeterminate' }, [], false],
    ['marcada ao abrir', { defaultValue: true }, SENT, true],
    ['parcial ao abrir', { defaultValue: 'indeterminate' }, [], false],
    ['marcada sem valor', { modelValue: true, value: undefined }, [['misto', 'on']], true],
    ['marcada sem nome', { modelValue: true, name: undefined }, [], true],
    ['marcada e desabilitada', { modelValue: true, disabled: true }, [], true],
    ['parcial e desabilitada', { modelValue: 'indeterminate', disabled: true }, [], true],
  ])('%s', async (_, props, sent, valid) => {
    const at = show(props)
    await nextTick()
    expect(at.sent()).toEqual(sent)
    // Obrigatória, só a marcada passa: a parcial ainda não foi confirmada
    const required = show({ ...props, required: true })
    await nextTick()
    expect(required.form.checkValidity()).toBe(valid)
  })
})

// O Espaço num botão é o navegador que traduz em clique: conferido no pacote instalado, em experiments/behavior
describe('a parcial vira marcada por um gesto, e só então vai', () => {
  it('clique', async () => {
    const change = vi.fn()
    const at = show({ defaultValue: 'indeterminate', 'onUpdate:modelValue': change })
    expect([at.state(), at.sent()]).toEqual(['mixed', []])
    at.box.click()
    await nextTick()
    expect([at.state(), at.sent(), change.mock.calls]).toEqual(['true', SENT, [[true]]])
  })
})

describe('limpar o formulário volta ao estado de abertura', () => {
  it.each([['indeterminate', 'mixed', []], [false, 'false', []], [true, 'true', SENT]])('%s', async (initial, state, sent) => {
    const at = show({ defaultValue: initial })
    at.box.click()
    await nextTick()
    expect(at.state()).not.toBe(state)
    at.form.reset()
    await new Promise((done) => setTimeout(done, 20))
    expect([at.state(), at.sent()]).toEqual([state, sent])
  })
})

it('quem escuta o formulário ouve a marca, e não a limpeza', async () => {
  const heard = vi.fn()
  const at = show({ defaultValue: 'indeterminate' })
  at.form.addEventListener('change', heard)
  at.box.click()
  await nextTick()
  expect(heard).toHaveBeenCalledTimes(1)
  at.form.reset()
  await new Promise((done) => setTimeout(done, 20))
  expect(heard).toHaveBeenCalledTimes(1)
})

describe('rota publicada', () => {
  it('a parcial continua indo, como em todas as versões até aqui, e avisa uma vez', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect([show({ modelValue: 'indeterminate' }, Published).sent(), show({ modelValue: 'indeterminate' }, Published).sent()]).toEqual([SENT, SENT])
    expect(warn.mock.calls.filter(([text]) => /submit-partial/.test(text))).toHaveLength(1)
  })
  it(':submit-partial="false" adota a regra nova, sem aviso; sem nome ou fora de formulário, nada a avisar', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const at = show({ modelValue: 'indeterminate', submitPartial: false }, Published)
    expect([at.sent(), at.form.checkValidity(), at.form.querySelectorAll('input').length]).toEqual([[], true, 1])
    show({ modelValue: 'indeterminate', name: undefined }, Published)
    expect(warn.mock.calls.filter(([text]) => /submit-partial/.test(text))).toEqual([])
  })
})
