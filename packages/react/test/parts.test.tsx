// A identidade num trecho (GenesiScope) e o botão e o campo em partes
import { describe, expect, it, vi } from 'vitest'
import { act, render } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { recipes, surfaceVariants } from '@genesi/recipes'
import { Button, buttonVariants, cn, Dialog, DialogContent, DialogTitle, FormField, Input, Surface } from '../src'
import { ButtonRoot, ButtonSpinner, FieldCount, FieldDescription, FieldError, FieldLabel, FieldRoot, GenesiScope } from '../src'
import type { Identity } from '../src/scope'

const norte: Identity = { name: 'norte', recipes: { button: { root: () => 'norte-botao' }, dialog: { content: () => 'norte-janela' } } }
const window_ = <Dialog open><DialogContent><DialogTitle>Editar</DialogTitle></DialogContent></Dialog>
const find = (selector: string) => document.querySelector<HTMLElement>(selector)!

/** O que o controle anuncia: nome do rótulo, erro e textos ligados */
const links = () => {
  const input = find('input') as HTMLInputElement
  return { name: input.labels![0]?.textContent, invalid: input.getAttribute('aria-invalid'), described: (input.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)?.textContent!.trim()) }
}

describe('sem escopo', () => {
  it('a peça usa a receita padrão, e o portal não ganha nada em volta', () => {
    render(<><Button>Salvar</Button>{window_}</>)
    expect(find('button').className).toBe(cn(buttonVariants()))
    expect(find('[data-genesi-scope]')).toBeNull()
    // Em volta da janela, só o posicionador do Ark
    expect(find('[role=dialog]').parentElement!.parentElement).toBe(document.body)
  })
})

describe('GenesiScope', () => {
  it('a receita padrão é a mesma de fora, com os papéis de altura e tempo', () => {
    render(<GenesiScope identity={{ name: 'sul' }}><Button>Salvar</Button><Input /></GenesiScope>)
    expect([...find('button').classList]).toEqual(expect.arrayContaining(['h-control', 'duration-fast']))
    expect([...find('input').classList]).toContain('h-control')
  })
  it('a receita da identidade substitui a parte, a classe do uso soma, e a parte não declarada é a padrão', () => {
    render(<GenesiScope identity={norte}><Button className="minha">Salvar</Button>{window_}</GenesiScope>)
    expect(find('button').className).toBe('norte-botao minha')
    expect(find('[role=dialog]').className).toContain('norte-janela')
    expect(find('[role=dialog] h2').className).toBe(recipes.dialog.title())
  })
  it('a janela, fora do app, repete a identidade e o modo; sem mode, vale o de fora', () => {
    render(<GenesiScope identity={norte} mode="dark"><GenesiScope identity={{ name: 'sul' }}>{window_}</GenesiScope></GenesiScope>)
    const around = find('[role=dialog]').parentElement!.parentElement!
    expect({ ...around.dataset }).toEqual({ genesiScope: 'sul', genesiMode: 'dark' })
    expect(around.style.display).toBe('contents')
  })
  it('a densidade segue as mesmas regras: vai para a janela, sem density vale a de fora, e sem nenhuma não há atributo', () => {
    const densities = () => [...document.querySelectorAll<HTMLElement>('[data-genesi-scope]')].map((scope) => scope.dataset.genesiDensity)
    const inside = render(<GenesiScope identity={norte} density="compact"><GenesiScope identity={{ name: 'sul' }}>{window_}</GenesiScope><GenesiScope identity={norte} density="large" /></GenesiScope>)
    expect(densities()).toEqual(['compact', 'compact', 'large', 'compact'])
    expect(find('[role=dialog]').parentElement!.parentElement!.dataset.genesiDensity).toBe('compact')
    inside.unmount()
    render(<GenesiScope identity={norte} />)
    expect(find('[data-genesi-scope]').hasAttribute('data-genesi-density')).toBe(false)
  })
  it('o que o trecho não diz vem do escopo de fora e, sem nenhum, da página', () => {
    const shown = () => [...document.querySelectorAll<HTMLElement>('[data-genesi-scope]')].map(({ dataset }) => [dataset.genesiScope, dataset.genesiMode])
    const inside = render(<GenesiScope identity={norte}><GenesiScope mode="dark"><Button>Salvar</Button></GenesiScope></GenesiScope>)
    expect(shown()).toEqual([['norte', undefined], ['norte', 'dark']])
    expect(find('button').className).toBe('norte-botao')
    inside.unmount()
    render(<GenesiScope mode="dark" />)
    expect({ ...find('[data-genesi-mode]').dataset }).toEqual({ genesiMode: 'dark' })
  })
  it('identidade sem nome muda só a forma: soma as receitas às de fora e não troca nome nem modo', () => {
    const shape: Identity = { recipes: { button: { root: () => 'redondo' } } }
    const inside = render(<GenesiScope identity={norte} mode="dark"><GenesiScope identity={shape}><Button>Salvar</Button>{window_}</GenesiScope></GenesiScope>)
    expect({ ...find('[role=dialog]').parentElement!.parentElement!.dataset }).toEqual({ genesiScope: 'norte', genesiMode: 'dark' })
    expect(find('button').className).toBe('redondo')
    expect(find('[role=dialog]').className).toContain('norte-janela')
    inside.unmount()
    render(<GenesiScope identity={shape}><Button>Salvar</Button></GenesiScope>)
    expect({ ...find('button').parentElement!.dataset }).toEqual({})
    expect(find('button').className).toBe('redondo')
  })
})

describe('precedência: estrutura, receita da identidade, classe do uso', () => {
  const Icon = ({ className }: { className?: string }) => <svg className={className} />
  const identity: Identity = { name: 'teste', recipes: { input: { icon: () => 'right-3', inset: () => 'pr-10' }, surface: { root: (variants) => `${recipes.surface.root({ ...variants, material: 'frosted' })} shadow-lg` } } }
  it('o ícone do campo muda de lado com o recuo do texto; a posição é da peça, e a classe do uso vence', () => {
    render(<GenesiScope identity={identity}><Input icon={Icon} className="pr-2" /></GenesiScope>)
    expect(find('svg').getAttribute('class')).toBe('pointer-events-none absolute right-3')
    const { classList } = find('input')
    expect([classList.contains('pr-2'), classList.contains('pr-10'), classList.contains('pl-10')]).toEqual([true, false, false])
  })
  it('a superfície troca material e elevação; sem escopo, é a padrão', () => {
    render(<><GenesiScope identity={identity}><Surface tone="card" className="shadow-none" /></GenesiScope><Surface tone="card" /></>)
    const [inside, outside] = document.querySelectorAll('[data-material]')
    expect([...inside!.classList]).toEqual(expect.arrayContaining(['material-frosted', '[--glass:var(--card)]', 'shadow-none']))
    expect(inside!.className).not.toMatch(/bg-card|shadow-lg/)
    expect(outside!.className).toBe(cn(surfaceVariants({ tone: 'card' })))
  })
})

describe('botão em partes', () => {
  it('a espera toma o lugar do ícone, avisa e não repete o clique', () => {
    let clicks = 0
    const composed = (loading: boolean) => <ButtonRoot loading={loading} onClick={() => clicks++}>Salvar<ButtonSpinner><i aria-hidden="true" /></ButtonSpinner></ButtonRoot>
    const { rerender } = render(composed(false))
    const button = find('button') as HTMLButtonElement
    expect([button.textContent, button.lastElementChild!.tagName, button.disabled]).toEqual(['Salvar', 'I', false])
    button.click()
    rerender(composed(true))
    button.click()
    expect([button.textContent, button.lastElementChild!.tagName, button.disabled, button.getAttribute('aria-disabled'), button.getAttribute('aria-busy'), clicks]).toEqual(['Salvar', 'svg', false, 'true', 'true', 1])
  })
  it('tem a mesma forma e os mesmos atributos do Button', () => {
    for (const props of [{}, { variant: 'outline', size: 'lg', className: 'px-9' }, { iconOnly: true, 'aria-label': 'Fechar' }, { loading: true }] as const) {
      const { container, unmount } = render(<><Button {...props}>x</Button><ButtonRoot {...props}><ButtonSpinner />x</ButtonRoot></>)
      const [ready, parts] = container.children
      expect(parts!.outerHTML).toBe(ready!.outerHTML)
      unmount()
    }
  })
  it('parte fora da raiz diz o que falta', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<ButtonSpinner />)).toThrow('ButtonSpinner precisa estar dentro de ButtonRoot')
    quiet.mockRestore()
  })
})

describe('campo em partes', () => {
  type Props = { label: string; description?: string; error?: string; optional?: boolean }
  const parts = (props: Props) => <FieldRoot {...props}>{(field) => <><FieldError /><Input {...field} /><FieldDescription /><FieldLabel /></>}</FieldRoot>
  it('tem as mesmas ligações do FormField, em qualquer ordem', () => {
    const cases: Props[] = [{ label: 'Nome' }, { label: 'Nome', description: 'Ajuda' }, { label: 'Nome', error: 'Falta' }, { label: 'Nome', optional: true }]
    for (const props of cases) {
      const ready = render(<FormField {...props}>{(field) => <Input {...field} />}</FormField>)
      const expected = links()
      ready.unmount()
      const composed = render(parts(props))
      expect(links()).toEqual(expected)
      composed.unmount()
    }
  })
  it('com erro, a ajuda continua ligada, depois dele', () => {
    render(parts({ label: 'Nome', description: 'Ajuda', error: 'Falta' }))
    expect(links()).toEqual({ name: 'Nome', invalid: 'true', described: ['Falta', 'Ajuda'] })
  })
  it('parte que não veio não deixa id sem elemento, e sem rótulo na tela o nome continua', () => {
    const quiet = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const composed = (shown: boolean) => <FieldRoot label="Nome" optional description="Ajuda" error="Falta" count={3} limit={5}>{(field) => <><Input {...field} />{shown && <><FieldLabel /><FieldDescription /><FieldError /><FieldCount /></>}</>}</FieldRoot>
    const { rerender } = render(composed(false))
    const input = find('input')
    expect([input.getAttribute('aria-label'), input.getAttribute('aria-describedby'), input.getAttribute('aria-invalid')]).toEqual(['Nome (opcional)', null, 'true'])
    expect(quiet).toHaveBeenCalledWith(expect.stringContaining('falta <FieldError />'))
    rerender(composed(true))
    expect(input.getAttribute('aria-label')).toBeNull()
    expect(links()).toEqual({ name: 'Nome (opcional)', invalid: 'true', described: ['Falta', 'Ajuda', '3/5 caracteres'] })
    rerender(composed(false))
    expect(input.getAttribute('aria-label')).toBe('Nome (opcional)')
    quiet.mockRestore()
  })
  it('a parte aceita classe do uso, e o erro aceita ícone de qualquer lado', () => {
    render(<FieldRoot label="Nome" error="Falta">{(field) => <><FieldLabel className="text-lg" /><Input {...field} /><FieldError>{(error) => <>{error}<i /></>}</FieldError></>}</FieldRoot>)
    expect(find('label').className).toBe('text-muted-foreground text-lg')
    expect(find('p').innerHTML).toBe('Falta<i></i>')
  })
  it('parte fora da raiz diz o que falta', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<FieldLabel />)).toThrow('FieldLabel precisa estar dentro de FieldRoot')
    quiet.mockRestore()
  })
})

describe('no servidor', () => {
  it('as partes saem ligadas e montam no navegador sem aviso', async () => {
    const view = (
      <GenesiScope identity={{ name: 'teste' }}>
        <FieldRoot label="Nome" description="Ajuda">{(field) => <><FieldLabel /><Input {...field} icon={() => <svg />} /><FieldDescription /></>}</FieldRoot>
        <Surface tone="card"><ButtonRoot loading>Salvar<ButtonSpinner /></ButtonRoot></Surface>
      </GenesiScope>
    )
    const host = document.createElement('div')
    document.body.append(host)
    host.innerHTML = renderToString(view)
    expect(links().described).toEqual(['Ajuda'])
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const root = await act(async () => hydrateRoot(host, view))
    expect(error.mock.calls).toEqual([])
    expect(links()).toEqual({ name: 'Nome', invalid: null, described: ['Ajuda'] })
    await act(async () => root.unmount())
    host.remove(); error.mockRestore()
  })
})
