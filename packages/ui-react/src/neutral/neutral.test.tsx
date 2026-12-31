// A casca sem marca: cada lugar (logotipo, rodapé, assinatura) só existe quando o projeto o preenche.
import { beforeEach, describe, expect, it } from 'vitest'
import { act, fireEvent, render } from '@testing-library/react'
import type { ReactNode } from 'react'
import * as root from '.'
import * as shell from './shell'
import * as published from '../index'
import { menu } from '../shell/examples'

beforeEach(() => localStorage.clear())
type Props = Partial<React.ComponentProps<typeof published.AppLayout>>
const layout = (Component: React.ComponentType<React.ComponentProps<typeof published.AppLayout>>, props: Props = {}) => render(<Component title="Projetos" {...props}>Conteúdo</Component>).container
const home = (container: Element) => [...container.querySelectorAll('header a')].filter((link) => link.textContent!.includes('Ir para o início'))
const NOTHING: [string, ReactNode][] = [['nada', undefined], ['false', false], ['texto vazio', ' '], ['lista vazia', []], ['fragmento vazio', <>{null}</>]]

describe('entrada neutra', () => {
  it('não tem os componentes de marca nem o crédito', () => {
    expect(Object.keys({ ...root, ...shell }).filter((name) => /syntel|brain/i.test(name))).toEqual([])
    // @ts-expect-error a casca neutra não conhece o crédito
    render(<shell.AppLayout title="Projetos" credit="exemplo" />)
    expect(document.querySelector('footer')).toBeNull()
  })
  it('o caminho principal não traz a casca, a animação nem o vídeo: têm entrada própria', () => {
    expect(['AppLayout', 'MotionPlayer', 'VideoPreview', 'BusinessHoursField'].filter((name) => name in root)).toEqual([])
    expect(Object.keys(root).filter((name) => !(name in published))).toEqual([])
  })
})

describe('casca neutra', () => {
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

describe('sugestões de cor', () => {
  const first = async (Picker: typeof root.ColorPicker) => {
    const { container, unmount } = render(<Picker value="" onValueChange={() => {}} />)
    await act(async () => { fireEvent.click(container.querySelector('button')!) })
    const labels = [...document.body.querySelectorAll('[role="group"] button')].map((button) => button.outerHTML)
    unmount()
    return [labels.length, /960018/i.test(labels[0])]
  }
  it('o carmim só vem na entrada publicada', async () => {
    expect([await first(root.ColorPicker), await first(published.ColorPicker)]).toEqual([[9, false], [10, true]])
  })
})

describe('casca publicada: o contrato de antes', () => {
  it('guarda o lugar do logotipo e do rodapé, e o crédito vem com o nome do projeto', () => {
    const empty = layout(published.AppLayout, { menu: menu() })
    expect(home(empty)).toHaveLength(1)
    expect(empty.querySelector('main')!.className).toContain('pb-10')
    const credit = layout(published.AppLayout, { credit: 'exemplo' }).querySelector('footer a')!
    expect(credit.getAttribute('href')).toMatch(/utm_source=exemplo.*utm_campaign=rodape|utm_campaign=rodape.*utm_source=exemplo/)
    expect(home(render(<published.AppHeader title="Projetos" />).container)).toHaveLength(1)
  })
  it('aceita a assinatura do projeto no lugar do crédito', () => {
    const footer = layout(published.AppLayout, { credit: 'exemplo', brand: 'Acme' }).querySelector('footer')!
    expect([footer.textContent, footer.querySelector('a')]).toEqual(['Acme', null])
  })
})
