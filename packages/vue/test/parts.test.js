// A identidade num trecho (GenesiScope) e o botão e o campo em partes
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createSSRApp, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { Button, buttonVariants, cn, Dialog, DialogContent, DialogTitle, FormField, Input, Surface } from '../src'
import { ButtonRoot, ButtonSpinner, FieldCount, FieldDescription, FieldError, FieldLabel, FieldRoot, GenesiScope } from '../src'
import { recipes, surfaceVariants } from '@genesi/recipes'

const norte = { name: 'norte', recipes: { button: { root: () => 'norte-botao' }, dialog: { content: () => 'norte-janela' } } }
let mounted
const show = (render) => (mounted = mount({ render }, { attachTo: document.body }))
afterEach(() => mounted?.unmount())
const window_ = () => h(Dialog, { open: true }, () => h(DialogContent, { 'aria-describedby': undefined }, () => h(DialogTitle, () => 'Editar')))

/** O que o controle anuncia: nome do rótulo, erro e textos ligados */
const links = (root) => {
  const input = root.querySelector('input')
  return { name: input.labels[0]?.textContent, invalid: input.getAttribute('aria-invalid'), described: (input.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)?.textContent.trim()) }
}

describe('sem escopo', () => {
  it('a peça usa a receita padrão, e o portal não ganha nada em volta', async () => {
    show(() => [h(Button, () => 'Salvar'), window_()])
    await nextTick()
    expect(document.querySelector('button').className).toBe(cn(buttonVariants()))
    expect(document.querySelector('[data-genesi-scope]')).toBeNull()
    expect(document.querySelector('[role=dialog]').parentElement).toBe(document.body)
  })
})

describe('GenesiScope', () => {
  it('a receita padrão é a mesma de fora, com os papéis de altura e tempo', () => {
    show(() => h(GenesiScope, { identity: { name: 'sul' } }, () => [h(Button, () => 'Salvar'), h(Input)]))
    expect([...document.querySelector('button').classList]).toEqual(expect.arrayContaining(['h-control', 'duration-fast']))
    expect([...document.querySelector('input').classList]).toContain('h-control')
  })
  it('a receita da identidade substitui a parte, a classe do uso soma, e a parte não declarada é a padrão', async () => {
    show(() => h(GenesiScope, { identity: norte }, () => [h(Button, { class: 'minha' }, () => 'Salvar'), window_()]))
    await nextTick()
    expect(document.querySelector('button').className).toBe('norte-botao minha')
    expect(document.querySelector('[role=dialog]').className).toContain('norte-janela')
    expect(document.querySelector('[role=dialog] h2').className).toBe(recipes.dialog.title())
  })
  it('a janela, fora do app, repete a identidade e o modo; sem mode, vale o de fora', async () => {
    show(() => h(GenesiScope, { identity: norte, mode: 'dark' }, () => h(GenesiScope, { identity: { name: 'sul' } }, window_)))
    await nextTick()
    const around = document.querySelector('[role=dialog]').parentElement
    expect({ ...around.dataset }).toEqual({ genesiScope: 'sul', genesiMode: 'dark' })
    expect(around.style.display).toBe('contents')
  })
  it('a densidade segue as mesmas regras: vai para a janela, sem density vale a de fora, e sem nenhuma não há atributo', async () => {
    const densities = () => [...document.querySelectorAll('[data-genesi-scope]')].map((scope) => scope.dataset.genesiDensity)
    show(() => h(GenesiScope, { identity: norte, density: 'compact' }, () => [h(GenesiScope, { identity: { name: 'sul' } }, window_), h(GenesiScope, { identity: norte, density: 'large' })]))
    await nextTick()
    expect(densities()).toEqual(['compact', 'compact', 'large', 'compact'])
    expect(document.querySelector('[role=dialog]').parentElement.dataset.genesiDensity).toBe('compact')
    mounted.unmount()
    show(() => h(GenesiScope, { identity: norte }))
    expect(document.querySelector('[data-genesi-scope]').hasAttribute('data-genesi-density')).toBe(false)
  })
  it('o que o trecho não diz vem do escopo de fora e, sem nenhum, da página', () => {
    const shown = () => [...document.querySelectorAll('[data-genesi-scope]')].map(({ dataset }) => [dataset.genesiScope, dataset.genesiMode])
    show(() => h(GenesiScope, { identity: norte }, () => h(GenesiScope, { mode: 'dark' }, () => h(Button, () => 'Salvar'))))
    expect(shown()).toEqual([['norte', undefined], ['norte', 'dark']])
    expect(document.querySelector('button').className).toBe('norte-botao')
    mounted.unmount()
    show(() => h(GenesiScope, { mode: 'dark' }))
    expect({ ...document.querySelector('[data-genesi-mode]').dataset }).toEqual({ genesiMode: 'dark' })
  })
  it('identidade sem nome muda só a forma: soma as receitas às de fora e não troca nome nem modo', async () => {
    const shape = { recipes: { button: { root: () => 'redondo' } } }
    show(() => h(GenesiScope, { identity: norte, mode: 'dark' }, () => h(GenesiScope, { identity: shape }, () => [h(Button, () => 'Salvar'), window_()])))
    await nextTick()
    const around = document.querySelector('[role=dialog]').parentElement
    expect({ ...around.dataset }).toEqual({ genesiScope: 'norte', genesiMode: 'dark' })
    expect(document.querySelector('button').className).toBe('redondo')
    expect(document.querySelector('[role=dialog]').className).toContain('norte-janela')
    mounted.unmount()
    show(() => h(GenesiScope, { identity: shape }, () => h(Button, () => 'Salvar')))
    expect({ ...document.querySelector('button').parentElement.dataset }).toEqual({})
    expect(document.querySelector('button').className).toBe('redondo')
  })
})

describe('precedência: estrutura, receita da identidade, classe do uso', () => {
  const Icon = () => h('svg')
  const identity = { name: 'teste', recipes: { input: { icon: () => 'right-3', inset: () => 'pr-10' }, surface: { root: (variants) => `${recipes.surface.root({ ...variants, material: 'frosted' })} shadow-lg` } } }
  it('o ícone do campo muda de lado com o recuo do texto; a posição é da peça, e a classe do uso vence', () => {
    show(() => h(GenesiScope, { identity }, () => h(Input, { icon: Icon, class: 'pr-2' })))
    expect(document.querySelector('svg').getAttribute('class')).toBe('pointer-events-none absolute right-3')
    const { classList } = document.querySelector('input')
    expect([classList.contains('pr-2'), classList.contains('pr-10'), classList.contains('pl-10')]).toEqual([true, false, false])
  })
  it('a superfície troca material e elevação; sem escopo, é a padrão', () => {
    show(() => [h(GenesiScope, { identity }, () => h(Surface, { tone: 'card', class: 'shadow-none' })), h(Surface, { tone: 'card' })])
    const [inside, outside] = document.querySelectorAll('[data-material]')
    expect([...inside.classList]).toEqual(expect.arrayContaining(['material-frosted', '[--glass:var(--card)]', 'shadow-none']))
    expect(inside.className).not.toMatch(/bg-card|shadow-lg/)
    expect(outside.className).toBe(cn(surfaceVariants({ tone: 'card' })))
  })
})

describe('botão em partes', () => {
  const composed = (props) => h(ButtonRoot, props, () => ['Salvar', h(ButtonSpinner, null, () => h('i', { 'aria-hidden': 'true' }))])
  it('a espera toma o lugar do ícone, avisa e não repete o clique', async () => {
    const loading = ref(false)
    let clicks = 0
    show(() => composed({ loading: loading.value, onClick: () => clicks++ }))
    const button = document.querySelector('button')
    expect([button.textContent, button.lastElementChild.tagName, button.disabled]).toEqual(['Salvar', 'I', false])
    button.click()
    loading.value = true
    await nextTick()
    button.click()
    expect([button.textContent, button.lastElementChild.tagName, button.disabled, button.getAttribute('aria-disabled'), button.getAttribute('aria-busy'), clicks]).toEqual(['Salvar', 'svg', false, 'true', 'true', 1])
  })
  it('tem a mesma forma e os mesmos atributos do Button', () => {
    for (const props of [{}, { variant: 'outline', size: 'lg', class: 'px-9' }, { iconOnly: true, 'aria-label': 'Fechar' }, { loading: true }, { as: 'a', href: '#x' }]) {
      show(() => [h(Button, props, () => 'x'), h(ButtonRoot, props, () => [h(ButtonSpinner), 'x'])])
      const [ready, parts] = mounted.element.parentElement.querySelectorAll('button, a')
      expect(parts.outerHTML.replace(/<!--.*?-->/g, '')).toBe(ready.outerHTML.replace(/<!--.*?-->/g, ''))
      mounted.unmount()
    }
  })
  it('parte fora da raiz diz o que falta', () => {
    expect(() => mount(ButtonSpinner, { global: { config: { warnHandler() {} } } })).toThrow('ButtonSpinner precisa estar dentro de ButtonRoot')
  })
})

describe('campo em partes', () => {
  const parts = (props) => h(FieldRoot, props, { default: ({ field }) => [h(FieldError), h(Input, field), h(FieldDescription), h(FieldLabel)] })
  it('tem as mesmas ligações do FormField, em qualquer ordem', () => {
    for (const props of [{ label: 'Nome' }, { label: 'Nome', description: 'Ajuda' }, { label: 'Nome', error: 'Falta' }, { label: 'Nome', optional: true }]) {
      const ready = links(show(() => h(FormField, props, { default: ({ field }) => h(Input, field) })).element.parentElement)
      mounted.unmount()
      expect(links(show(() => parts(props)).element.parentElement)).toEqual(ready)
      mounted.unmount()
    }
  })
  it('com erro, a ajuda continua ligada, depois dele', () => {
    show(() => parts({ label: 'Nome', description: 'Ajuda', error: 'Falta' }))
    expect(links(document.body)).toEqual({ name: 'Nome', invalid: 'true', described: ['Falta', 'Ajuda'] })
  })
  it('parte que não veio não deixa id sem elemento, e sem rótulo na tela o nome continua', async () => {
    const quiet = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const shown = ref(false)
    show(() => h(FieldRoot, { label: 'Nome', optional: true, description: 'Ajuda', error: 'Falta', count: 3, limit: 5 }, { default: ({ field }) => [h(Input, field), shown.value && [h(FieldLabel), h(FieldDescription), h(FieldError), h(FieldCount)]] }))
    await nextTick()
    const input = document.querySelector('input')
    expect([input.getAttribute('aria-label'), input.getAttribute('aria-describedby'), input.getAttribute('aria-invalid')]).toEqual(['Nome (opcional)', null, 'true'])
    expect(quiet).toHaveBeenCalledWith(expect.stringContaining('falta <FieldError />'))
    shown.value = true
    await nextTick()
    await nextTick()
    expect(input.getAttribute('aria-label')).toBeNull()
    expect(links(document.body)).toEqual({ name: 'Nome (opcional)', invalid: 'true', described: ['Falta', 'Ajuda', '3/5 caracteres'] })
    shown.value = false
    await nextTick()
    await nextTick()
    expect(input.getAttribute('aria-label')).toBe('Nome (opcional)')
    quiet.mockRestore()
  })
  it('a parte aceita classe do uso, e o erro aceita ícone de qualquer lado', () => {
    show(() => h(FieldRoot, { label: 'Nome', error: 'Falta' }, { default: ({ field }) => [h(FieldLabel, { class: 'text-lg' }), h(Input, field), h(FieldError, null, { default: ({ error }) => [error, h('i')] })] }))
    expect(document.querySelector('label').className).toBe('text-muted-foreground text-lg')
    expect(document.querySelector('p').innerHTML).toContain('Falta<i></i>')
  })
  it('parte fora da raiz diz o que falta', () => {
    expect(() => mount(FieldLabel, { global: { config: { warnHandler() {} } } })).toThrow('FieldLabel precisa estar dentro de FieldRoot')
  })
})

describe('no servidor', () => {
  it('as partes saem ligadas e montam no navegador sem aviso', async () => {
    const view = () => h(GenesiScope, { identity: { name: 'teste' } }, () => [
      h(FieldRoot, { label: 'Nome', description: 'Ajuda' }, { default: ({ field }) => [h(FieldLabel), h(Input, { ...field, icon: () => h('svg') }), h(FieldDescription)] }),
      h(Surface, { tone: 'card' }, () => h(ButtonRoot, { loading: true }, () => ['Salvar', h(ButtonSpinner)])),
    ])
    const host = document.createElement('div')
    document.body.append(host)
    host.innerHTML = await renderToString(createSSRApp({ render: view }))
    expect(links(host).described).toEqual(['Ajuda'])
    const [warn, error] = ['warn', 'error'].map((name) => vi.spyOn(console, name).mockImplementation(() => {}))
    const app = createSSRApp({ render: view })
    app.mount(host)
    await nextTick()
    expect([warn.mock.calls, error.mock.calls]).toEqual([[], []])
    expect(links(host)).toEqual({ name: 'Nome', invalid: null, described: ['Ajuda'] })
    app.unmount(); host.remove(); warn.mockRestore(); error.mockRestore()
  })
})
