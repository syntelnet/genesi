// A casca sem marca: cada lugar (logotipo, rodapé, assinatura) só existe quando o projeto o preenche.
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { h } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import * as shell from '../src/shell'
import { menu } from '../src/shell/examples.js'

const mounted = []
const keep = (component, options) => { const wrapper = mount(component, { attachTo: document.body, ...options }); mounted.push(wrapper); return wrapper }
beforeEach(() => localStorage.clear())
afterEach(() => mounted.splice(0).forEach((wrapper) => wrapper.unmount()))
const layout = (component, props, slots) => keep(component, { props: { title: 'Projetos', ...props }, slots: { default: () => 'Conteúdo', ...slots } })
const home = (wrapper) => wrapper.findAll('header a').filter((link) => link.text().includes('Ir para o início'))
// O que um v-if falso, um texto vazio ou um slot repassado sem conteúdo deixa no lugar
const NOTHING = { 'nada': undefined, 'v-if falso': '<template v-if="false">x</template>', 'texto vazio': () => [' '], 'lista vazia': () => [] }

describe('casca do app', () => {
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
