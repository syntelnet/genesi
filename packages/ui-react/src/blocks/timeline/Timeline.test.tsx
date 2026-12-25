import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { Timeline } from '.'

const items = [
  { key: 'a', title: 'Coordenadora', subtitle: 'Acme Co.', place: 'São Paulo, SP', period: '2023 – atual', current: true, body: ['Primeiro.', 'Segundo.'], tags: ['Produto'] },
  { key: 'b', title: 'Analista', period: '2020 – 2023', href: '#analista' },
]
const paragraphs = (root: ParentNode, text: string) => [...root.querySelectorAll('p')].filter((p) => p.textContent === text)

describe('Timeline', () => {
  it('lista os itens em ordem, com o título no nível pedido', () => {
    const { container } = render(<Timeline items={items} label="Experiência" headingLevel={4} />)
    expect(container.querySelector('ol')!.getAttribute('aria-label')).toBe('Experiência')
    expect(container.querySelectorAll('ol > li')).toHaveLength(2)
    expect([...container.querySelectorAll('h4')].map((h) => h.textContent)).toEqual(['Coordenadora', 'Analista'])
  })

  it('mostra onde, os parágrafos, as etiquetas e o link do título', () => {
    const { container } = render(<Timeline items={items} />)
    const first = container.querySelectorAll('ol > li')[0]
    expect(first.textContent).toContain('Acme Co. · São Paulo, SP')
    expect([...first.querySelectorAll('p')].map((p) => p.textContent)).toEqual(expect.arrayContaining(['Primeiro.', 'Segundo.']))
    expect(first.querySelector('ul')!.textContent).toBe('Produto')
    expect(container.querySelector('h3 a')!.getAttribute('href')).toBe('#analista')
  })

  it('marca cheia só no que ainda acontece', () => {
    const markers = render(<Timeline items={items} />).container.querySelectorAll('span[aria-hidden="true"].absolute')
    expect(markers[0].classList).toContain('bg-primary')
    expect(markers[1].classList).not.toContain('bg-primary')
  })

  it('split: o período ao lado e acima do título, um escondido de cada vez; stacked: só acima', () => {
    const periods = paragraphs(render(<Timeline items={[items[1]]} />).container, '2020 – 2023')
    expect(periods).toHaveLength(2)
    expect(periods[0].parentElement!.className).toMatch(/hidden.*md:block.*print:block/)
    expect(periods[1].parentElement!.className).toMatch(/md:hidden.*print:hidden/)

    const only = paragraphs(render(<Timeline items={[items[1]]} layout="stacked" />).container, '2020 – 2023')
    expect(only).toHaveLength(1)
    expect(only[0].parentElement!.className).not.toMatch(/md:hidden|print:hidden/)
  })

  it('side troca o período nos dois lugares; meta fica ao lado do título', () => {
    const { container } = render(<Timeline items={[items[0]]} side={(item) => <strong>{`Cargo ${item.key}`}</strong>} meta={(item) => <span className="local">{item.place}</span>} />)
    expect([...container.querySelectorAll('strong')].map((element) => element.textContent)).toEqual(['Cargo a', 'Cargo a'])
    expect(container.textContent).not.toContain('2023 – atual')
    expect(container.querySelector('h3')!.parentElement!.querySelector('.local')!.textContent).toBe('São Paulo, SP')
  })

  it('sm: densidade de documento, com espaços menores, texto de 12 px e etiquetas pequenas', () => {
    const md = render(<Timeline items={[items[0]]} />).container
    const sm = render(<Timeline items={[items[0]]} size="sm" />).container
    expect(md.querySelector('h3')!.classList).toContain('text-lg')
    expect(sm.querySelector('h3')!.classList).toContain('text-base')
    expect(sm.querySelector('h3')!.closest('.border-l')!.className).toMatch(/pb-4 pl-4/)
    expect(paragraphs(sm, 'Primeiro.')[0].parentElement!.className).toContain('text-xs')
    expect(sm.querySelector('ul span')!.classList).toContain('min-h-5')
    expect(md.querySelector('ul span')!.classList).toContain('min-h-6')
  })

  it('cada item não se divide entre folhas na impressão', () => {
    for (const li of render(<Timeline items={items} />).container.querySelectorAll('ol > li')) expect(li.classList).toContain('break-inside-avoid')
  })

  it('body troca o texto', () => {
    const { container } = render(<Timeline items={[items[0]]} body={(item) => <em>{item.key}</em>} />)
    expect(container.querySelector('em')!.textContent).toBe('a')
    expect(container.textContent).not.toContain('Primeiro.')
  })
})
