// O botão em espera: fica onde está, com o foco, e não repete a ação. A mesma tabela vale no Vue: packages/vue/test/waiting.test.js
// O jsdom não tira o foco de quem é desligado; o navegador tira. A queda do foco é conferida em consumers/behavior
import { act, createEvent, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState, type ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Button, ConfirmDialog, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, FormDialog } from '../src'
import { DataTable } from '../src/blocks/data-table'
import { MessageComposer } from '../src/blocks/message-composer'
import { ButtonRoot, ButtonSpinner } from '../src'
import { AccountMenu } from '../src/shell'

const state = (button: Element) => [button.matches(':disabled'), button.getAttribute('aria-disabled'), button.getAttribute('aria-busy')]
const READY = [false, null, null]
const WAITING = [false, 'true', 'true']

/** Quem envia e espera: cada tentativa só termina quando finish é chamado */
function useSending() {
  const [saving, setSaving] = useState(false)
  const [finish, setFinish] = useState<() => void>(() => () => {})
  return { saving, finish, send: () => { setSaving(true); setFinish(() => () => setSaving(false)) } }
}

const WAYS = [
  ['Button', (props: object, text: ReactNode) => <Button {...props}>{text}</Button>],
  ['ButtonRoot', (props: object, text: ReactNode) => <ButtonRoot {...props}>{text}<ButtonSpinner /></ButtonRoot>],
] as const

describe.each(WAYS)('%s em espera', (_, button) => {
  it('acionado pelo Enter, fica com o foco e diz que espera', async () => {
    const sent = vi.fn()
    let finish = () => {}
    function Screen() {
      const sending = useSending()
      finish = sending.finish
      return button({ loading: sending.saving, onClick: () => { sent(); sending.send() } }, 'Salvar')
    }
    render(<Screen />)
    const save = screen.getByRole('button', { name: 'Salvar' })
    expect(state(save)).toEqual(READY)
    act(() => save.focus())
    await userEvent.keyboard('{Enter}')
    expect([state(save), document.activeElement === save, screen.getByRole('button', { name: 'Salvar' }) === save]).toEqual([WAITING, true, true])
    // Repetir depressa não manda de novo; a tentativa seguinte, depois do fim, manda
    await userEvent.keyboard('{Enter}{Enter} ')
    await userEvent.dblClick(save)
    expect(sent).toHaveBeenCalledTimes(1)
    act(() => finish())
    expect([state(save), document.activeElement === save]).toEqual([READY, true])
    await userEvent.keyboard('{Enter}')
    expect(sent).toHaveBeenCalledTimes(2)
  })

  it('não age nem avisa quem está em volta, por clique ou tecla', () => {
    const acted = vi.fn()
    render(<div onClick={acted} onKeyDown={acted}>{button({ loading: true, onClick: acted, onClickCapture: acted, onKeyDown: acted }, 'Salvar')}</div>)
    const save = screen.getByRole('button')
    fireEvent.click(save)
    fireEvent.keyDown(save, { key: 'Enter' })
    fireEvent.keyDown(save, { key: ' ' })
    expect(acted).not.toHaveBeenCalled()
  })

  it('deixa passar Tab, Esc e as outras teclas', () => {
    const pressed: string[] = []
    render(<div onKeyDown={(event) => pressed.push(event.key)}>{button({ loading: true }, 'Salvar')}</div>)
    for (const key of ['Tab', 'Escape', 'ArrowDown']) {
      const event = createEvent.keyDown(screen.getByRole('button'), { key })
      fireEvent(screen.getByRole('button'), event)
      expect(event.defaultPrevented).toBe(false)
    }
    expect(pressed).toEqual(['Tab', 'Escape', 'ArrowDown'])
  })

  it('não envia o formulário, nem pelo Enter num campo', async () => {
    const submit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
    const form = (loading: boolean) => <form onSubmit={submit}><input aria-label="Nome" />{button({ type: 'submit', loading }, 'Salvar')}</form>
    const { rerender } = render(form(true))
    await userEvent.type(screen.getByLabelText('Nome'), 'Ana{Enter}')
    await userEvent.click(screen.getByRole('button'))
    expect(submit).not.toHaveBeenCalled()
    rerender(form(false))
    await userEvent.type(screen.getByLabelText('Nome'), '{Enter}')
    expect(submit).toHaveBeenCalledTimes(1)
  })

  it('disabled pedido pela tela continua desligando, com ou sem espera', () => {
    const { rerender } = render(button({ disabled: true }, 'Salvar'))
    const save = screen.getByRole('button')
    expect(state(save)).toEqual([true, null, null])
    rerender(button({ disabled: true, loading: true }, 'Salvar'))
    expect(state(save)).toEqual([true, 'true', 'true'])
    rerender(button({ disabled: false, loading: true }, 'Salvar'))
    expect(state(save)).toEqual(WAITING)
  })

  it('não busca o foco de quem já foi para outro controle', async () => {
    const screenOf = (loading: boolean) => <>{button({ loading }, 'Salvar')}<input aria-label="Nome" /></>
    const { rerender } = render(screenOf(false))
    act(() => screen.getByRole('button').focus())
    rerender(screenOf(true))
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByLabelText('Nome'))
    rerender(screenOf(false))
    expect(document.activeElement).toBe(screen.getByLabelText('Nome'))
  })
})

describe('espera dentro das outras peças', () => {
  it('o menu não abre pelo botão em espera', async () => {
    render(<DropdownMenu><DropdownMenuTrigger asChild><Button loading>Ações</Button></DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>Editar</DropdownMenuItem></DropdownMenuContent></DropdownMenu>)
    const actions = screen.getByRole('button')
    await userEvent.click(actions)
    act(() => actions.focus())
    await userEvent.keyboard('{Enter}{ArrowDown}')
    expect(screen.queryByRole('menuitem')).toBeNull()
  })

  it('o link em forma de botão não leva a outro lugar enquanto espera', () => {
    render(<Button asChild loading><a href="#x">Ir</a></Button>)
    const event = createEvent.click(screen.getByRole('link'))
    fireEvent(screen.getByRole('link'), event)
    expect([event.defaultPrevented, screen.getByRole('link').getAttribute('aria-disabled')]).toEqual([true, 'true'])
  })

  it('confirmação, janela de formulário, mensagem e conta: o botão acionado não é desligado', async () => {
    const acted = vi.fn()
    const confirm = render(<ConfirmDialog open onOpenChange={() => {}} title="Excluir?" confirmLabel="Excluir" loading onConfirm={acted}>Some da lista.</ConfirmDialog>)
    expect(state(screen.getByRole('button', { name: 'Excluir' }))).toEqual(WAITING)
    await userEvent.click(screen.getByRole('button', { name: 'Excluir' }))
    confirm.unmount()

    const dialog = render(<FormDialog open onOpenChange={() => {}} title="Editar" loading onSubmit={acted}><input aria-label="Nome" /></FormDialog>)
    expect(state(screen.getByRole('button', { name: 'Enviando…' }))).toEqual(WAITING)
    await userEvent.click(screen.getByRole('button', { name: 'Enviando…' }))
    dialog.unmount()

    const composer = (loading: boolean) => <MessageComposer defaultValue="<p>Oi</p>" resolveLabel="Resolver" loading={loading} onSubmit={acted} />
    const message = render(composer(false))
    await userEvent.click(screen.getByRole('button', { name: 'Resolver' }))
    expect(acted).toHaveBeenCalledTimes(1)
    message.rerender(composer(true))
    expect(state(screen.getByRole('button', { name: 'Resolver' }))).toEqual(WAITING)
    await userEvent.click(screen.getByRole('button', { name: 'Resolver' }))
    message.unmount()

    render(<AccountMenu user={{ name: 'Ana Souza', email: 'ana@exemplo.com' }} switchTo={[{ id: 1, name: 'Acme' }]} busy onSwitch={acted} onLogout={acted} />)
    await userEvent.click(screen.getByRole('button'))
    for (const name of ['Acme', 'Sair']) {
      expect(state(screen.getByRole('button', { name }))).toEqual(WAITING)
      await userEvent.click(screen.getByRole('button', { name }))
    }
    expect(acted).toHaveBeenCalledTimes(1)
  })
})

describe('DataTable em espera', () => {
  const list = (rows: { id: number; name: string }[], loading: boolean) => {
    const { container } = render(<DataTable caption="Clientes" columns={[{ id: 'name', label: 'Cliente', role: 'title' }]} rows={rows} loading={loading} empty="Nenhum cliente" />)
    const text = container.textContent!
    return { empty: text.includes('Nenhum cliente'), rows: text.includes('Acme'), waiting: container.querySelector('[role=status]')?.textContent ?? false, busy: Boolean(container.querySelector('[aria-busy=true]')) }
  }

  it('sem linhas, não afirma que a lista está vazia antes de saber', () => {
    expect(list([], true)).toEqual({ empty: false, rows: false, waiting: 'Carregando', busy: true })
  })
  it('a busca termina sem nada: aí sim, o aviso de vazio', () => {
    expect(list([], false)).toEqual({ empty: true, rows: false, waiting: false, busy: false })
  })
  it('com linhas, elas ficam enquanto a lista nova vem', () => {
    expect(list([{ id: 1, name: 'Acme' }], true)).toEqual({ empty: false, rows: true, waiting: false, busy: true })
  })
})
