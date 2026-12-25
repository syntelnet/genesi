import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { AccountMenu, AppLayout, AppMenu } from '.'
import { menu, organizations, user } from './examples.js'

const mounted = []
const keep = (wrapper) => (mounted.push(wrapper), wrapper)
beforeEach(() => localStorage.clear())
afterEach(() => mounted.splice(0).forEach((wrapper) => wrapper.unmount()))

describe('AppMenu', () => {
  it('marca só o item ativo e abre o grupo dele', () => {
    const wrapper = keep(mount(AppMenu, { props: { items: menu('Categorias') } }))
    expect(wrapper.findAll('[aria-current="page"]').map((link) => link.text())).toEqual(['Categorias'])
    const groups = wrapper.findAll('button[aria-expanded]')
    expect(groups.map((button) => [button.text(), button.attributes('aria-expanded')])).toEqual([['Cadastros', 'true'], ['Ajustes', 'false']])
  })

  it('o grupo abre e fecha, e a escolha fica no navegador', async () => {
    const wrapper = keep(mount(AppMenu, { props: { items: menu('Início') } }))
    const settings = wrapper.findAll('button[aria-expanded]')[1]
    await settings.trigger('click')
    expect(settings.attributes('aria-expanded')).toBe('true')
    expect(JSON.parse(localStorage.getItem('sidebar-groups'))).toMatchObject({ settings: true })
  })

  it('minimizado, o nome do link continua para o leitor de tela e o grupo vira botão com o nome', () => {
    const wrapper = keep(mount(AppMenu, { props: { items: menu('Início'), collapsed: true } }))
    expect(wrapper.find('[aria-current="page"] .sr-only').text()).toBe('Início')
    expect(wrapper.findAll('button[aria-label]').map((button) => button.attributes('aria-label'))).toEqual(['Cadastros', 'Ajustes'])
  })
})

describe('AccountMenu', () => {
  const open = async (props) => {
    const wrapper = keep(mount(AccountMenu, { attachTo: document.body, props: { user, ...props } }))
    await wrapper.find('button').trigger('click')
    await flushPromises()
    return wrapper
  }
  const panel = () => document.body.querySelector('[role="dialog"]')

  it('sem foto, mostra as iniciais', () => {
    const wrapper = keep(mount(AccountMenu, { props: { user } }))
    expect(wrapper.text()).toContain('AS')
  })

  it('a busca só aparece com mais de searchFrom organizações e ignora acento e maiúscula', async () => {
    await open({ switchTo: organizations.slice(0, 3) })
    expect(panel().querySelector('input')).toBeNull()
    mounted.splice(0).forEach((wrapper) => wrapper.unmount())

    await open({ switchTo: organizations })
    const input = panel().querySelector('input')
    input.value = 'LOGISTICA'
    input.dispatchEvent(new Event('input'))
    await flushPromises()
    const names = [...panel().querySelectorAll('li button')].map((button) => button.textContent.trim())
    expect(names).toEqual(['Norte LogísticaParceira'])
  })

  it('avisa a troca de organização e o Sair', async () => {
    const wrapper = await open({ switchTo: organizations.slice(0, 2) })
    panel().querySelector('li button').click()
    ;[...panel().querySelectorAll('button')].find((button) => button.textContent.includes('Sair')).click()
    expect(wrapper.emitted('switch')[0][0]).toMatchObject({ name: 'Acme Norte' })
    expect(wrapper.emitted('logout')).toHaveLength(1)
  })
})

describe('AppLayout', () => {
  const layout = (props = {}) => keep(mount(AppLayout, { props: { title: 'Projetos', ...props }, slots: { default: '<p>Conteúdo</p>' } }))

  it('sem caminho, leva ao início; com [], nenhum caminho', () => {
    expect(layout({ homeHref: '/painel' }).find('nav[aria-label] a').attributes('href')).toBe('/painel')
    expect(layout({ breadcrumbs: [] }).find('ol').exists()).toBe(false)
  })

  it('o título da tela é o h1', () => {
    expect(layout().find('h1').text()).toBe('Projetos')
  })

  it('sem menu, não reserva o espaço do menu lateral', () => {
    expect(layout().find('div').attributes('style')).toContain('--sidebar: 0px')
    expect(layout({ menu: menu() }).find('div').attributes('style')).toContain('--sidebar: 16rem')
  })

  it('o crédito da Syntel só aparece com o nome do projeto', () => {
    expect(layout().find('footer').exists()).toBe(false)
    expect(layout({ credit: 'genesi' }).find('footer a').exists()).toBe(true)
  })
})
