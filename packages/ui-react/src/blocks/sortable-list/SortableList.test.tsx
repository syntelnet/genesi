import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { SortableList } from '.'

type Item = { id: number; name: string }
const items: Item[] = [
  { id: 1, name: 'Moda' },
  { id: 2, name: 'Calçados' },
  { id: 3, name: 'Beleza' },
]
const renderList = (props: Partial<React.ComponentProps<typeof SortableList<Item>>> = {}) =>
  render(<SortableList value={items} label="Ordem das categorias no site" {...props}>{(item) => item.name}</SortableList>)
const handles = (container: HTMLElement) => [...container.querySelectorAll<HTMLButtonElement>('[data-handle]')]

describe('SortableList', () => {
  it('lista com nome, cada alça diz o item e a posição', () => {
    const { container } = renderList()
    expect(container.querySelector('ul')!.getAttribute('aria-label')).toBe('Ordem das categorias no site')
    expect(handles(container).map((handle) => handle.getAttribute('aria-label'))).toEqual([
      'Mover Moda, posição 1 de 3',
      'Mover Calçados, posição 2 de 3',
      'Mover Beleza, posição 3 de 3',
    ])
  })

  it('seta para baixo troca a ordem, avisa a lista nova e anuncia', () => {
    const onValueChange = vi.fn()
    const { container } = renderList({ itemLabel: (item) => item.name, onValueChange })
    fireEvent.keyDown(handles(container)[0], { key: 'ArrowDown' })
    expect(onValueChange.mock.calls[0][0].map((item: Item) => item.id)).toEqual([2, 1, 3])
    expect(container.querySelector('[aria-live]')!.textContent).toBe('Moda: posição 2 de 3.')
  })

  it('não passa das pontas', () => {
    const onValueChange = vi.fn()
    const { container } = renderList({ onValueChange })
    fireEvent.keyDown(handles(container)[0], { key: 'ArrowUp' })
    fireEvent.keyDown(handles(container)[2], { key: 'ArrowDown' })
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('desativada (busca ou outra ordem) desliga as alças', () => {
    expect(handles(renderList({ disabled: true }).container).every((handle) => handle.disabled)).toBe(true)
  })

  it('acende a linha recém-salva', () => {
    const { container, rerender } = renderList()
    rerender(<SortableList value={items} label="Ordem das categorias no site" highlight={2}>{(item) => item.name}</SortableList>)
    expect([...container.querySelectorAll('li')].map((li) => li.classList.contains('animate-saved'))).toEqual([false, true, false])
  })

  it('prende os textos do leitor de tela à própria lista, para não esticarem a página', () => {
    const { container } = renderList()
    const root = container.firstElementChild!
    expect(root.classList).toContain('relative')
    expect([...container.querySelectorAll('.sr-only')].every((text) => root.contains(text))).toBe(true)
  })
})
