// A casca sem marca: cada lugar (logotipo, rodapé, assinatura) só existe quando o projeto o preenche.
import { beforeEach, describe, expect, it } from 'vitest'
import { act, fireEvent, render } from '@testing-library/react'
import type { ReactNode } from 'react'
import * as shell from '../src/shell'
import { menu } from '../src/shell/examples'

beforeEach(() => localStorage.clear())
type Props = Partial<React.ComponentProps<typeof shell.AppLayout>>
const layout = (Component: React.ComponentType<React.ComponentProps<typeof shell.AppLayout>>, props: Props = {}) => render(<Component title="Projetos" {...props}>Conteúdo</Component>).container
const home = (container: Element) => [...container.querySelectorAll('header a')].filter((link) => link.textContent!.includes('Ir para o início'))
const NOTHING: [string, ReactNode][] = [['nada', undefined], ['false', false], ['texto vazio', ' '], ['lista vazia', []], ['fragmento vazio', <>{null}</>]]

describe('casca do app', () => {
  it.each(NOTHING)('sem conteúdo (%s), sem rodapé, sem link vazio e sem o espaço deles', (_, node) => {
    const props = { logo: () => node, footer: node, brand: node }
    const container = layout(shell.AppLayout, { menu: menu(), ...props })
    expect(container.querySelector('footer')).toBeNull()
    expect(home(container)).toHaveLength(0)
    expect(container.querySelector('main')!.className).not.toContain('pb-10')
    expect(layout(shell.AppLayout, { flush: true, ...props }).querySelector('main > div')!.className).toContain('min-h-[calc(100dvh-5rem)]')
  })
  it('com só a assinatura ou só o rodapé, o rodapé aparece com o que veio', () => {
    for (const name of ['footer', 'brand']) {
      const container = layout(shell.AppLayout, { [name]: 'Acme' })
      expect(container.querySelector('footer')!.textContent).toBe('Acme')
      expect(container.querySelectorAll('footer > span')).toHaveLength(1)
      expect(container.querySelector('main')!.className).toContain('pb-10')
    }
  })
  it('o logotipo acompanha o menu minimizado e o link diz para onde leva', () => {
    const container = layout(shell.AppLayout, { menu: menu(), logo: (collapsed) => <b>{collapsed ? 'A' : 'Acme'}</b> })
    expect(home(container)[0].textContent).toBe('AcmeIr para o início')
    fireEvent.click(container.querySelector('aside > button')!)
    expect(home(container)[0].textContent).toBe('AIr para o início')
  })
  it('no celular, sem logotipo, o painel do menu mostra o próprio título', async () => {
    const open = async (props: Props) => {
      const { container, unmount } = render(<shell.AppLayout title="Projetos" menu={menu()} {...props} />)
      await act(async () => { fireEvent.click(container.querySelector('header button')!) })
      const dialog = document.body.querySelector('[role="dialog"]')!
      const title = document.getElementById(dialog.getAttribute('aria-labelledby')!)!
      const found = [title.classList.contains('sr-only'), dialog.textContent!.includes('Acme')]
      unmount()
      return found
    }
    expect(await open({})).toEqual([false, false])
    expect(await open({ logo: () => 'Acme' })).toEqual([true, true])
  })
  it('a tela de entrada, sem logotipo nem assinatura, não deixa caixa vazia', () => {
    const { container } = render(<shell.AuthLayout title="Entrar" logo={[]} brand=" " footer={<></>} />)
    expect(container.querySelector('footer')).toBeNull()
    expect(container.querySelector('h1')!.parentElement!.parentElement!.children).toHaveLength(1)
  })
})
