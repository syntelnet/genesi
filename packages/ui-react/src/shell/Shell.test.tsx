import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AccountMenu, AppLayout, AppMenu } from '.'
import { menu, organizations, user } from './examples'

beforeEach(() => localStorage.clear())

describe('AppMenu', () => {
  it('marca só o item ativo e abre o grupo dele', () => {
    const { container } = render(<AppMenu items={menu('Categorias')} />)
    expect([...container.querySelectorAll('[aria-current="page"]')].map((link) => link.textContent)).toEqual(['Categorias'])
    const groups = [...container.querySelectorAll('button[aria-expanded]')]
    expect(groups.map((button) => [button.textContent, button.getAttribute('aria-expanded')])).toEqual([['Cadastros', 'true'], ['Ajustes', 'false']])
  })

  it('o grupo abre e fecha, e a escolha fica no navegador', () => {
    const { container } = render(<AppMenu items={menu('Início')} />)
    const settings = container.querySelectorAll('button[aria-expanded]')[1]
    fireEvent.click(settings)
    expect(settings.getAttribute('aria-expanded')).toBe('true')
    expect(JSON.parse(localStorage.getItem('sidebar-groups')!)).toMatchObject({ settings: true })
  })

  it('minimizado, o nome do link continua para o leitor de tela e o grupo vira botão com o nome', () => {
    const { container } = render(<AppMenu items={menu('Início')} collapsed />)
    expect(container.querySelector('[aria-current="page"] .sr-only')!.textContent).toBe('Início')
    expect([...container.querySelectorAll('button[aria-label]')].map((button) => button.getAttribute('aria-label'))).toEqual(['Cadastros', 'Ajustes'])
  })
})

describe('AccountMenu', () => {
  const open = async (props: Partial<React.ComponentProps<typeof AccountMenu>>) => {
    const result = render(<AccountMenu user={user} {...props} />)
    await userEvent.click(result.getByRole('button'))
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
    return result
  }
  const panel = () => document.body.querySelector('[role="dialog"]')!

  it('sem foto, mostra as iniciais', () => {
    expect(render(<AccountMenu user={user} />).container.textContent).toContain('AS')
  })

  it('a busca só aparece com mais de searchFrom organizações e ignora acento e maiúscula', async () => {
    const first = await open({ switchTo: organizations.slice(0, 3) })
    // A chave do tema tem a caixa escondida dela; a busca é a outra
    const search = () => panel().querySelector('input:not([type=checkbox])')
    expect(search()).toBeNull()
    first.unmount()

    await open({ switchTo: organizations })
    fireEvent.change(search()!, { target: { value: 'LOGISTICA' } })
    const names = [...panel().querySelectorAll('li button')].map((button) => button.textContent!.trim())
    expect(names).toEqual(['Norte LogísticaParceira'])
  })

  it('avisa a troca de organização e o Sair', async () => {
    const onSwitch = vi.fn()
    const onLogout = vi.fn()
    await open({ switchTo: organizations.slice(0, 2), onSwitch, onLogout })
    fireEvent.click(panel().querySelector('li button')!)
    fireEvent.click([...panel().querySelectorAll('button')].find((button) => button.textContent!.includes('Sair'))!)
    expect(onSwitch.mock.calls[0][0]).toMatchObject({ name: 'Acme Norte' })
    expect(onLogout).toHaveBeenCalledOnce()
  })
})

describe('AppLayout', () => {
  const layout = (props: Partial<React.ComponentProps<typeof AppLayout>> = {}) => render(<AppLayout title="Projetos" {...props}><p>Conteúdo</p></AppLayout>).container

  it('sem caminho, leva ao início; com [], nenhum caminho', () => {
    expect(layout({ homeHref: '/painel' }).querySelector('nav[aria-label] a')!.getAttribute('href')).toBe('/painel')
    expect(layout({ breadcrumbs: [] }).querySelector('ol')).toBeNull()
  })

  it('o título da tela é o h1', () => {
    expect(layout().querySelector('h1')!.textContent).toBe('Projetos')
  })

  it('sem menu, não reserva o espaço do menu lateral', () => {
    expect(layout().querySelector('div')!.getAttribute('style')).toContain('--sidebar: 0px')
    expect(layout({ menu: menu() }).querySelector('div')!.getAttribute('style')).toContain('--sidebar: 16rem')
  })

  it('o crédito da Syntel só aparece com o nome do projeto', () => {
    expect(layout().querySelector('footer')).toBeNull()
    expect(layout({ credit: 'genesi' }).querySelector('footer a')).not.toBeNull()
  })
})
