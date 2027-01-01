// O que a caixa manda num formulário enviado pelo navegador. A mesma tabela vale no Vue: packages/ui-vue/test/checkbox-form.test.js
import { act, render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Checkbox } from '../src'

type Props = ComponentProps<typeof Checkbox>
const show = (props: Props) => {
  const { container } = render(<form><Checkbox name="misto" value="sim" aria-label="Todos" {...props} /></form>)
  const form = container.querySelector('form')!
  const box = container.querySelector<HTMLInputElement>('input[type=checkbox]')!
  return { form, box, sent: () => Array.from(new FormData(form)), state: () => (box.indeterminate ? 'mixed' : String(box.checked)) }
}
const SENT = [['misto', 'sim']]

describe('o que vai no envio', () => {
  it.each<[string, Props, unknown[], boolean]>([
    ['marcada', { checked: true }, SENT, true],
    ['desmarcada', { checked: false }, [], false],
    ['parcial', { checked: 'indeterminate' }, [], false],
    ['marcada ao abrir', { defaultChecked: true }, SENT, true],
    ['parcial ao abrir', { defaultChecked: 'indeterminate' }, [], false],
    ['marcada sem valor', { checked: true, value: undefined }, [['misto', 'on']], true],
    ['marcada sem nome', { checked: true, name: undefined }, [], true],
    ['marcada e desabilitada', { checked: true, disabled: true }, [], true],
    ['parcial e desabilitada', { checked: 'indeterminate', disabled: true }, [], true],
  ])('%s', (_, props, sent, valid) => {
    expect(show(props).sent()).toEqual(sent)
    // Obrigatória, só a marcada passa: a parcial ainda não foi confirmada
    expect(show({ ...props, required: true }).form.checkValidity()).toBe(valid)
  })
})

describe('a parcial vira marcada por um gesto, e só então vai', () => {
  it.each(['clique', 'espaço'])('%s', async (gesture) => {
    const change = vi.fn()
    const at = show({ defaultChecked: 'indeterminate', onCheckedChange: change })
    expect([at.state(), at.sent()]).toEqual(['mixed', []])
    if (gesture === 'clique') await userEvent.click(at.box)
    else { at.box.focus(); await userEvent.keyboard(' ') }
    expect([at.state(), at.sent(), change.mock.calls]).toEqual(['true', SENT, [[true]]])
  })
})

describe('limpar o formulário volta ao estado de abertura', () => {
  it.each<[Props['defaultChecked'], string, unknown[]]>([['indeterminate', 'mixed', []], [false, 'false', []], [true, 'true', SENT]])('%s', async (initial, state, sent) => {
    const at = show({ defaultChecked: initial })
    await userEvent.click(at.box)
    expect(at.state()).not.toBe(state)
    await act(async () => { at.form.reset(); await new Promise((done) => setTimeout(done, 20)) })
    expect([at.state(), at.sent()]).toEqual([state, sent])
  })
})
