import { describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'
import { PATHS, TRACKS } from '@syntelnet/brand/brain-red'
import { BrainRed } from '.'

const brainRed = (props: React.ComponentProps<typeof BrainRed> = {}) => render(<BrainRed size={48} {...props} />)
const children = (element: Element, tag: string) => [...element.children].filter((child) => child.tagName.toLowerCase() === tag)

describe('BrainRed', () => {
  it('desenha o símbolo e as trilhas, fora da leitura de tela', () => {
    const root = brainRed().container.firstElementChild!
    expect(root.getAttribute('aria-hidden')).toBe('true')
    const [circuits, logo] = root.querySelectorAll('svg')
    expect(children(logo, 'path')).toHaveLength(PATHS.length)
    expect(children(circuits, 'path')).toHaveLength(TRACKS.length)
    expect(circuits.querySelectorAll('g')).toHaveLength(TRACKS.length)
  })

  it('parado, não tem luz, faísca nem relógio', () => {
    const frame = vi.spyOn(window, 'requestAnimationFrame')
    const { container } = brainRed({ animated: false })
    expect(container.querySelector('clipPath')).toBeNull()
    expect(container.querySelectorAll('g')).toHaveLength(0)
    expect(frame).not.toHaveBeenCalled()
  })

  it('a caixa dos circuitos acompanha o tamanho do símbolo', () => {
    expect(brainRed({ size: 18 }).container.firstElementChild!.getAttribute('style')).toContain('width: 72px')
  })

  it('dois símbolos na página não dividem degradê nem recorte', () => {
    const { container } = render(<><BrainRed size={24} /><BrainRed size={24} /></>)
    const ids = [...container.querySelectorAll('radialGradient')].map((gradient) => gradient.id)
    expect(new Set(ids).size).toBe(2)
  })

  it('cores diferentes não dividem o degradê', () => {
    const ids = [brainRed(), brainRed({ circuitColor: '#960018' })].map(({ container }) => container.querySelector('radialGradient')!.id)
    expect(ids[0]).not.toBe(ids[1])
  })

  it('para o relógio ao sair da página', () => {
    const cancel = vi.spyOn(window, 'cancelAnimationFrame')
    brainRed().unmount()
    expect(cancel).toHaveBeenCalled()
  })
})
