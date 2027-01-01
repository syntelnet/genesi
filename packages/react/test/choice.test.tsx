// Controles de escolha (caixa, opção e chave): a forma padrão, e o que a identidade pode mudar
import { describe, expect, it } from 'vitest'
import { createRef, useState } from 'react'
import { act, render } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { recipes } from '@genesi/recipes'
import { MARKS } from '@genesi/recipes/check'
import { Checkbox, FieldGroup, FormField, RadioGroup, RadioGroupItem, Switch, type CheckedState } from '../src'
import { GenesiScope } from '../src'
import type { Identity } from '../src/scope'

const find = (selector: string) => document.querySelector<HTMLElement>(selector)!
const part = (piece: string, name: string) => find(`[data-scope=${piece}][data-part=${name}]`)
const sorted = (text: string) => text.split(/\s+/).filter(Boolean).sort().join(' ')
/** O sinal à vista: o Ark deixa o outro na página, com hidden */
const glyph = () => [...document.querySelectorAll('svg')].find((svg) => !svg.closest('[hidden]'))?.getAttribute('class')!.match(/lucide-(check|minus)/)?.[1]

type Group = { value?: string; orientation?: 'horizontal'; className?: string; 'aria-label'?: string; 'aria-invalid'?: 'true' }
const options = (props: Group = {}) => (
  <RadioGroup aria-label="Envio" {...('value' in props ? {} : { defaultValue: 'a' })} {...props}>
    <RadioGroupItem value="a" label="Aéreo" description="Um dia" /><RadioGroupItem value="b" label="Terrestre" disabled />
  </RadioGroup>
)

describe('sem identidade', () => {
  it('as classes são as da receita padrão, mais a que guarda o estado no papel', () => {
    const ring = 'data-[focus-visible]:outline data-[focus-visible]:outline-2 data-[focus-visible]:outline-offset-2 data-[focus-visible]:outline-ring'
    const off = 'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50'
    render(<><Checkbox checked /><Switch />{options()}</>)
    expect(sorted(part('checkbox', 'root').className)).toBe(sorted(`print-color-exact peer inline-flex h-4 w-4 shrink-0 border border-foreground ${ring} data-[invalid]:border-error ${off} data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground`))
    expect(sorted(part('switch', 'root').className)).toBe(sorted(`print-color-exact peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-fast ${ring} ${off} data-[state=checked]:bg-primary data-[state=unchecked]:bg-input`))
    expect(sorted(part('switch', 'thumb').className)).toBe(sorted('pointer-events-none block h-5 w-5 rounded-full bg-on-color ring-0 transition-transform duration-fast data-[state=checked]:translate-x-5 data-[state=checked]:bg-primary-foreground'))
    expect(sorted(part('radio-group', 'item').className)).toBe(sorted(`flex cursor-pointer items-start gap-3 text-sm leading-5 ${off}`))
    expect(sorted(part('radio-group', 'root').className)).toBe(sorted('flex flex-col gap-3'))
  })
  it('a classe do uso vence, inclusive nos estados', () => {
    render(<><Checkbox className="h-6 data-[disabled]:opacity-100" /><Switch className="w-14" /></>)
    expect(part('checkbox', 'root').className).toMatch(/h-6/)
    expect(part('checkbox', 'root').className).not.toMatch(/(^| )h-4|opacity-50/)
    expect(part('switch', 'root').className).not.toMatch(/w-11/)
  })
})

describe('estado parcial da caixa', () => {
  it('tem sinal próprio, diferente do marcado, controlada ou não', () => {
    for (const [props, expected] of [[{ checked: true }, 'check'], [{ checked: 'indeterminate' }, 'minus'], [{ defaultChecked: 'indeterminate' }, 'minus'], [{ checked: false }, undefined]] as const) {
      const { unmount } = render(<Checkbox {...props} aria-label="Todos" />)
      expect(glyph(), JSON.stringify(props)).toBe(expected)
      unmount()
    }
  })
  it('um clique marca, e o ícone do uso continua valendo', async () => {
    let last: CheckedState | undefined
    const Demo = () => { const [value, setValue] = useState<CheckedState>('indeterminate'); last = value; return <Checkbox checked={value} onCheckedChange={setValue}><i /></Checkbox> }
    render(<Demo />)
    expect((find('input') as HTMLInputElement).indeterminate).toBe(true)
    expect(find('i').closest('[hidden]')).toBeNull()
    await act(async () => find('input').click())
    expect([last, (find('input') as HTMLInputElement).indeterminate]).toEqual([true, false])
  })
  it('o campo se declara parcial ao abrir e quando o estado vem de fora', async () => {
    const mixed = () => (find('input') as HTMLInputElement).indeterminate
    const { rerender, unmount } = render(<Checkbox checked={false} />)
    await act(async () => rerender(<Checkbox checked="indeterminate" />))
    expect(mixed()).toBe(true)
    await act(async () => rerender(<Checkbox checked />))
    expect(mixed()).toBe(false)
    unmount()
    render(<Checkbox defaultChecked="indeterminate" />)
    expect(mixed()).toBe(true)
  })
})

describe('nome e descrição', () => {
  it('a opção tem o rótulo como nome e a descrição só como descrição', () => {
    render(options())
    const read = (name: string) => find('input').getAttribute(name)!.split(' ').map((id) => document.getElementById(id)!.textContent!.trim())
    expect([read('aria-labelledby'), read('aria-describedby')]).toEqual([['Aéreo'], ['Um dia']])
  })
  it('todo id citado existe', () => {
    render(<><FormField label="Aceito" error="Falta" inline>{(field) => <Checkbox {...field} />}</FormField><FieldGroup legend="Envio">{(field) => options(field)}</FieldGroup><label><Switch /> Aberto</label><label><Checkbox /> Avisar</label></>)
    const cited = [...document.querySelectorAll('[aria-labelledby], [aria-describedby]')].flatMap((node) => ['aria-labelledby', 'aria-describedby'].flatMap((name) => (node.getAttribute(name) ?? '').split(' ').filter(Boolean)))
    expect(cited.length).toBeGreaterThan(2)
    expect(cited.filter((id) => !document.getElementById(id))).toEqual([])
    expect(new Set([...document.querySelectorAll('[id]')].map(({ id }) => id)).size).toBe(document.querySelectorAll('[id]').length)
  })
})

describe('papel', () => {
  it('a chave se anuncia como chave, e não como caixa de seleção', () => {
    const { getByRole } = render(<Switch defaultChecked aria-label="Aceitar pedidos" />)
    expect((getByRole('switch', { name: 'Aceitar pedidos' }) as HTMLInputElement).checked).toBe(true)
  })
})

describe('ref, eventos e atributos', () => {
  it('ref chega a quem recebe o foco, e ao grupo; onBlur avisa', () => {
    const [box, key, group] = [createRef<HTMLInputElement>(), createRef<HTMLInputElement>(), createRef<HTMLDivElement>()]
    let left = 0
    render(<><Checkbox ref={box} onBlur={() => left++} /><Switch ref={key} onBlur={() => left++} /><RadioGroup ref={group} /></>)
    act(() => box.current!.focus())
    expect(document.activeElement).toBe(box.current)
    act(() => key.current!.focus())
    act(() => key.current!.blur())
    expect([left, group.current!.getAttribute('role')]).toEqual([2, 'radiogroup'])
  })
  it('a opção aceita classe e atributos, como no Vue', () => {
    render(<RadioGroup><RadioGroupItem value="a" label="A" className="gap-1 minha" data-teste="sim" /></RadioGroup>)
    const item = part('radio-group', 'item')
    expect([item.dataset.teste, item.classList.contains('minha'), item.classList.contains('gap-3')]).toEqual(['sim', true, false])
  })
})

describe('estados por atributo, iguais aos do Vue', () => {
  const states = (node: Element) => (Object.keys(MARKS) as (keyof typeof MARKS)[]).filter((state) => !['hover', 'focus'].includes(state) && node.matches(MARKS[state]))
  it('marcado, desabilitado e com erro, na peça e na opção inteira', () => {
    render(<><Checkbox checked disabled aria-invalid="true" /><Switch aria-invalid="true" />{options({ 'aria-invalid': 'true' })}</>)
    const items = document.querySelectorAll('[data-scope=radio-group][data-part=item]')
    expect([part('checkbox', 'root'), part('switch', 'root'), part('radio-group', 'item-control'), items[0]!, items[1]!].map(states)).toEqual([['disabled', 'invalid', 'checked'], ['invalid', 'unchecked'], ['invalid', 'checked'], ['invalid', 'checked'], ['disabled', 'invalid', 'unchecked']])
  })
})

describe('com identidade', () => {
  const norte: Identity = { name: 'norte', recipes: { checkbox: { root: () => 'norte-caixa', icon: () => 'norte-sinal' }, radioGroup: { root: ({ orientation } = {}) => `norte-opcoes-${orientation}`, item: () => 'norte-opcao', control: () => 'norte-circulo', indicator: () => 'norte-bolinha', label: () => 'norte-nome', description: () => 'norte-ajuda' }, switch: { root: () => 'norte-chave', thumb: () => 'norte-pino' } } }
  it('cada parte recebe a receita, com a estrutura da peça e a classe do uso', () => {
    render(<GenesiScope identity={norte}><Checkbox checked className="minha" /><Switch className="minha" />{options({ orientation: 'horizontal', className: 'minha' })}</GenesiScope>)
    const own = (node: Element) => node.getAttribute('class')!.split(' ').filter((name) => /norte|minha/.test(name)).join(' ')
    expect([part('checkbox', 'root'), find('svg'), part('switch', 'root'), part('switch', 'thumb'), part('radio-group', 'root'), part('radio-group', 'item'), part('radio-group', 'item-control'), part('radio-group', 'item-control').firstElementChild!].map(own))
      .toEqual(['norte-caixa minha', 'norte-sinal', 'norte-chave minha', 'norte-pino', 'norte-opcoes-horizontal minha', 'norte-opcao', 'norte-circulo', 'norte-bolinha'])
    expect([find('.norte-nome').textContent, find('.norte-ajuda').textContent]).toEqual(['Aéreo', 'Um dia'])
    expect(part('checkbox', 'root').className).not.toMatch(/h-4|border/)
  })
  it('a bolinha só existe na opção marcada: receita nenhuma a mostra fora de hora', () => {
    render(<GenesiScope identity={norte}>{options()}</GenesiScope>)
    expect(document.querySelectorAll('.norte-bolinha')).toHaveLength(1)
  })
  it('a parte não declarada é a padrão', () => {
    render(<GenesiScope identity={{ name: 'sul', recipes: { switch: { thumb: () => 'sul-pino' } } }}><Checkbox /><Switch /></GenesiScope>)
    expect([...part('checkbox', 'root').classList]).toEqual(expect.arrayContaining(sorted(recipes.checkbox.root()).split(' ')))
    expect([...part('switch', 'root').classList]).toContain('duration-fast')
  })
})

describe('no servidor', () => {
  it('nome e estado já saem prontos', () => {
    const page = new DOMParser().parseFromString(renderToString(<GenesiScope identity={{ name: 'sul' }}><Checkbox checked="indeterminate" aria-invalid="true" />{options()}</GenesiScope>), 'text/html')
    expect(page.querySelector('[data-scope=checkbox][data-part=root]')!.matches(MARKS.invalid + MARKS.indeterminate)).toBe(true)
    expect(page.querySelector('[data-scope=radio-group][data-part=item]')!.matches(MARKS.checked)).toBe(true)
  })
})
