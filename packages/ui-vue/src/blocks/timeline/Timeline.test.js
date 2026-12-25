import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import Timeline from './Timeline.vue'

const items = [
  { key: 'a', title: 'Coordenadora', subtitle: 'Acme Co.', place: 'São Paulo, SP', period: '2023 – atual', current: true, body: ['Primeiro.', 'Segundo.'], tags: ['Produto'] },
  { key: 'b', title: 'Analista', period: '2020 – 2023', href: '#analista' },
]

describe('Timeline', () => {
  it('lista os itens em ordem, com o título no nível pedido', () => {
    const wrapper = mount(Timeline, { props: { items, label: 'Experiência', headingLevel: 4 } })
    expect(wrapper.find('ol').attributes('aria-label')).toBe('Experiência')
    expect(wrapper.findAll('ol > li')).toHaveLength(2)
    expect(wrapper.findAll('h4').map((h) => h.text())).toEqual(['Coordenadora', 'Analista'])
  })

  it('mostra onde, os parágrafos, as etiquetas e o link do título', () => {
    const wrapper = mount(Timeline, { props: { items } })
    const first = wrapper.findAll('ol > li')[0]
    expect(first.text()).toContain('Acme Co. · São Paulo, SP')
    expect(first.findAll('p').map((p) => p.text())).toEqual(expect.arrayContaining(['Primeiro.', 'Segundo.']))
    expect(first.find('ul').text()).toBe('Produto')
    expect(wrapper.find('h3 a').attributes('href')).toBe('#analista')
  })

  it('marca cheia só no que ainda acontece', () => {
    const wrapper = mount(Timeline, { props: { items } })
    const markers = wrapper.findAll('span[aria-hidden="true"].absolute')
    expect(markers[0].classes()).toContain('bg-primary')
    expect(markers[1].classes()).not.toContain('bg-primary')
  })

  it('split: o período ao lado e acima do título, um escondido de cada vez; stacked: só acima', () => {
    const split = mount(Timeline, { props: { items: [items[1]] } })
    const periods = split.findAll('p').filter((p) => p.text() === '2020 – 2023')
    expect(periods).toHaveLength(2)
    expect(periods[0].element.parentElement.className).toMatch(/hidden.*md:block.*print:block/)
    expect(periods[1].element.parentElement.className).toMatch(/md:hidden.*print:hidden/)

    const stacked = mount(Timeline, { props: { items: [items[1]], layout: 'stacked' } })
    const only = stacked.findAll('p').filter((p) => p.text() === '2020 – 2023')
    expect(only).toHaveLength(1)
    expect(only[0].element.parentElement.className).not.toMatch(/md:hidden|print:hidden/)
  })

  it('slot side troca o período nos dois lugares; slot meta fica ao lado do título', () => {
    const wrapper = mount(Timeline, {
      props: { items: [items[0]] },
      slots: {
        side: '<template #side="{ item }"><strong>Cargo {{ item.key }}</strong></template>',
        meta: '<template #meta="{ item }"><span class="local">{{ item.place }}</span></template>',
      },
    })
    expect(wrapper.findAll('strong').map((el) => el.text())).toEqual(['Cargo a', 'Cargo a'])
    expect(wrapper.text()).not.toContain('2023 – atual')
    expect(wrapper.find('h3').element.parentElement.querySelector('.local').textContent).toBe('São Paulo, SP')
  })

  it('sm: densidade de documento, com espaços menores, texto de 12 px e etiquetas pequenas', () => {
    const md = mount(Timeline, { props: { items: [items[0]] } })
    const sm = mount(Timeline, { props: { items: [items[0]], size: 'sm' } })
    expect(md.find('h3').classes()).toContain('text-lg')
    expect(sm.find('h3').classes()).toContain('text-base')
    expect(sm.find('h3').element.closest('.border-l').className).toMatch(/pb-4 pl-4/)
    expect(sm.findAll('p').find((p) => p.text() === 'Primeiro.').element.parentElement.className).toContain('text-xs')
    expect(sm.find('ul span').classes()).toContain('min-h-5')
    expect(md.find('ul span').classes()).toContain('min-h-6')
  })

  it('cada item não se divide entre folhas na impressão', () => {
    const wrapper = mount(Timeline, { props: { items } })
    for (const li of wrapper.findAll('ol > li')) expect(li.classes()).toContain('break-inside-avoid')
  })

  it('slot body troca o texto', () => {
    const wrapper = mount(Timeline, { props: { items: [items[0]] }, slots: { body: '<template #body="{ item }"><em>{{ item.key }}</em></template>' } })
    expect(wrapper.find('em').text()).toBe('a')
    expect(wrapper.text()).not.toContain('Primeiro.')
  })
})
