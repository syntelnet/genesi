import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { MotionPlayer } from '.'

const captions = [
  { start: 0, end: 3, text: 'Primeira legenda.' },
  { start: 3, end: 6, text: 'Segunda legenda.' },
]
const chapters = [{ label: 'Início', start: 0 }, { label: 'Fim', start: 3 }]
const player = (props: Partial<React.ComponentProps<typeof MotionPlayer>> = {}) => {
  const result = render(
    <MotionPlayer duration={6} captions={captions} chapters={chapters} label="Exemplo" autoplay={false} {...props}>
      {(time) => <p data-scene="">{time.toFixed(1)}</p>}
    </MotionPlayer>,
  )
  const root = result.container.firstElementChild as HTMLElement
  const scene = () => result.container.querySelector('[data-scene]')!.textContent
  const live = () => result.container.querySelector('[aria-live]')!
  const key = (name: string) => fireEvent.keyDown(root, { key: name })
  return { ...result, root, scene, live, key }
}

describe('MotionPlayer', () => {
  it('é um vídeo com nome, parado no início, e a legenda vai também ao leitor de tela', () => {
    const { root, scene, live } = player()
    expect(root.getAttribute('aria-roledescription')).toBe('vídeo')
    expect(root.getAttribute('aria-label')).toBe('Exemplo')
    expect(scene()).toBe('0.0')
    expect(live().textContent).toBe('Primeira legenda.')
    expect(live().getAttribute('aria-live')).toBe('polite')
  })

  it('a cena é só ilustração: fora do leitor de tela e sem foco', () => {
    const scene = player().container.querySelector('[data-scene]')!.parentElement!
    expect(scene.getAttribute('aria-hidden')).toBe('true')
    expect(scene.hasAttribute('inert')).toBe(true)
  })

  it('Page Down vai ao próximo capítulo, com a legenda dele; as setas andam 5 s', () => {
    const { key, scene, live } = player()
    key('PageDown')
    expect(scene()).toBe('3.0')
    expect(live().textContent).toBe('Segunda legenda.')
    key('ArrowLeft')
    expect(scene()).toBe('0.0')
    key('ArrowRight')
    expect(scene()).toBe('5.0')
  })

  it('a barra de tempo diz o tempo e o capítulo', () => {
    const { key, container } = player()
    key('End')
    expect(container.querySelector('[role="slider"]')!.getAttribute('aria-valuetext')).toBe('0:06 de 0:06, Fim')
  })

  it('com narração, a legenda não se repete ao leitor de tela; C esconde a legenda', () => {
    const { container, live, key } = player({ audio: [{ src: '/fala.webm', type: 'audio/webm; codecs=opus' }] })
    expect(container.querySelector('audio source')!.getAttribute('src')).toBe('/fala.webm')
    expect(live().getAttribute('aria-live')).toBe('off')
    expect(container.textContent).toContain('Primeira legenda.')
    key('c')
    expect(container.querySelector('p.max-w-\\[46rem\\]')).toBeNull()
  })

  it('closable mostra o X, que avisa a janela', () => {
    const onClose = vi.fn()
    const { container } = player({ closable: true, onClose })
    fireEvent.click(container.querySelector('button[aria-label="Fechar"]')!)
    expect(onClose).toHaveBeenCalledOnce()
  })
})
