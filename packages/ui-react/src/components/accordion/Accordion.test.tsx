import { act } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '.'

type Props = Omit<Parameters<typeof Accordion>[0], 'children'>

const Faq = (props: Props) => (
  <Accordion collapsible {...props}>
    {['a', 'b', 'c'].map((value) => (
      <AccordionItem key={value} value={value} disabled={value === 'c'}>
        <AccordionTrigger>{`Pergunta ${value}`}</AccordionTrigger>
        <AccordionContent>{`Resposta ${value}`}</AccordionContent>
      </AccordionItem>
    ))}
  </Accordion>
)

const trigger = (value: string) => screen.getByRole('button', { name: `Pergunta ${value}` })
const opened = () => ['a', 'b', 'c'].filter((value) => trigger(value).getAttribute('aria-expanded') === 'true')
const click = (value: string) => act(async () => trigger(value).click())

describe('Accordion', () => {
  afterEach(() => { document.body.innerHTML = '' })

  it('abre e fecha com o mouse, uma por vez', async () => {
    const onValueChange = vi.fn()
    render(<Faq onValueChange={onValueChange} />)
    await userEvent.click(trigger('a'))
    expect(opened()).toEqual(['a'])
    await userEvent.click(trigger('b'))
    expect(opened()).toEqual(['b'])
    await userEvent.click(trigger('b'))
    expect(opened()).toEqual([])
    expect(onValueChange.mock.calls).toEqual([[['a']], [['b']], [[]]])
  })

  it('abre com o clique que chega sem foco', async () => {
    render(<Faq />)
    await click('a')
    expect(opened()).toEqual(['a'])
    await click('b')
    expect(opened()).toEqual(['b'])
    await click('b')
    expect(opened()).toEqual([])
  })

  it('abre quando o botão já tinha o foco antes de o JavaScript carregar', async () => {
    const container = document.body.appendChild(document.createElement('div'))
    container.innerHTML = renderToString(<Faq />)
    trigger('a').focus()
    await act(async () => { hydrateRoot(container, <Faq />) })
    expect(document.activeElement).toBe(trigger('a'))
    await click('a')
    expect(opened()).toEqual(['a'])
  })

  it('anda com as setas a partir do botão focado antes de o JavaScript carregar', async () => {
    const container = document.body.appendChild(document.createElement('div'))
    container.innerHTML = renderToString(<Faq />)
    trigger('a').focus()
    await act(async () => { hydrateRoot(container, <Faq />) })
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(trigger('b'))
  })

  it('abre com Enter e espaço, e as setas seguem o último clique', async () => {
    render(<Faq />)
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    expect(opened()).toEqual(['a'])
    await userEvent.keyboard(' ')
    expect(opened()).toEqual([])
    await click('b')
    expect(document.activeElement).toBe(trigger('b'))
    await userEvent.keyboard('{ArrowUp}')
    expect(document.activeElement).toBe(trigger('a'))
  })

  it('sem collapsible, a aberta não fecha; com multiple, várias ficam abertas', async () => {
    const { unmount } = render(<Faq collapsible={false} defaultValue={['a']} />)
    await click('a')
    expect(opened()).toEqual(['a'])
    unmount()
    render(<Faq multiple />)
    await click('a')
    await click('b')
    expect(opened()).toEqual(['a', 'b'])
  })

  it('a desativada não abre, e quem controla o valor decide', async () => {
    const onValueChange = vi.fn()
    render(<Faq value={['b']} onValueChange={onValueChange} />)
    await click('c')
    expect(onValueChange).not.toHaveBeenCalled()
    await click('a')
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(['a'])
    expect(opened()).toEqual(['b'])
  })
})
