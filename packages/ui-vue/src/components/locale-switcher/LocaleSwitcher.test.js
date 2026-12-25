import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import LocaleSwitcher from './LocaleSwitcher.vue'

const locales = [
  { value: 'pt-BR', label: 'Português', short: 'PT' },
  { value: 'en', label: 'English', short: 'EN' },
]

const mounted = []
afterEach(() => mounted.splice(0).forEach((wrapper) => wrapper.unmount()))

async function open(props) {
  const wrapper = mount(LocaleSwitcher, { attachTo: document.body, props: { locales, ...props } })
  mounted.push(wrapper)
  const trigger = wrapper.find('button')
  await trigger.trigger('keydown', { key: 'Enter' })
  await new Promise((resolve) => setTimeout(resolve, 20))
  return { wrapper, trigger }
}

describe('LocaleSwitcher', () => {
  it('mostra o idioma atual escrito nele mesmo, e o nome lido diz o que o botão troca', () => {
    const wrapper = mount(LocaleSwitcher, { props: { locales, modelValue: 'en' } })
    const button = wrapper.find('button')
    expect(button.text()).toBe('Idioma: English')
    expect(button.find('.sr-only').text()).toBe('Idioma:')
    expect(button.find('[lang="en"]').text()).toBe('English')
    expect(button.classes()).toContain('print:hidden')
  })

  it('compact mostra a sigla; sem valor, vale o primeiro idioma', () => {
    const wrapper = mount(LocaleSwitcher, { props: { locales, compact: true } })
    const button = wrapper.find('button')
    expect(button.find('[aria-hidden="true"]:not(svg)').text()).toBe('PT')
    expect(button.findAll('.sr-only').map((span) => span.text()).join(' ')).toBe('Idioma: Português')
  })

  it('sem href, escolher avisa por v-model', async () => {
    const { wrapper } = await open({ modelValue: 'pt-BR' })
    const items = [...document.body.querySelectorAll('[role="menuitemradio"]')]
    expect(items.map((item) => item.getAttribute('lang'))).toEqual(['pt-BR', 'en'])
    expect(items[0].getAttribute('aria-checked')).toBe('true')
    items[1].click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['en'])
  })

  it('com href, cada idioma é um link com hreflang e o atual marcado', async () => {
    await open({ modelValue: 'en', locales: locales.map((locale) => ({ ...locale, href: `/${locale.value}` })) })
    const links = [...document.body.querySelectorAll('a[role="menuitem"]')]
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/pt-BR', '/en'])
    expect(links.map((link) => link.getAttribute('hreflang'))).toEqual(['pt-BR', 'en'])
    expect(links[1].getAttribute('aria-current')).toBe('page')
    expect(links[0].hasAttribute('aria-current')).toBe(false)
  })
})
