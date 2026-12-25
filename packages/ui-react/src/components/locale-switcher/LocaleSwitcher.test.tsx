import { describe, expect, it, vi } from 'vitest'
import { act, render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LocaleSwitcher } from '.'

const locales = [
  { value: 'pt-BR', label: 'Português', short: 'PT' },
  { value: 'en', label: 'English', short: 'EN' },
]

async function open(props: Partial<React.ComponentProps<typeof LocaleSwitcher>>) {
  const result = render(<LocaleSwitcher locales={locales} {...props} />)
  await userEvent.click(result.getByRole('button'))
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)))
  return result
}

describe('LocaleSwitcher', () => {
  it('mostra o idioma atual escrito nele mesmo, e o nome lido diz o que o botão troca', () => {
    const button = render(<LocaleSwitcher locales={locales} value="en" />).getByRole('button')
    expect(button.textContent).toBe('Idioma: English')
    expect(button.querySelector('.sr-only')!.textContent!.trim()).toBe('Idioma:')
    expect(button.querySelector('[lang="en"]')!.textContent).toBe('English')
    expect(button.className).toContain('print:hidden')
  })

  it('compact mostra a sigla; sem valor, vale o primeiro idioma', () => {
    const button = render(<LocaleSwitcher locales={locales} compact />).getByRole('button')
    expect(button.querySelector('[aria-hidden="true"]:not(svg)')!.textContent).toBe('PT')
    expect([...button.querySelectorAll('.sr-only')].map((span) => span.textContent!.trim()).join(' ')).toBe('Idioma: Português')
  })

  it('sem href, escolher avisa por onValueChange', async () => {
    const onValueChange = vi.fn()
    await open({ value: 'pt-BR', onValueChange })
    const items = [...document.body.querySelectorAll('[role="menuitemradio"]')] as HTMLElement[]
    expect(items.map((item) => item.getAttribute('lang'))).toEqual(['pt-BR', 'en'])
    expect(items[0].getAttribute('aria-checked')).toBe('true')
    await userEvent.click(items[1])
    expect(onValueChange.mock.calls[0]).toEqual(['en'])
  })

  it('com href, cada idioma é um link com hreflang e o atual marcado', async () => {
    await open({ value: 'en', locales: locales.map((locale) => ({ ...locale, href: `/${locale.value}` })) })
    const links = [...document.body.querySelectorAll('a[role="menuitem"]')]
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/pt-BR', '/en'])
    expect(links.map((link) => link.getAttribute('hreflang'))).toEqual(['pt-BR', 'en'])
    expect(links[1].getAttribute('aria-current')).toBe('page')
    expect(links[0].hasAttribute('aria-current')).toBe(false)
  })
})
