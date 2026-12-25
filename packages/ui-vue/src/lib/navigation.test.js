import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { configureNavigation, useNavigation } from './navigation.js'
import { TextLink } from '../components/text-link'
import { Breadcrumb } from '../components/breadcrumb'
import { Card } from '../components/card'
import FormActions from '../blocks/form-actions/FormActions.vue'

// Link do "roteador" do projeto: marca o elemento para o teste saber quem desenhou
const AppLink = defineComponent({
  props: { href: { type: String, required: true } },
  setup: (props, { slots }) => () => h('a', { href: props.href, 'data-app-link': '' }, slots.default?.()),
})

// A configuração vale para o app inteiro: os testes seguem a ordem em que um projeto a usaria
describe('configureNavigation', () => {
  it('sem configuração, link comum do navegador', () => {
    const link = mount(TextLink, { props: { href: '/clientes' }, slots: { default: 'Clientes' } }).find('a')
    expect(link.attributes('href')).toBe('/clientes')
    expect(link.attributes('data-app-link')).toBeUndefined()
  })

  it('com o link do projeto, os endereços internos passam por ele; externos, e-mail e âncora continuam <a>', () => {
    configureNavigation({ link: AppLink })
    expect(mount(TextLink, { props: { href: '/clientes' }, slots: { default: 'Clientes' } }).find('[data-app-link]').attributes('href')).toBe('/clientes')
    expect(mount(TextLink, { props: { href: 'https://syntel.net.br' }, slots: { default: 'Syntel' } }).find('[data-app-link]').exists()).toBe(false)
    expect(mount(TextLink, { props: { href: 'mailto:contato@example.com' }, slots: { default: 'E-mail' } }).find('[data-app-link]').exists()).toBe(false)

    const crumbs = mount(Breadcrumb, { props: { items: [{ label: 'Início', href: '/' }, { label: 'Clientes' }] } })
    expect(crumbs.findAll('[data-app-link]').map((a) => a.text())).toEqual(['Início'])

    expect(mount(Card, { props: { href: '/clientes/1' }, slots: { default: 'Cliente' } }).find('[data-app-link]').attributes('href')).toBe('/clientes/1')
  })

  it('FormActions com alterações não salvas escuta a saída pelo app e pergunta antes; salvo, para de escutar', async () => {
    const stop = vi.fn()
    const beforeLeave = vi.fn(() => stop)
    configureNavigation({ beforeLeave })
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)

    const wrapper = mount(FormActions, { props: { dirty: false } })
    expect(beforeLeave).not.toHaveBeenCalled()

    await wrapper.setProps({ dirty: true })
    expect(beforeLeave).toHaveBeenCalledTimes(1)
    const allow = beforeLeave.mock.calls[0][0]
    expect(allow()).toBe(false)
    expect(confirm).toHaveBeenCalledWith('Há alterações não salvas. Sair mesmo assim?')

    await wrapper.setProps({ dirty: false })
    await nextTick()
    expect(stop).toHaveBeenCalledTimes(1)
  })

  it('visit é o do projeto', () => {
    const visit = vi.fn()
    configureNavigation({ visit })
    useNavigation().visit('/clientes/2')
    expect(visit).toHaveBeenCalledWith('/clientes/2')
  })
})
