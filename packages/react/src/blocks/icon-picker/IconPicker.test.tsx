import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { IconPicker } from '.'
import { configureIcons } from '../../lib/icons'

// O catálogo de verdade repete ícones (um por assunto)
const catalog = [
  { icon: 'Store', name: 'comércio', tags: 'Compras, Comércio' },
  { icon: 'PawPrint', name: 'pata', tags: 'Pet, Animal' },
  { icon: 'Store', name: 'store', tags: 'Compras, Varejo' },
  { icon: 'NaoExisteNoLucide', name: 'fantasma', tags: '' },
]

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ json: async () => catalog })))
  configureIcons({ list: '/icones.json' })
})
afterEach(() => vi.unstubAllGlobals())

const open = async (onValueChange = vi.fn()) => {
  const result = render(<IconPicker value="" onValueChange={onValueChange} />)
  await userEvent.click(result.getByRole('button'))
  await vi.waitFor(() => expect(document.querySelector('ul[aria-label="Ícones"] button')).not.toBeNull())
  return result
}
const icons = () => [...document.querySelectorAll('ul[aria-label="Ícones"] button')].map((button) => button.getAttribute('aria-label'))

describe('IconPicker', () => {
  it('mostra cada ícone uma vez e só os que existem no pacote', async () => {
    await open()
    expect(icons()).toEqual(['Store', 'PawPrint'])
  })

  it('busca pelos termos de todas as repetições, sem acento', async () => {
    await open()
    const search = document.querySelector<HTMLInputElement>('input[aria-label="Buscar ícone"]')!
    fireEvent.change(search, { target: { value: 'comercio' } })
    await vi.waitFor(() => expect(icons()).toEqual(['Store']))
    fireEvent.change(search, { target: { value: 'varejo' } })
    await vi.waitFor(() => expect(icons()).toEqual(['Store']))
  })

  it('escolher grava o nome do ícone e fecha', async () => {
    const onValueChange = vi.fn()
    await open(onValueChange)
    await userEvent.click(document.querySelector<HTMLElement>('ul[aria-label="Ícones"] button[aria-label="PawPrint"]')!)
    expect(onValueChange.mock.calls.at(-1)).toEqual(['PawPrint'])
  })

  it('o botão mostra o ícone salvo e recebe os atributos do campo', async () => {
    const { getByRole } = render(<IconPicker value="PawPrint" id="icone" aria-invalid="true" />)
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
    const button = getByRole('button')
    expect(button.textContent).toBe('PawPrint')
    expect(button.id).toBe('icone')
    expect(button.getAttribute('aria-invalid')).toBe('true')
  })
})
