// Cada variante de cada parte chega à receita, dentro e fora de um escopo. O que se mede está em packages/recipes/test/propagation.js,
// e é o mesmo no Vue; aqui fica só como se desenha cada peça no React
import { describe, expect, it } from 'vitest'
import type { ReactNode } from 'react'
import { act, cleanup, render } from '@testing-library/react'
import { PIECES, VARIANTS, expectedLoss, lost, missingStates, wrongDefaults } from '../../recipes/test/propagation.js'
import { Button, Checkbox, cn, Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, FormField, Input, RadioGroup, RadioGroupItem, Surface, Switch, Textarea } from '../src'
import { GenesiScope } from '../src'
import type { Identity } from '../src/scope'

const Icon = (props: { className?: string }) => <svg {...props} />
const on = (state?: string) => ({ disabled: state === 'disabled' || undefined, 'aria-invalid': state === 'invalid' ? ('true' as const) : undefined })
const chosen: Record<string, boolean | 'indeterminate'> = { checked: true, unchecked: false, indeterminate: 'indeterminate' }
/** Cada peça inteira, com a variante na parte pedida e o estado, se houver */
const DRAW: Record<string, (part: string, choice: Record<string, any>, state?: string) => ReactNode> = {
  button: (part, choice, state) => <Button {...choice} {...on(state)} loading={state === 'busy' || part === 'spinner'}>Salvar</Button>,
  input: (_, choice, state) => <Input {...choice} {...on(state)} icon={Icon} />,
  textarea: (_, __, state) => <Textarea {...on(state)} />,
  field: (part, { inline, over }) => <FormField label="Nome" optional inline={inline} count={over ? 9 : 1} limit={5} {...{ [part === 'description' ? 'description' : 'error']: 'Texto' }}>{(field) => <input {...field} />}</FormField>,
  surface: (_, choice) => <Surface {...choice} />,
  checkbox: (_, __, state) => <Checkbox {...on(state)} checked={chosen[state ?? ''] ?? true} />,
  radioGroup: (_, choice, state) => <RadioGroup {...choice} {...on(state)} value={state === 'unchecked' ? 'b' : 'a'}><RadioGroupItem value="a" label="Aéreo" description="Um dia" /></RadioGroup>,
  switch: (_, __, state) => <Switch {...on(state)} checked={Boolean(chosen[state ?? ''])} />,
  dialog: (part, choice) => {
    const own = (name: string) => (name === part ? choice : {})
    return <Dialog open><DialogContent {...own('content')}><DialogHeader {...own('header')}><DialogTitle>Editar</DialogTitle><DialogDescription>Ajuda</DialogDescription></DialogHeader><DialogBody {...own('body')} /><DialogFooter {...own('footer')} /></DialogContent></Dialog>
  },
}
const draw = async (piece: string, { part, choice, state, identity }: { part: string; choice: Record<string, any>; state?: string; identity?: Identity }) => {
  cleanup()
  const content = DRAW[piece]!(part, choice, state)
  await act(async () => { render(identity ? <GenesiScope identity={identity}>{content}</GenesiScope> : content) })
}

it('toda peça do contrato é desenhada aqui', () => expect(Object.keys(DRAW).sort()).toEqual([...PIECES].sort()))

describe.each(PIECES)('%s', (piece) => {
  it('cada parte recebe cada variante', async () => expect(await lost(piece, draw)).toEqual([]))
  it('sem receita própria vale a padrão, dentro e fora do escopo', async () => expect(await wrongDefaults(piece, draw, { merge: cn })).toEqual([]))
  it('os estados prometidos à receita aparecem pelo seletor do guia', async () => expect(await missingStates(piece, draw)).toEqual([]))
})

// O controle: perder uma variante, mesmo a menor de uma parte de dentro, reprova essa parte e só ela
it.each(VARIANTS)('sem %s, a conferência acusa', async (variant) => expect(await lost(variant.split('.')[0]!, draw, { lose: variant })).toEqual(expectedLoss(variant)))
