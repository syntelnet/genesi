import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SiteHeader from './SiteHeader.vue'

const items = [
  { label: 'Soluções', href: '/solucoes', current: true },
  { label: 'Cases', href: '/cases' },
  { label: 'Catálogo', href: '#catalogo' },
]
const mounted = []
const header = (props = {}, slots = {}) => {
  const wrapper = mount(SiteHeader, { attachTo: document.body, props: { items, ...props }, slots })
  mounted.push(wrapper)
  return wrapper
}
const scrollTo = async (y) => {
  window.scrollY = y
  document.documentElement.scrollTop = y
  window.dispatchEvent(new Event('scroll'))
  await nextTick()
}

afterEach(async () => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount())
  await scrollTo(0)
})

describe('SiteHeader', () => {
  it('lista os links na navegação com nome, e o atual leva aria-current', () => {
    const wrapper = header()
    const nav = wrapper.find('nav')
    expect(nav.attributes('aria-label')).toBe('Menu principal')
    const links = nav.findAll('a')
    expect(links.map((link) => link.text())).toEqual(['Soluções', 'Cases', 'Catálogo'])
    expect(links[0].attributes('aria-current')).toBe('page')
    expect(links[1].attributes('aria-current')).toBeUndefined()
  })

  it('o botão de menu abre e fecha o painel, dizendo o estado ao leitor de tela', async () => {
    const wrapper = header()
    const button = wrapper.find('button[aria-controls]')
    const panel = wrapper.find('[data-panel]')
    expect(button.attributes('aria-expanded')).toBe('false')
    expect(button.attributes('aria-label')).toBe('Abrir menu')
    expect(panel.attributes('id')).toBe(button.attributes('aria-controls'))
    expect(panel.isVisible()).toBe(false)

    await button.trigger('click')
    expect(button.attributes('aria-expanded')).toBe('true')
    expect(button.attributes('aria-label')).toBe('Fechar menu')
    expect(panel.isVisible()).toBe(true)
  })

  it('Esc fecha o painel e devolve o foco ao botão; escolher um link também fecha', async () => {
    const wrapper = header()
    const button = wrapper.find('button[aria-controls]')
    await button.trigger('click')
    await wrapper.find('[data-panel] a').trigger('keydown', { key: 'Escape' })
    await nextTick()
    expect(button.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(button.element)

    await button.trigger('click')
    await wrapper.findAll('[data-panel] a')[2].trigger('click')
    expect(button.attributes('aria-expanded')).toBe('false')
  })

  it('no vidro, a barra e o painel usam o material fosco; sólido, o fundo do tema', () => {
    const glass = header({ material: 'frosted' })
    expect(glass.attributes('data-material')).toBe('frosted')
    expect(glass.findAll('.material-frosted')).toHaveLength(2)
    const solid = header()
    expect(solid.findAll('.material-frosted')).toHaveLength(0)
    expect(solid.find('.bg-background').exists()).toBe(true)
  })

  it('a linha de baixo aparece quando a página rola, ou sempre com bordered', async () => {
    const wrapper = header({ position: 'fixed' })
    const bar = () => wrapper.find('header > div')
    expect(wrapper.classes()).toContain('fixed')
    expect(bar().classes()).toContain('border-transparent')
    await scrollTo(120)
    expect(wrapper.attributes('data-scrolled')).toBe('true')
    expect(bar().classes()).toContain('border-border')
    expect(header({ bordered: true }).find('header > div').classes()).toContain('border-border')
    expect(header({ material: 'frosted' }).find('header > div').classes()).toContain('border-border')
  })

  it('as ações vão na barra e no fim do painel', () => {
    const wrapper = header({}, { actions: '<button class="cta">Fale conosco</button>' })
    expect(wrapper.findAll('.cta')).toHaveLength(2)
    expect(wrapper.find('[data-panel] .cta').exists()).toBe(true)
  })

  it('a faixa de cima fica na mesma superfície, só no computador; o painel recebe o conteúdo extra', () => {
    const wrapper = header({ material: 'frosted' }, { top: '<span class="info">contato@example.com</span>', panel: '<a class="extra" href="#">EN</a>' })
    const top = wrapper.find('[data-top]')
    expect(top.find('.info').exists()).toBe(true)
    expect(top.classes()).toEqual(expect.arrayContaining(['hidden', 'lg:block']))
    // Um vidro só para a faixa e a barra: o desfoque não se repete
    expect(top.element.closest('.material-frosted')).toBe(wrapper.find('header > div').element)
    expect(wrapper.find('[data-panel] .extra').exists()).toBe(true)
    expect(header().find('[data-top]').exists()).toBe(false)
  })

  it('surfaceClass põe o fundo da marca na barra e no painel do menu', () => {
    const wrapper = header({ surfaceClass: 'woven' })
    expect(wrapper.find('header > div').classes()).toContain('woven')
    expect(wrapper.find('[data-panel]').classes()).toContain('woven')
  })
})
