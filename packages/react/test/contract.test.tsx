// O que um projeto instalado espera encontrar: as entradas do pacote, os nomes da raiz e o comportamento das peças de base. Uma mudança aqui é
// mudança pública, com changeset. Os nomes ficam num retrato do Vitest: ao mudar de propósito, pnpm test -u.
import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as root from '../src'
import manifest from '../package.json'
import { Button } from '../src/components/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../src/components/dialog'
import { Input } from '../src/components/input'
import { FormField } from '../src/blocks/form-field'

describe('superfície pública', () => {
  it('entradas do pacote: uma lista fechada, sem curinga', () => {
    expect(Object.keys(manifest.exports).filter((entry) => entry.includes('*'))).toEqual([])
    expect(Object.keys(manifest.exports).sort()).toMatchSnapshot()
  })
  it('nomes da raiz', () => {
    expect(Object.keys(root).sort()).toMatchSnapshot()
  })
})

describe('Button', () => {
  it('em espera, avisa, não repete o clique e continua no alcance do foco', () => {
    const onClick = vi.fn()
    render(<Button loading onClick={onClick}>Salvar</Button>)
    const button = screen.getByRole('button')
    expect([button.getAttribute('aria-busy'), button.getAttribute('aria-disabled'), button.getAttribute('disabled')]).toEqual(['true', 'true', null])
    button.click()
    expect(onClick).not.toHaveBeenCalled()
  })
  it('asChild passa a forma ao link, sem botão em volta', () => {
    const { container } = render(<Button asChild><a href="#x">Ir</a></Button>)
    expect(container.firstElementChild!.tagName).toBe('A')
    expect(container.firstElementChild!.classList.contains('bg-primary')).toBe(true)
  })
})

describe('campo com erro', () => {
  const field = (error: string) => <FormField label="Nome" id="nome" description="Como aparece" error={error}>{(props) => <Input {...props} />}</FormField>
  it('o erro toma o lugar da ajuda e é lido junto do campo', () => {
    const { container, rerender } = render(field('Informe o nome'))
    const input = container.querySelector('input')!
    expect([input.getAttribute('aria-invalid'), input.getAttribute('aria-describedby')]).toEqual(['true', 'nome-help'])
    expect(container.querySelector('#nome-help')!.textContent).toBe('Informe o nome')
    rerender(field(''))
    expect(input.getAttribute('aria-invalid')).toBeNull()
    expect(container.querySelector('#nome-help')!.textContent).toBe('Como aparece')
  })
})

describe('Dialog', () => {
  const page = (
    <Dialog>
      <DialogTrigger asChild><Button>Editar</Button></DialogTrigger>
      <DialogContent data-mark=""><DialogHeader><DialogTitle>Editar pessoa</DialogTitle><DialogDescription>No perfil.</DialogDescription></DialogHeader></DialogContent>
    </Dialog>
  )
  it('abre com nome e descrição, fecha com Esc e devolve o foco a quem abriu', async () => {
    render(page)
    const trigger = screen.getByRole('button', { name: 'Editar' })
    await userEvent.click(trigger)
    const dialog = await screen.findByRole('dialog', { name: 'Editar pessoa' })
    await waitFor(() => expect(document.getElementById(dialog.getAttribute('aria-describedby')!)!.textContent).toBe('No perfil.'))
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(trigger))
  })
  it('um atributo posto em DialogContent chega à janela', async () => {
    render(page)
    await userEvent.click(screen.getByRole('button', { name: 'Editar' }))
    expect((await screen.findByRole('dialog')).hasAttribute('data-mark')).toBe(true)
  })
})
