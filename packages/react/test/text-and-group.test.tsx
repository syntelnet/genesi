// Texto e grupo: o contrato que o lote 2 precisa encontrar pronto, antes de a forma ir para receitas. As mesmas perguntas no Vue
import { describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ChipGroup, Dialog, DialogContent, DialogTitle, FieldGroup, FormField, Label, SearchInput, Textarea } from '../src'

const read = (node: Element, name: string) => (node.getAttribute(name) ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)?.textContent?.trim())
const topics = [{ value: 1, label: 'Estoque' }, { value: 2, label: 'Vendas' }]

describe('Textarea', () => {
  it('recebe as ligações do campo, e a classe do uso vence', () => {
    render(<FormField label="Motivo" error="Diga o motivo">{(field) => <Textarea {...field} rows={4} className="min-h-40" />}</FormField>)
    const box = screen.getByLabelText('Motivo')
    expect([box.tagName, box.getAttribute('aria-invalid'), read(box, 'aria-describedby'), box.getAttribute('rows')]).toEqual(['TEXTAREA', 'true', ['Diga o motivo'], '4'])
    expect([box.classList.contains('min-h-40'), box.classList.contains('min-h-20')]).toEqual([true, false])
  })
})

describe('Label', () => {
  it('dá nome ao controle e leva o clique a ele', () => {
    render(<><Label htmlFor="cidade" className="text-sm">Cidade</Label><input id="cidade" /></>)
    expect(screen.getByLabelText('Cidade').id).toBe('cidade')
    expect(screen.getByText('Cidade').className).toMatch(/(^| )text-sm( |$)/)
  })
})

describe('SearchInput', () => {
  function Search({ onEscape }: { onEscape?: () => void }) {
    const [value, setValue] = useState('')
    return <SearchInput label="Buscar produto" value={value} onValueChange={setValue} onKeyDown={onEscape} />
  }
  const box = () => screen.getByRole('textbox', { name: 'Buscar produto' }) as HTMLInputElement
  it('o X limpa e devolve o foco, e só existe com texto', () => {
    render(<Search />)
    expect(screen.queryByRole('button')).toBeNull()
    fireEvent.change(box(), { target: { value: 'pão' } })
    fireEvent.click(screen.getByRole('button', { name: 'Limpar busca' }))
    expect([box().value, document.activeElement === box(), screen.queryByRole('button')]).toEqual(['', true, null])
  })
  it('numa janela, o primeiro Esc limpa a busca, e só o segundo fecha', async () => {
    const closed = vi.fn()
    render(<Dialog open onOpenChange={closed}><DialogContent><DialogTitle>Escolher</DialogTitle><Search /></DialogContent></Dialog>)
    await act(async () => { await new Promise((done) => setTimeout(done, 30)) })
    fireEvent.change(box(), { target: { value: 'pão' } })
    box().focus()
    fireEvent.keyDown(box(), { key: 'Escape' })
    expect([box().value, closed.mock.calls]).toEqual(['', []])
    fireEvent.keyDown(box(), { key: 'Escape' })
    await waitFor(() => expect(closed).toHaveBeenCalledWith(false))
  })
})

describe('FieldGroup e ChipGroup', () => {
  function Topics({ error }: { error?: string }) {
    const [value, setValue] = useState<number[]>([])
    return <FieldGroup legend="Assuntos" optional error={error} description="Até três">{(field) => <ChipGroup {...field} value={value} onValueChange={setValue} options={topics} />}</FieldGroup>
  }
  it('o grupo tem nome, e o de dentro se explica pelo mesmo texto', () => {
    const { rerender } = render(<Topics />)
    const [outer, inner] = screen.getAllByRole('group')
    expect([outer!.querySelector('legend')!.textContent, read(inner!, 'aria-describedby')]).toEqual(['Assuntos (opcional)', ['Até três']])
    rerender(<Topics error="Escolha um" />)
    expect([inner!.getAttribute('aria-invalid'), read(inner!, 'aria-describedby')]).toEqual(['true', ['Escolha um']])
  })
  it('cada opção é uma caixa de verdade, e a ordem é a da escolha', () => {
    const changed = vi.fn()
    render(<ChipGroup aria-label="Assuntos" defaultValue={[2]} onValueChange={changed} options={topics} />)
    fireEvent.click(screen.getByRole('checkbox', { name: 'Estoque' }))
    expect(changed).toHaveBeenLastCalledWith([2, 1])
    fireEvent.click(screen.getByRole('checkbox', { name: 'Vendas' }))
    expect(changed).toHaveBeenLastCalledWith([1])
  })
  it('desabilitado, nenhuma responde', () => {
    render(<ChipGroup aria-label="Assuntos" disabled options={topics} />)
    for (const chip of screen.getAllByRole('checkbox')) expect((chip as HTMLInputElement).disabled).toBe(true)
  })
})
