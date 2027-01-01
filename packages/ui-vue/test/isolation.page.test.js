// O mesmo isolamento na página: dois apps lado a lado, idioma trocado com a tela aberta, e a tela do servidor assumida sem aviso
import { computed, createSSRApp, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { configureDates, formatDate } from '@syntelnet/core/date'
import { DatePicker } from '../src/components/date-picker'
import { IconPicker } from '../src/blocks/icon-picker'
import { useDates } from '../src/lib/dates.js'
import { genesi } from '../src/lib/genesi.js'

const NIGHT = '2026-12-31T02:00:00Z'
const When = { setup: () => { const dates = useDates(); return () => h('b', dates.formatDate(NIGHT)) } }
const mounted = []
const keep = (component, options) => { const wrapper = mount(component, { attachTo: document.body, ...options }); mounted.push(wrapper); return wrapper }
afterEach(() => { mounted.splice(0).forEach((wrapper) => wrapper.unmount()); configureDates({ locale: 'pt-BR', timeZone: 'America/Sao_Paulo' }); vi.useRealTimers() })

describe('dois apps na mesma página', () => {
  it('trocar o idioma e o fuso de um não muda o outro, e o campo de data acompanha o seu', async () => {
    const first = keep(When, { global: { plugins: [genesi()] } })
    const locale = ref('en-US')
    const timeZone = ref('UTC')
    const Screen = { render: () => h('div', { key: locale.value }, [h(When), h(DatePicker, { modelValue: '2027-03-05' })]) }
    const other = keep(Screen, { global: { plugins: [genesi({ timeZone, messages: computed(() => ({ locale: locale.value })) })] } })
    expect([first.text(), other.find('b').text(), other.find('input').element.value]).toEqual(['30/12/2026', '12/31/2026', '03/05/2027'])
    timeZone.value = 'America/Sao_Paulo'
    locale.value = 'de-DE'
    await nextTick()
    expect([first.text(), other.find('b').text(), other.find('input').element.value]).toEqual(['30/12/2026', '30.12.2026', '05.03.2027'])
    expect(formatDate(NIGHT)).toBe('30/12/2026')
  })
  it('cada um com a sua lista de ícones', async () => {
    const picker = (icons) => keep(IconPicker, { global: { plugins: [genesi({ icons })] } })
    const first = picker([{ icon: 'Rocket', name: 'foguete', tags: 'foguete' }])
    picker([{ icon: 'Banana', name: 'banana', tags: 'banana' }])
    await first.find('button').trigger('click')
    await vi.waitFor(() => expect([...document.querySelectorAll('ul[aria-label="Ícones"] button')].map((button) => button.getAttribute('aria-label'))).toEqual(['Rocket']), { timeout: 4000 })
  })
})

it('a tela do servidor é assumida no navegador sem diferença', async () => {
  const problems = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const build = () => createSSRApp(When).use(genesi({ timeZone: 'UTC', messages: { locale: 'en-US' } }))
  const host = document.body.appendChild(document.createElement('div'))
  host.innerHTML = await renderToString(build())
  const before = host.innerHTML
  const app = build()
  app.mount(host)
  expect([host.innerHTML, problems.mock.calls]).toEqual([before, []])
  app.unmount()
  host.remove()
})

it('a tela aberta passa da meia-noite: Hoje é o dia novo', async () => {
  vi.useFakeTimers({ now: new Date('2027-01-01T02:59:00Z'), toFake: ['Date'] })
  const wrapper = keep(DatePicker, { props: { modelValue: '' }, global: { plugins: [genesi()] } })
  await wrapper.find('button').trigger('click')
  await flushPromises()
  vi.setSystemTime(new Date('2027-01-01T03:01:00Z'))
  const today = [...document.body.querySelectorAll('button')].find((button) => button.textContent.trim() === 'Hoje')
  today.click()
  expect(wrapper.emitted('update:modelValue').at(-1)).toEqual(['2027-01-01'])
})
