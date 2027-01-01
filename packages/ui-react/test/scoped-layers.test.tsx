// Tudo o que abre fora do lugar (portal) leva a identidade, o modo e a densidade de onde foi aberto. Os valores na tela, com o CSS do
// pacote, estão em experiments/behavior. A mesma lista vale no Vue: packages/ui-vue/test/scoped-layers.test.js
import { act, cleanup, render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState, type ReactNode } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { Combobox, Dialog, DialogContent, DialogScrollContent, DialogTitle, DialogTrigger, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger, Popover, PopoverContent, PopoverTrigger, Select, SelectContent, SelectItem, SelectTrigger, Sheet, SheetContent, SheetTitle, Stepper, Toggletip, Tooltip, TooltipContent, TooltipTrigger } from '../src'
import { DatePicker } from '../src/components/date-picker'
import { RichTextEditor } from '../src/components/rich-text-editor'
import { GenesiScope } from '../src/experimental'

const mar = { name: 'mar' }
const areia = { name: 'areia' }
const scopeOf = (node: Element | null | undefined) => {
  const { genesiScope, genesiMode, genesiDensity } = node?.closest<HTMLElement>('[data-genesi-scope]')?.dataset ?? {}
  return [genesiScope, genesiMode, genesiDensity].join('/')
}
const settle = () => act(async () => { await new Promise((done) => setTimeout(done, 30)) })
afterEach(cleanup)

const select = (open = true) => <Select value="a" open={open}><SelectTrigger aria-label="Estado" /><SelectContent><SelectItem value="a">Conteúdo</SelectItem></SelectContent></Select>
const LAYERS: Record<string, ReactNode> = {
  janela: <Dialog open><DialogContent><DialogTitle>Conteúdo</DialogTitle></DialogContent></Dialog>,
  'janela com rolagem': <Dialog open><DialogScrollContent><DialogTitle>Conteúdo</DialogTitle></DialogScrollContent></Dialog>,
  'painel lateral': <Sheet open><SheetContent><SheetTitle>Conteúdo</SheetTitle></SheetContent></Sheet>,
  lista: select(),
  menu: <DropdownMenu open><DropdownMenuTrigger>Ações</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>Conteúdo</DropdownMenuItem></DropdownMenuContent></DropdownMenu>,
  popover: <Popover open><PopoverTrigger>Ver</PopoverTrigger><PopoverContent>Conteúdo</PopoverContent></Popover>,
  dica: <Tooltip open><TooltipTrigger>Ver</TooltipTrigger><TooltipContent>Conteúdo</TooltipContent></Tooltip>,
}
/** O que abriu: o último elemento da página com o texto, que o acionador e o resto não têm */
const opened = (text = 'Conteúdo') => [...document.body.querySelectorAll('*')].filter((node) => node.textContent?.trim() === text && !node.closest('[aria-hidden=true]') && !node.matches('option, select')).at(-1)
const inside = (children: ReactNode) => render(<GenesiScope identity={mar} mode="light" density="comfortable"><GenesiScope identity={mar} mode="dark" density="compact">{children}</GenesiScope></GenesiScope>)

describe('identidade, modo e densidade', () => {
  it.each(Object.keys(LAYERS))('%s', async (name) => {
    inside(LAYERS[name])
    await settle()
    expect(scopeOf(opened())).toBe('mar/dark/compact')
  })
  it.each(Object.keys(LAYERS))('%s, sem escopo: nada em volta', async (name) => {
    render(LAYERS[name])
    await settle()
    expect(opened()).toBeTruthy()
    expect(document.querySelector('[data-genesi-scope]')).toBeNull()
  })
  it('submenu, calendário, busca e dica de toque, que abrem por outra peça', async () => {
    const { findByText, getByText } = inside(<DropdownMenu><DropdownMenuTrigger>Ações</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuSub><DropdownMenuSubTrigger>Mais</DropdownMenuSubTrigger><DropdownMenuSubContent><DropdownMenuItem>Conteúdo</DropdownMenuItem></DropdownMenuSubContent></DropdownMenuSub></DropdownMenuContent></DropdownMenu>)
    await userEvent.click(getByText('Ações'))
    await settle()
    await userEvent.keyboard('{ArrowDown}{ArrowRight}')
    expect(scopeOf(await findByText('Conteúdo'))).toBe('mar/dark/compact')
    cleanup()
    inside(<DatePicker aria-label="Data" value="2027-03-05" />)
    act(() => document.querySelector('button')!.click())
    await settle()
    expect(scopeOf(document.querySelector('[data-value="2027-03-05"]'))).toBe('mar/dark/compact')
    cleanup()
    inside(<Combobox aria-label="Cidade" options={[{ value: 'a', label: 'Conteúdo' }]} />)
    act(() => document.querySelector('button')!.click())
    await settle()
    expect(scopeOf(document.querySelector('[role=option]'))).toBe('mar/dark/compact')
    cleanup()
    inside(<Toggletip label="Ajuda">Conteúdo</Toggletip>)
    act(() => document.querySelector('button')!.click())
    await settle()
    expect(scopeOf(opened())).toBe('mar/dark/compact')
  })
})

describe('mais de uma camada', () => {
  it('fechada, não deixa nada na página; aberta dentro de uma janela, o leitor de tela a encontra', async () => {
    inside(<><Popover><PopoverTrigger>Ver</PopoverTrigger><PopoverContent>Conteúdo</PopoverContent></Popover><Dialog><DialogTrigger>Abrir</DialogTrigger><DialogContent><DialogTitle>Janela</DialogTitle><Select value="a"><SelectTrigger aria-label="Estado" /><SelectContent><SelectItem value="a">Conteúdo</SelectItem></SelectContent></Select></DialogContent></Dialog></>)
    await settle()
    const extra = () => document.body.querySelectorAll(':scope > [data-genesi-scope]').length
    expect(extra()).toBe(0)
    await userEvent.click(document.querySelector('button:last-of-type')!)
    await settle()
    expect(extra()).toBe(1)
    await userEvent.click(document.querySelector('[role=dialog] [aria-label=Estado]')!)
    await settle()
    expect([extra(), opened()?.closest('[aria-hidden=true]') ?? null]).toEqual([2, null])
    await userEvent.keyboard('{Escape}')
    await settle()
    await userEvent.keyboard('{Escape}')
    await settle()
    expect(extra()).toBe(0)
  })
  it('lista dentro da janela, e dois escopos irmãos abertos ao mesmo tempo', async () => {
    render(<>
      <GenesiScope identity={mar} mode="dark"><Dialog open modal={false}><DialogContent><DialogTitle>Mar</DialogTitle>{select()}</DialogContent></Dialog></GenesiScope>
      <GenesiScope identity={areia} mode="dark"><Popover open><PopoverTrigger>Ver</PopoverTrigger><PopoverContent>Areia</PopoverContent></Popover></GenesiScope>
      <GenesiScope identity={areia} mode="light" density="large"><Tooltip open><TooltipTrigger>Ver</TooltipTrigger><TooltipContent>Clara</TooltipContent></Tooltip></GenesiScope>
    </>)
    await settle()
    expect([opened('Mar'), opened(), opened('Areia'), opened('Clara')].map(scopeOf)).toEqual(['mar/dark/', 'mar/dark/', 'areia/dark/', 'areia/light/large'])
    expect(scopeOf(document.body)).toBe('//')
  })
  it('identidade, modo e densidade trocados com a camada aberta: muda no lugar, sem fechar', async () => {
    let change = (_: boolean) => {}
    const App = () => {
      const [on, setOn] = useState(false)
      change = setOn
      return <GenesiScope identity={on ? areia : mar} mode={on ? 'dark' : 'light'} density={on ? 'large' : 'compact'}><Popover open><PopoverTrigger>Ver</PopoverTrigger><PopoverContent>Conteúdo</PopoverContent></Popover></GenesiScope>
    }
    render(<App />)
    await settle()
    const node = opened()
    expect(scopeOf(node)).toBe('mar/light/compact')
    act(() => change(true))
    expect(scopeOf(node)).toBe('areia/dark/large')
    expect(node?.isConnected).toBe(true)
  })
})

describe('o que muda no escuro segue o escopo, e não a página', () => {
  const classes = (wrap: (children: ReactNode) => ReactNode) => {
    render(wrap(<><Stepper steps={['Um', 'Dois']} current={1} /><RichTextEditor aria-label="Texto" /></>))
    const found = [document.querySelector('.lucide-check')!.getAttribute('class')!, document.querySelector('.rich-text')!.className].map((text) => text.split(' ').filter((name) => /^(dark:)?(text-(primary|link)|bg-(field|layer-hover))$/.test(name)).join(' '))
    cleanup()
    return found
  }
  it('Stepper e RichTextEditor', () => {
    expect(classes((children) => children)).toEqual(['text-primary dark:text-link', 'bg-field dark:bg-layer-hover'])
    expect(classes((children) => <GenesiScope identity={mar} mode="dark">{children}</GenesiScope>)).toEqual(['text-link', 'bg-layer-hover'])
    expect(classes((children) => <GenesiScope identity={mar} mode="light">{children}</GenesiScope>)).toEqual(['text-primary', 'bg-field'])
  })
})
