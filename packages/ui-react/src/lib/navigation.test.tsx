import { describe, expect, it, vi } from 'vitest'
import { render, renderHook } from '@testing-library/react'
import { configureNavigation, useNavigation, type LinkProps } from './navigation'
import { TextLink } from '../components/text-link'
import { Breadcrumb } from '../components/breadcrumb'
import { Card } from '../components/card'
import { FormActions } from '../blocks/form-actions'

// Link do "roteador" do projeto: marca o elemento para o teste saber quem desenhou
const AppLink = ({ href, children }: LinkProps) => <a href={href} data-app-link="">{children}</a>
const appLink = (element: React.ReactElement) => render(element).container.querySelector('[data-app-link]')

// A configuração vale para o app inteiro: os testes seguem a ordem em que um projeto a usaria
describe('configureNavigation', () => {
  it('sem configuração, link comum do navegador', () => {
    const link = render(<TextLink href="/clientes">Clientes</TextLink>).container.querySelector('a')!
    expect(link.getAttribute('href')).toBe('/clientes')
    expect(link.hasAttribute('data-app-link')).toBe(false)
  })

  it('com o link do projeto, os endereços internos passam por ele; externos, e-mail e âncora continuam <a>', () => {
    configureNavigation({ link: AppLink })
    expect(appLink(<TextLink href="/clientes">Clientes</TextLink>)!.getAttribute('href')).toBe('/clientes')
    expect(appLink(<TextLink href="https://syntel.net.br">Syntel</TextLink>)).toBeNull()
    expect(appLink(<TextLink href="mailto:contato@example.com">E-mail</TextLink>)).toBeNull()

    const crumbs = render(<Breadcrumb items={[{ label: 'Início', href: '/' }, { label: 'Clientes' }]} />).container
    expect([...crumbs.querySelectorAll('[data-app-link]')].map((link) => link.textContent)).toEqual(['Início'])

    expect(appLink(<Card href="/clientes/1">Cliente</Card>)!.getAttribute('href')).toBe('/clientes/1')
  })

  it('FormActions com alterações não salvas escuta a saída pelo app e pergunta antes; salvo, para de escutar', () => {
    const stop = vi.fn()
    const beforeLeave = vi.fn((_allow: () => boolean) => stop)
    configureNavigation({ beforeLeave })
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)

    const { rerender } = render(<FormActions dirty={false} />)
    expect(beforeLeave).not.toHaveBeenCalled()

    rerender(<FormActions dirty />)
    expect(beforeLeave).toHaveBeenCalledTimes(1)
    const allow = beforeLeave.mock.calls[0][0]
    expect(allow()).toBe(false)
    expect(confirm).toHaveBeenCalledWith('Há alterações não salvas. Sair mesmo assim?')

    rerender(<FormActions dirty={false} />)
    expect(stop).toHaveBeenCalledTimes(1)
  })

  it('visit é o do projeto', () => {
    const visit = vi.fn()
    configureNavigation({ visit })
    renderHook(() => useNavigation()).result.current.visit('/clientes/2')
    expect(visit).toHaveBeenCalledWith('/clientes/2')
  })
})
