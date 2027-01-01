// Tudo o que abre fora do lugar (portal) leva a identidade, o modo e a densidade de onde foi aberto. Os valores na tela, com o CSS do
// pacote, estão em experiments/behavior. A mesma lista vale no React: packages/ui-react/test/scoped-layers.test.tsx
import { afterEach, describe, expect, it } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { Combobox, Dialog, DialogContent, DialogScrollContent, DialogTitle, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger, Popover, PopoverContent, PopoverTrigger, Select, SelectContent, SelectItem, SelectTrigger, Sheet, SheetContent, SheetTitle, Stepper, Toggletip, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../src'
import { DatePicker } from '../src/components/date-picker'
import { RichTextEditor } from '../src/components/rich-text-editor'
import { GenesiScope } from '../src/experimental'

const mar = { name: 'mar' }
const areia = { name: 'areia' }
const scopeOf = (node) => {
  const { genesiScope, genesiMode, genesiDensity } = node?.closest('[data-genesi-scope]')?.dataset ?? {}
  return [genesiScope, genesiMode, genesiDensity].join('/')
}
const mounted = []
const clear = () => mounted.splice(0).forEach((wrapper) => wrapper.unmount())
afterEach(clear)
const show = async (render) => {
  mounted.push(mount({ render }, { attachTo: document.body }))
  await flushPromises()
  await new Promise((done) => setTimeout(done, 30))
}

const select = () => h(Select, { modelValue: 'a', open: true }, () => [h(SelectTrigger, { 'aria-label': 'Estado' }), h(SelectContent, () => h(SelectItem, { value: 'a' }, () => 'Conteúdo'))])
const menu = (children) => h(DropdownMenu, { open: true }, () => [h(DropdownMenuTrigger, () => 'Ações'), h(DropdownMenuContent, () => children())])
const LAYERS = {
  janela: () => h(Dialog, { open: true }, () => h(DialogContent, { 'aria-describedby': undefined }, () => h(DialogTitle, () => 'Conteúdo'))),
  'janela com rolagem': () => h(Dialog, { open: true }, () => h(DialogScrollContent, { 'aria-describedby': undefined }, () => h(DialogTitle, () => 'Conteúdo'))),
  'painel lateral': () => h(Sheet, { open: true }, () => h(SheetContent, { 'aria-describedby': undefined }, () => h(SheetTitle, () => 'Conteúdo'))),
  lista: select,
  menu: () => menu(() => h(DropdownMenuItem, () => 'Conteúdo')),
  popover: () => h(Popover, { open: true }, () => [h(PopoverTrigger, () => 'Ver'), h(PopoverContent, () => 'Conteúdo')]),
  dica: () => h(TooltipProvider, () => h(Tooltip, { open: true }, () => [h(TooltipTrigger, () => 'Ver'), h(TooltipContent, () => 'Conteúdo')])),
}
/** O que abriu: o último elemento da página com o texto, que o acionador e o resto não têm */
const opened = (text = 'Conteúdo') => [...document.body.querySelectorAll('*')].filter((node) => node.textContent.trim().startsWith(text) && !node.matches('option, select')).at(-1)
const inside = (render) => show(() => h(GenesiScope, { identity: mar, mode: 'light', density: 'comfortable' }, () => h(GenesiScope, { identity: mar, mode: 'dark', density: 'compact' }, render)))
const press = async () => { document.querySelector('button').click(); await flushPromises(); await new Promise((done) => setTimeout(done, 30)) }

describe('identidade, modo e densidade', () => {
  it.each(Object.keys(LAYERS))('%s', async (name) => {
    await inside(LAYERS[name])
    expect(scopeOf(opened())).toBe('mar/dark/compact')
  })
  it.each(Object.keys(LAYERS))('%s, sem escopo: nada em volta', async (name) => {
    await show(LAYERS[name])
    expect(opened()).toBeTruthy()
    expect(document.querySelector('[data-genesi-scope]')).toBeNull()
  })
  it('submenu, no menu ou num portal dele', async () => {
    for (const wrap of [(content) => content(), (content) => h(DropdownMenuPortal, content)]) {
      await inside(() => menu(() => h(DropdownMenuSub, { open: true }, () => [h(DropdownMenuSubTrigger, () => 'Mais'), wrap(() => h(DropdownMenuSubContent, () => h(DropdownMenuItem, () => 'Conteúdo')))])))
      expect(opened()).toBeTruthy()
      expect(scopeOf(opened())).toBe('mar/dark/compact')
      clear()
    }
  })
  it('calendário, busca e dica de toque, que abrem por outra peça', async () => {
    await inside(() => h(DatePicker, { 'aria-label': 'Data', modelValue: '2027-03-05' }))
    await press()
    expect(scopeOf(document.querySelector('[data-value="2027-03-05"]'))).toBe('mar/dark/compact')
    clear()
    await inside(() => h(Combobox, { 'aria-label': 'Cidade', options: [{ value: 'a', label: 'Conteúdo' }] }))
    await press()
    expect(scopeOf(document.querySelector('[role=option]'))).toBe('mar/dark/compact')
    clear()
    await inside(() => h(Toggletip, { label: 'Ajuda' }, () => 'Conteúdo'))
    await press()
    expect(scopeOf(opened())).toBe('mar/dark/compact')
  })
})

describe('mais de uma camada', () => {
  it('fechada, não deixa nada na página; aberta dentro de uma janela, o leitor de tela a encontra', async () => {
    const [dialog, list] = [ref(false), ref(false)]
    await inside(() => [
      h(Popover, null, () => [h(PopoverTrigger, () => 'Ver'), h(PopoverContent, () => 'Conteúdo')]),
      h(Dialog, { open: dialog.value }, () => h(DialogContent, { 'aria-describedby': undefined }, () => [h(DialogTitle, () => 'Janela'), h(Select, { modelValue: 'a', open: list.value }, () => [h(SelectTrigger, { 'aria-label': 'Estado' }), h(SelectContent, () => h(SelectItem, { value: 'a' }, () => 'Conteúdo'))])])),
    ])
    const extra = () => document.body.querySelectorAll(':scope > [data-genesi-scope]').length
    const wait = async () => { await flushPromises(); await new Promise((done) => setTimeout(done, 30)) }
    expect(extra()).toBe(0)
    dialog.value = true
    await wait()
    expect(extra()).toBe(1)
    list.value = true
    await wait()
    expect([extra(), document.querySelector('[role=option]').closest('[aria-hidden=true]')]).toEqual([2, null])
    list.value = false
    await wait()
    dialog.value = false
    await wait()
    expect(extra()).toBe(0)
  })
  it('lista dentro da janela, e dois escopos irmãos abertos ao mesmo tempo', async () => {
    await show(() => [
      h(GenesiScope, { identity: mar, mode: 'dark' }, () => h(Dialog, { open: true, modal: false }, () => h(DialogContent, { 'aria-describedby': undefined }, () => [h(DialogTitle, () => 'Mar'), select()]))),
      h(GenesiScope, { identity: areia, mode: 'dark' }, () => h(Popover, { open: true }, () => [h(PopoverTrigger, () => 'Ver'), h(PopoverContent, () => 'Areia')])),
      h(GenesiScope, { identity: areia, mode: 'light', density: 'large' }, () => h(TooltipProvider, () => h(Tooltip, { open: true }, () => [h(TooltipTrigger, () => 'Ver'), h(TooltipContent, () => 'Clara')]))),
    ])
    expect([opened('Mar'), opened(), opened('Areia'), opened('Clara')].map(scopeOf)).toEqual(['mar/dark/', 'mar/dark/', 'areia/dark/', 'areia/light/large'])
    expect(scopeOf(document.body)).toBe('//')
  })
  it('identidade, modo e densidade trocados com a camada aberta: muda no lugar, sem fechar', async () => {
    const on = ref(false)
    await show(() => h(GenesiScope, { identity: on.value ? areia : mar, mode: on.value ? 'dark' : 'light', density: on.value ? 'large' : 'compact' }, () => h(Popover, { open: true }, () => [h(PopoverTrigger, () => 'Ver'), h(PopoverContent, () => 'Conteúdo')])))
    const node = opened()
    expect(scopeOf(node)).toBe('mar/light/compact')
    on.value = true
    await nextTick()
    expect(scopeOf(node)).toBe('areia/dark/large')
    expect(node.isConnected).toBe(true)
  })
})

describe('o que muda no escuro segue o escopo, e não a página', () => {
  const classes = async (wrap) => {
    await show(() => wrap(() => [h(Stepper, { steps: ['Um', 'Dois'], current: 1 }), h(RichTextEditor, { 'aria-label': 'Texto' })]))
    const found = [document.querySelector('.lucide-check').getAttribute('class'), document.querySelector('.rich-text').className].map((text) => [...new Set(text.split(' '))].filter((name) => /^(dark:)?(text-(primary|link)|bg-(field|layer-hover))$/.test(name)).join(' '))
    clear()
    return found
  }
  it('Stepper e RichTextEditor', async () => {
    expect(await classes((children) => children())).toEqual(['text-primary dark:text-link', 'bg-field dark:bg-layer-hover'])
    expect(await classes((children) => h(GenesiScope, { identity: mar, mode: 'dark' }, children))).toEqual(['text-link', 'bg-layer-hover'])
    expect(await classes((children) => h(GenesiScope, { identity: mar, mode: 'light' }, children))).toEqual(['text-primary', 'bg-field'])
  })
})
