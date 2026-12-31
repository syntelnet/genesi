// A casca sem marca: cada lugar (logotipo, rodapé, assinatura) só existe quando o projeto o preenche.
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { h } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import * as root from '.'
import * as shell from './shell.js'
import * as published from '../index.js'
import { menu } from '../shell/examples.js'

const mounted = []
const keep = (component, options) => { const wrapper = mount(component, { attachTo: document.body, ...options }); mounted.push(wrapper); return wrapper }
beforeEach(() => localStorage.clear())
afterEach(() => mounted.splice(0).forEach((wrapper) => wrapper.unmount()))
const layout = (component, props, slots) => keep(component, { props: { title: 'Projetos', ...props }, slots: { default: () => 'Conteúdo', ...slots } })
const home = (wrapper) => wrapper.findAll('header a').filter((link) => link.text().includes('Ir para o início'))
// O que um v-if falso, um texto vazio ou um slot repassado sem conteúdo deixa no lugar
const NOTHING = { 'nada': undefined, 'v-if falso': '<template v-if="false">x</template>', 'texto vazio': () => [' '], 'lista vazia': () => [] }

describe('entrada neutra', () => {
  it('não tem os componentes de marca nem o crédito', () => {
    expect(Object.keys({ ...root, ...shell }).filter((name) => /syntel|brain/i.test(name))).toEqual([])
    expect(Object.keys(shell.AppLayout.props)).not.toContain('credit')
  })
  it('o caminho principal não traz a casca, a animação nem o vídeo: têm entrada própria', () => {
    expect(['AppLayout', 'MotionPlayer', 'VideoPreview', 'BusinessHoursField'].filter((name) => name in root)).toEqual([])
    expect(Object.keys(root).filter((name) => !(name in published))).toEqual([])
  })
})

describe('casca neutra', () => {
  it.each(Object.entries(NOTHING))('sem conteúdo (%s), sem rodapé, sem link vazio e sem o espaço deles', (_, slot) => {
    const slots = slot ? { logo: slot, footer: slot, brand: slot } : {}
    const wrapper = layout(shell.AppLayout, { menu: menu() }, slots)
    expect(wrapper.find('footer').exists()).toBe(false)
    expect(home(wrapper)).toHaveLength(0)
    expect(wrapper.find('main').classes()).not.toContain('pb-10')
    expect(layout(shell.AppLayout, { flush: true }, slots).find('main > div').classes()).toContain('min-h-[calc(100dvh-5rem)]')
  })
  it('com só a assinatura ou só o rodapé, o rodapé aparece com o que veio', () => {
    for (const name of ['footer', 'brand']) {
      const wrapper = layout(shell.AppLayout, {}, { [name]: () => 'Acme' })
      expect(wrapper.find('footer').text()).toBe('Acme')
      expect(wrapper.findAll('footer > span')).toHaveLength(1)
      expect(wrapper.find('main').classes()).toContain('pb-10')
    }
  })
  it('o logotipo acompanha o menu minimizado e o link diz para onde leva', async () => {
    const wrapper = layout(shell.AppLayout, { menu: menu() }, { logo: ({ collapsed }) => h('b', collapsed ? 'A' : 'Acme') })
    expect(home(wrapper)[0].text()).toBe('AcmeIr para o início')
    await wrapper.find('aside > button').trigger('click')
    expect(home(wrapper)[0].text()).toBe('AIr para o início')
  })
  it('no celular, sem logotipo, o painel do menu mostra o próprio título', async () => {
    const open = async (slots) => {
      const wrapper = layout(shell.AppLayout, { menu: menu() }, slots)
      await wrapper.find('header button').trigger('click')
      await flushPromises()
      const dialog = document.body.querySelector('[role="dialog"]')
      const title = document.getElementById(dialog.getAttribute('aria-labelledby'))
      const found = [title.classList.contains('sr-only'), dialog.textContent.includes('Acme')]
      mounted.splice(0).forEach((item) => item.unmount())
      return found
    }
    expect(await open({})).toEqual([false, false])
    expect(await open({ logo: () => 'Acme' })).toEqual([true, true])
  })
  it('a tela de entrada, sem logotipo nem assinatura, não deixa caixa vazia', () => {
    const wrapper = keep(shell.AuthLayout, { props: { title: 'Entrar' }, slots: { logo: () => [], brand: () => [' '], footer: () => [] } })
    expect(wrapper.find('footer').exists()).toBe(false)
    expect(wrapper.find('h1').element.parentElement.parentElement.children).toHaveLength(1)
  })
})

describe('sugestões de cor', () => {
  const first = async (component) => {
    const wrapper = keep(component, { props: { modelValue: '' } })
    await wrapper.find('button').trigger('click')
    await flushPromises()
    const labels = [...document.body.querySelectorAll('[role="group"] button')].map((button) => button.getAttribute('aria-label') + button.outerHTML)
    mounted.splice(0).forEach((item) => item.unmount())
    return [labels.length, /960018/i.test(labels[0])]
  }
  it('o carmim só vem na entrada publicada', async () => {
    expect([await first(root.ColorPicker), await first(published.ColorPicker)]).toEqual([[9, false], [10, true]])
  })
})

describe('casca publicada: o contrato de antes', () => {
  it('guarda o lugar do logotipo e do rodapé, e o crédito vem com o nome do projeto', () => {
    const empty = layout(published.AppLayout, { menu: menu() })
    expect(home(empty)).toHaveLength(1)
    expect(empty.find('main').classes()).toContain('pb-10')
    const credit = layout(published.AppLayout, { credit: 'exemplo' }).find('footer a')
    expect(credit.attributes('href')).toMatch(/utm_source=exemplo.*utm_campaign=rodape|utm_campaign=rodape.*utm_source=exemplo/)
    expect(home(keep(published.AppHeader, { props: { title: 'Projetos' } }))).toHaveLength(1)
  })
  it('aceita a assinatura do projeto no lugar do crédito', () => {
    const footer = layout(published.AppLayout, { credit: 'exemplo' }, { brand: () => 'Acme' }).find('footer')
    expect([footer.text(), footer.find('a').exists()]).toEqual(['Acme', false])
  })
})
