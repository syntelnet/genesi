import { describe, expect, it, vi } from 'vitest'
import { act, render } from '@testing-library/react'
import { Lightbox } from '.'

const images = [
  { id: 1, src: '/a.png', name: 'primeira.png' },
  { id: 2, src: '/b.png', name: 'segunda.png' },
]
const wait = (ms = 20) => act(() => new Promise((resolve) => setTimeout(resolve, ms)))
const lightbox = async (props: Partial<React.ComponentProps<typeof Lightbox>> = {}) => {
  const onIndexChange = vi.fn()
  render(<Lightbox images={images} index={0} onIndexChange={onIndexChange} {...props} />)
  await wait()
  return onIndexChange
}
const arrow = (target: Element) => act(() => void target.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })))

describe('Lightbox', () => {
  it('a seta passa à próxima com o foco na janela', async () => {
    const onIndexChange = await lightbox()
    document.querySelector<HTMLElement>('[role=dialog] button')!.focus()
    arrow(document.activeElement!)
    expect(onIndexChange.mock.calls).toEqual([[1]])
  })

  it('a seta é de quem tem o foco: um campo fora da janela (outra janela por cima) não troca a imagem', async () => {
    const onIndexChange = await lightbox()
    const field = document.createElement('input')
    document.body.append(field)
    arrow(field)
    expect(onIndexChange).not.toHaveBeenCalled()
    field.remove()
  })

  it('as ações recebem a imagem aberta e ficam acima de Abrir em nova aba', async () => {
    await lightbox({ index: 1, actions: (image, index) => <button type="button">{`Editar ${image.name} (${index})`}</button> })
    const labels = [...document.querySelectorAll('[role=dialog] button, [role=dialog] a')].map((element) => element.textContent!.trim())
    expect(labels).toContain('Editar segunda.png (1)')
    expect(labels.indexOf('Editar segunda.png (1)')).toBeLessThan(labels.indexOf('Abrir em nova aba'))
  })
})

describe('Lightbox: fechar', () => {
  it('clicar fora não fecha; o Esc fecha', async () => {
    const onIndexChange = await lightbox()
    const outside = document.createElement('button')
    document.body.append(outside)
    act(() => {
      outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
      outside.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      outside.focus()
    })
    await wait()
    expect(onIndexChange).not.toHaveBeenCalled()

    act(() => void document.querySelector('[role=dialog]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })))
    await wait()
    expect(onIndexChange.mock.calls).toEqual([[null]])
    outside.remove()
  })
})
