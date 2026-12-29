import { afterEach, describe, expect, it } from 'vitest'
import { act, fireEvent, render } from '@testing-library/react'
import { SiteHeader } from '.'

const items = [
  { label: 'Soluções', href: '/solucoes', current: true },
  { label: 'Cases', href: '/cases' },
  { label: 'Catálogo', href: '#catalogo' },
]
const header = (props: Partial<React.ComponentProps<typeof SiteHeader>> = {}) => {
  const { container } = render(<SiteHeader items={items} {...props} />)
  return container.firstElementChild as HTMLElement
}
const scrollTo = (y: number) =>
  act(() => {
    Object.defineProperty(window, 'scrollY', { configurable: true, value: y })
    document.documentElement.scrollTop = y
    window.dispatchEvent(new Event('scroll'))
  })
const visible = (element: HTMLElement) => element.style.display !== 'none' && !element.hidden

afterEach(() => scrollTo(0))

describe('SiteHeader', () => {
  it('lista os links na navegação com nome, e o atual leva aria-current', () => {
    const nav = header().querySelector('nav')!
    expect(nav.getAttribute('aria-label')).toBe('Menu principal')
    const links = [...nav.querySelectorAll('a')]
    expect(links.map((link) => link.textContent)).toEqual(['Soluções', 'Cases', 'Catálogo'])
    expect(links[0].getAttribute('aria-current')).toBe('page')
    expect(links[1].hasAttribute('aria-current')).toBe(false)
  })

  it('o botão de menu abre e fecha o painel, dizendo o estado ao leitor de tela', () => {
    const root = header()
    const button = root.querySelector('button[aria-controls]')!
    const panel = root.querySelector<HTMLElement>('[data-panel]')!
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(button.getAttribute('aria-label')).toBe('Abrir menu')
    expect(panel.id).toBe(button.getAttribute('aria-controls'))
    expect(visible(panel)).toBe(false)

    fireEvent.click(button)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(button.getAttribute('aria-label')).toBe('Fechar menu')
    expect(visible(panel)).toBe(true)
  })

  it('Esc fecha o painel e devolve o foco ao botão; escolher um link também fecha', () => {
    const root = header()
    const button = root.querySelector<HTMLButtonElement>('button[aria-controls]')!
    fireEvent.click(button)
    fireEvent.keyDown(root.querySelector('[data-panel] a')!, { key: 'Escape' })
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(button)

    fireEvent.click(button)
    fireEvent.click(root.querySelectorAll('[data-panel] a')[2])
    expect(button.getAttribute('aria-expanded')).toBe('false')
  })

  it('no vidro, a barra e o painel usam o material fosco; sólido, o fundo do tema', () => {
    const glass = header({ material: 'frosted' })
    expect(glass.getAttribute('data-material')).toBe('frosted')
    expect(glass.querySelectorAll('.material-frosted')).toHaveLength(2)
    const solid = header()
    expect(solid.querySelectorAll('.material-frosted')).toHaveLength(0)
    expect(solid.querySelector('.bg-background')).not.toBeNull()
  })

  it('a linha de baixo aparece quando a página rola, ou sempre com bordered', () => {
    const root = header({ position: 'fixed' })
    const bar = () => root.querySelector(':scope > div')!
    expect(root.classList).toContain('fixed')
    expect(bar().classList).toContain('border-transparent')
    scrollTo(120)
    expect(root.getAttribute('data-scrolled')).toBe('true')
    expect(bar().classList).toContain('border-border')
    expect(header({ bordered: true }).querySelector(':scope > div')!.classList).toContain('border-border')
    expect(header({ material: 'frosted' }).querySelector(':scope > div')!.classList).toContain('border-border')
  })

  it('as ações vão na barra e no fim do painel', () => {
    const root = header({ actions: <button className="cta">Fale conosco</button> })
    expect(root.querySelectorAll('.cta')).toHaveLength(2)
    expect(root.querySelector('[data-panel] .cta')).not.toBeNull()
  })

  it('a faixa de cima fica na mesma superfície, só no computador; o painel recebe o conteúdo extra', () => {
    const root = header({ material: 'frosted', top: <span className="info">contato@example.com</span>, panel: <a className="extra" href="#">EN</a> })
    const top = root.querySelector('[data-top]')!
    expect(top.querySelector('.info')).not.toBeNull()
    expect([...top.classList]).toEqual(expect.arrayContaining(['hidden', 'lg:block']))
    // Um vidro só para a faixa e a barra: o desfoque não se repete
    expect(top.closest('.material-frosted')).toBe(root.querySelector(':scope > div'))
    expect(root.querySelector('[data-panel] .extra')).not.toBeNull()
    expect(header().querySelector('[data-top]')).toBeNull()
  })

  it('surfaceClassName põe o fundo da marca na barra e no painel do menu', () => {
    const root = header({ surfaceClassName: 'woven' })
    expect(root.querySelector(':scope > div')!.classList).toContain('woven')
    expect(root.querySelector('[data-panel]')!.classList).toContain('woven')
  })
})
