// O que já está publicado e um projeto instalado espera encontrar. Descreve o que o componente faz hoje, inclusive o
// que se pretende mudar: uma mudança aqui é mudança pública, com changeset. A conferência completa, no navegador e
// com os pacotes instalados fora do repositório, está em reference/.
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import * as root from '../src'
import manifest from '../package.json'
import published from './published-surface.json'
import { Button } from '../src/components/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../src/components/dialog'
import { Input } from '../src/components/input'
import { FormField } from '../src/blocks/form-field'
import { AppLayout } from '../src/shell'

const mounted = []
const keep = (component, options) => {
  const wrapper = mount(component, { attachTo: document.body, ...options })
  mounted.push(wrapper)
  return wrapper
}
afterEach(() => mounted.splice(0).forEach((wrapper) => wrapper.unmount()))

describe('superfície publicada', () => {
  it('toda entrada do pacote continua no manifesto', () => {
    expect(published.exports.filter((key) => !(key in manifest.exports))).toEqual([])
  })
  it('todo nome da raiz continua exportado', () => {
    expect(published.root.filter((name) => !(name in root))).toEqual([])
  })
})

describe('Button', () => {
  it('em espera, avisa, não repete o clique e continua no alcance do foco (até a 0.6.0, era desligado)', async () => {
    let clicks = 0
    const button = keep(Button, { props: { loading: true, onClick: () => clicks++ }, slots: { default: 'Salvar' } })
    expect([button.attributes('aria-busy'), button.attributes('aria-disabled'), button.attributes('disabled')]).toEqual(['true', 'true', undefined])
    button.element.click()
    expect(clicks).toBe(0)
  })
  it('as-child passa a forma ao link, sem botão em volta', () => {
    const wrapper = keep(Button, { props: { asChild: true }, slots: { default: () => h('a', { href: '#x' }, 'Ir') } })
    expect(wrapper.find('button').exists()).toBe(false)
    expect(wrapper.find('a').classes()).toContain('bg-primary')
  })
})

describe('campo com erro', () => {
  const field = (props) => keep(FormField, { props: { label: 'Nome', id: 'nome', description: 'Como aparece', ...props }, slots: { default: ({ field }) => h(Input, field) } })
  it('o erro toma o lugar da ajuda e é lido junto do campo', async () => {
    const wrapper = field({ error: 'Informe o nome' })
    const input = wrapper.find('input')
    expect([input.attributes('aria-invalid'), input.attributes('aria-describedby')]).toEqual(['true', 'nome-help'])
    expect(wrapper.find('#nome-help').text()).toBe('Informe o nome')
    await wrapper.setProps({ error: '' })
    expect(input.attributes('aria-invalid')).toBeUndefined()
    expect(wrapper.find('#nome-help').text()).toBe('Como aparece')
  })
})

describe('Dialog', () => {
  const Page = defineComponent(() => {
    const open = ref(false)
    return () => h(Dialog, { open: open.value, 'onUpdate:open': (value) => (open.value = value) }, () => [
      h(DialogTrigger, { asChild: true }, () => h(Button, null, () => 'Editar')),
      h(DialogContent, { 'data-mark': '' }, () => h(DialogHeader, null, () => [h(DialogTitle, null, () => 'Editar pessoa'), h(DialogDescription, null, () => 'No perfil.')])),
    ])
  })
  const dialog = () => document.querySelector('[role="dialog"]')

  it('abre com nome e descrição, fecha com Esc e devolve o foco a quem abriu', async () => {
    const trigger = keep(Page).find('button').element
    trigger.focus()
    trigger.click()
    await flushPromises()
    expect(document.getElementById(dialog().getAttribute('aria-labelledby')).textContent).toBe('Editar pessoa')
    expect(document.getElementById(dialog().getAttribute('aria-describedby')).textContent).toBe('No perfil.')
    expect(dialog().contains(document.activeElement)).toBe(true)
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flushPromises()
    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(dialog()).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })
  it('lacuna conhecida: um atributo posto em DialogContent não chega à janela (no React, chega)', async () => {
    keep(Page).find('button').element.click()
    await flushPromises()
    expect(dialog().hasAttribute('data-mark')).toBe(false)
  })
})

describe('casca com o crédito', () => {
  it('leva ao site com a origem, em nova aba, com um símbolo para cada tema', () => {
    const link = keep(AppLayout, { props: { title: 'Projetos', credit: 'exemplo' } }).find('footer a')
    const url = new URL(link.attributes('href'))
    expect(Object.fromEntries(url.searchParams)).toEqual({ utm_source: 'exemplo', utm_medium: 'referral', utm_campaign: 'rodape' })
    expect([link.attributes('target'), link.attributes('rel')]).toEqual(['_blank', 'noopener noreferrer'])
    expect(link.findAll('img').map((image) => image.attributes('alt'))).toEqual(['', ''])
  })
})
