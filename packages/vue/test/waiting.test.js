// O botão em espera: fica onde está, com o foco, e não repete a ação. A mesma tabela vale no React: packages/react/test/waiting.test.tsx
// O jsdom não tira o foco de quem é desligado; o navegador tira. A queda do foco é conferida em consumers/behavior
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { Button, ConfirmDialog, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, FormDialog } from '../src'
import { DataTable } from '../src/blocks/data-table'
import { MessageComposer } from '../src/blocks/message-composer'
import { ButtonRoot, ButtonSpinner } from '../src'
import { AccountMenu } from '../src/shell'

const state = (button) => [button.matches(':disabled'), button.getAttribute('aria-disabled'), button.getAttribute('aria-busy')]
const READY = [false, null, null]
const WAITING = [false, 'true', 'true']

const mounted = []
const show = async (render) => {
  const wrapper = mount({ render }, { attachTo: document.body })
  mounted.push(wrapper)
  await flushPromises()
  // O Vue deixa passar o evento do mesmo milissegundo em que o ouvinte entrou
  await new Promise((done) => setTimeout(done, 5))
  return wrapper
}
afterEach(() => mounted.splice(0).forEach((wrapper) => wrapper.unmount()))
const named = (name) => [...document.body.querySelectorAll('button, a')].find((item) => item.textContent.trim() === name)
/** A tecla como o navegador a trata: se ninguém a impede, Enter e espaço clicam no botão */
const press = async (element, key) => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
  element.dispatchEvent(event)
  if (!event.defaultPrevented && ['Enter', ' '].includes(key) && element.matches('button')) element.click()
  await flushPromises()
  return event
}

const WAYS = [
  ['Button', (props, text) => h(Button, props, () => text)],
  ['ButtonRoot', (props, text) => h(ButtonRoot, props, () => [text, h(ButtonSpinner)])],
]

describe.each(WAYS)('%s em espera', (_, button) => {
  it('acionado pelo Enter, fica com o foco e diz que espera', async () => {
    const saving = ref(false)
    const sent = vi.fn(() => { saving.value = true })
    await show(() => button({ loading: saving.value, onClick: sent }, 'Salvar'))
    const save = named('Salvar')
    expect(state(save)).toEqual(READY)
    save.focus()
    await press(save, 'Enter')
    expect([state(save), document.activeElement === save, named('Salvar') === save]).toEqual([WAITING, true, true])
    // Repetir depressa não manda de novo; a tentativa seguinte, depois do fim, manda
    for (const key of ['Enter', 'Enter', ' ']) await press(save, key)
    save.click()
    save.click()
    expect(sent).toHaveBeenCalledTimes(1)
    saving.value = false
    await nextTick()
    expect([state(save), document.activeElement === save]).toEqual([READY, true])
    await press(save, 'Enter')
    expect(sent).toHaveBeenCalledTimes(2)
  })

  it('não age nem avisa quem está em volta, por clique ou tecla', async () => {
    const acted = vi.fn()
    await show(() => h('div', { onClick: acted, onKeydown: acted }, button({ loading: true, onClick: acted, onClickCapture: acted, onKeydown: acted }, 'Salvar')))
    named('Salvar').click()
    await press(named('Salvar'), 'Enter')
    await press(named('Salvar'), ' ')
    expect(acted).not.toHaveBeenCalled()
  })

  it('deixa passar Tab, Esc e as outras teclas', async () => {
    const pressed = []
    await show(() => h('div', { onKeydown: (event) => pressed.push(event.key) }, button({ loading: true }, 'Salvar')))
    for (const key of ['Tab', 'Escape', 'ArrowDown']) expect((await press(named('Salvar'), key)).defaultPrevented).toBe(false)
    expect(pressed).toEqual(['Tab', 'Escape', 'ArrowDown'])
  })

  it('não envia o formulário', async () => {
    const loading = ref(true)
    const submit = vi.fn((event) => event.preventDefault())
    await show(() => h('form', { onSubmit: submit }, [h('input'), button({ type: 'submit', loading: loading.value }, 'Salvar')]))
    named('Salvar').click()
    expect(submit).not.toHaveBeenCalled()
    loading.value = false
    await nextTick()
    named('Salvar').click()
    expect(submit).toHaveBeenCalledTimes(1)
  })

  it('disabled pedido pela tela continua desligando, com ou sem espera', async () => {
    const props = ref({ disabled: true })
    await show(() => button(props.value, 'Salvar'))
    const save = named('Salvar')
    expect(state(save)).toEqual([true, null, null])
    props.value = { disabled: true, loading: true }
    await nextTick()
    expect(state(save)).toEqual([true, 'true', 'true'])
    props.value = { disabled: false, loading: true }
    await nextTick()
    expect(state(save)).toEqual(WAITING)
  })

  it('não busca o foco de quem já foi para outro controle', async () => {
    const loading = ref(false)
    await show(() => [button({ loading: loading.value }, 'Salvar'), h('input')])
    named('Salvar').focus()
    loading.value = true
    await nextTick()
    const input = document.querySelector('input')
    input.focus()
    loading.value = false
    await nextTick()
    expect(document.activeElement).toBe(input)
  })
})

describe('espera dentro das outras peças', () => {
  it('o menu não abre pelo botão em espera', async () => {
    await show(() => h(DropdownMenu, null, () => [h(DropdownMenuTrigger, { asChild: true }, () => h(Button, { loading: true }, () => 'Ações')), h(DropdownMenuContent, () => h(DropdownMenuItem, () => 'Editar'))]))
    const actions = named('Ações')
    for (const type of ['pointerdown', 'pointerup', 'click']) actions.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, button: 0 }))
    for (const key of ['Enter', ' ', 'ArrowDown']) await press(actions, key)
    expect(document.querySelector('[role=menuitem]')).toBeNull()
  })

  it('o link em forma de botão não leva a outro lugar enquanto espera', async () => {
    await show(() => h(Button, { asChild: true, loading: true }, () => h('a', { href: '#x' }, 'Ir')))
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    named('Ir').dispatchEvent(event)
    expect([event.defaultPrevented, named('Ir').getAttribute('aria-disabled')]).toEqual([true, 'true'])
  })

  it('confirmação, janela de formulário, mensagem e conta: o botão acionado não é desligado', async () => {
    const acted = vi.fn()
    const press = async (name) => { named(name).click(); await flushPromises() }
    const close = () => mounted.pop().unmount()
    await show(() => h(ConfirmDialog, { open: true, title: 'Excluir?', confirmLabel: 'Excluir', loading: true, onConfirm: acted }, () => 'Some da lista.'))
    expect(state(named('Excluir'))).toEqual(WAITING)
    await press('Excluir')
    close()

    await show(() => h(FormDialog, { open: true, title: 'Editar', loading: true, onSubmit: acted }, () => h('input')))
    expect(state(named('Enviando…'))).toEqual(WAITING)
    await press('Enviando…')
    close()

    const loading = ref(false)
    await show(() => h(MessageComposer, { modelValue: '<p>Oi</p>', resolveLabel: 'Resolver', loading: loading.value, onSubmit: acted }))
    await press('Resolver')
    expect(acted).toHaveBeenCalledTimes(1)
    loading.value = true
    await nextTick()
    expect(state(named('Resolver'))).toEqual(WAITING)
    await press('Resolver')
    close()

    await show(() => h(AccountMenu, { user: { name: 'Ana Souza', email: 'ana@exemplo.com' }, switchTo: [{ id: 1, name: 'Acme' }], busy: true, onSwitch: acted, onLogout: acted }))
    document.querySelector('button').click()
    await flushPromises()
    for (const name of ['Acme', 'Sair']) {
      expect(state(named(name))).toEqual(WAITING)
      await press(name)
    }
    expect(acted).toHaveBeenCalledTimes(1)
  })
})

describe('DataTable em espera', () => {
  const list = (rows, loading) => show(() => h(DataTable, { caption: 'Clientes', columns: [{ id: 'name', label: 'Cliente', role: 'title' }], rows, loading }, { empty: () => 'Nenhum cliente' }))
  const seen = (wrapper) => ({ empty: wrapper.text().includes('Nenhum cliente'), rows: wrapper.text().includes('Acme'), waiting: wrapper.find('[role=status]').exists() && wrapper.find('[role=status]').text(), busy: wrapper.find('[aria-busy=true]').exists() })

  it('sem linhas, não afirma que a lista está vazia antes de saber', async () => {
    expect(seen(await list([], true))).toEqual({ empty: false, rows: false, waiting: 'Carregando', busy: true })
  })
  it('a busca termina sem nada: aí sim, o aviso de vazio', async () => {
    expect(seen(await list([], false))).toEqual({ empty: true, rows: false, waiting: false, busy: false })
  })
  it('com linhas, elas ficam enquanto a lista nova vem', async () => {
    expect(seen(await list([{ id: 1, name: 'Acme' }], true))).toEqual({ empty: false, rows: true, waiting: false, busy: true })
  })
})
