import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ContentSection from './ContentSection.vue'
import Hero from '../hero/Hero.vue'

describe('ContentSection', () => {
  it('é uma seção com nome vindo do título, no nível pedido', () => {
    const wrapper = mount(ContentSection, { props: { title: 'Como ajudamos', eyebrow: 'Método', headingLevel: 3 }, slots: { default: '<p>Conteúdo</p>' } })
    const title = wrapper.find('h3')
    expect(wrapper.element.tagName).toBe('SECTION')
    expect(wrapper.attributes('aria-labelledby')).toBe(title.attributes('id'))
    expect(wrapper.text()).toContain('Método')
  })

  it('a faixa cinza ajusta os campos, e o centro alinha a chamada para ação', () => {
    const wrapper = mount(ContentSection, { props: { title: 'Próximo passo', tone: 'layer', align: 'center' } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['bg-layer', 'on-layer']))
    expect(wrapper.find('header').classes()).toContain('text-center')
  })
})

describe('Hero', () => {
  it('tem o único h1 da página, com chamada, explicação e ações', () => {
    const wrapper = mount(Hero, {
      props: { title: 'Software sob medida', eyebrow: 'Engenharia', description: 'Do diagnóstico à produção.' },
      slots: { actions: '<button>Fale conosco</button>' },
    })
    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(wrapper.find('h1').text()).toBe('Software sob medida')
    expect(wrapper.text()).toContain('Do diagnóstico à produção.')
    expect(wrapper.find('button').exists()).toBe(true)
  })

  it('com mídia ao fundo, a mídia e a película ficam fora do leitor de tela', () => {
    const wrapper = mount(Hero, { props: { title: 'Biblioteca' }, slots: { background: '<img src="a.webp" alt="" />' } })
    expect(wrapper.findAll('[aria-hidden="true"]').length).toBeGreaterThanOrEqual(2)
    expect(wrapper.find('[aria-hidden="true"] img').exists()).toBe(true)
  })
})
