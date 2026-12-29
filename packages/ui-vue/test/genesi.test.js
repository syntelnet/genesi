// Plugin genesi: textos e navegação presos ao app, com o português e o <a> como padrão.
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { genesi } from '../src/lib/genesi.js'
import { Pagination } from '../src/blocks/pagination'
import { FormActions } from '../src/blocks/form-actions'
import { TextLink } from '../src/components/text-link'

const pagination = { page: 2, last: 5, perPage: 10, total: 50 }

describe('genesi', () => {
  it('sem plugin, os textos são os do português', () => {
    const wrapper = mount(Pagination, { props: pagination })
    expect(wrapper.find('nav').attributes('aria-label')).toBe('Paginação')
    expect(wrapper.text()).toContain('11–20 de 50')
  })

  it('sem total, a paginação mostra as páginas e nenhum intervalo', () => {
    const wrapper = mount(Pagination, { props: { page: 2, last: 5 } })
    expect(wrapper.text()).not.toMatch(/–/)
    expect(wrapper.find('select').element.value).toBe('2')
  })

  it('messages troca só o que foi passado, também no texto com valor', () => {
    const plugin = genesi({ messages: { locale: 'en-US', pagination: { label: 'Pagination', of: (total) => `of ${total}` } } })
    const wrapper = mount(Pagination, { props: pagination, global: { plugins: [plugin] } })
    expect(wrapper.find('nav').attributes('aria-label')).toBe('Pagination')
    expect(wrapper.text()).toContain('11–20 of 50')
    expect(wrapper.find('[aria-label="Próxima página"]').exists()).toBe(true)
  })

  it('o padrão de uma propriedade vem dos textos, e a propriedade ainda manda', () => {
    const plugin = genesi({ messages: { formActions: { submit: 'Save changes' } } })
    expect(mount(FormActions, { props: { dirty: true }, global: { plugins: [plugin] } }).text()).toContain('Save changes')
    expect(mount(FormActions, { props: { dirty: true, submitLabel: 'Publicar' }, global: { plugins: [plugin] } }).text()).toContain('Publicar')
  })

  it('o link do roteador vale para o app que usou o plugin', () => {
    const AppLink = defineComponent({ props: { href: String }, setup: (props, { slots }) => () => h('a', { href: props.href, 'data-app': '' }, slots.default?.()) })
    const linked = mount(TextLink, { props: { href: '/empresas' }, slots: { default: 'Empresas' }, global: { plugins: [genesi({ link: AppLink })] } })
    expect(linked.find('[data-app]').exists()).toBe(true)
  })
})
