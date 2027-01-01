// Cada variante de cada parte chega à receita, dentro e fora de um escopo. O que se mede está em packages/recipes/test/propagation.js,
// e é o mesmo no React; aqui fica só como se desenha cada peça no Vue
import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { publishedNative } from '@syntelnet/recipes/experimental'
import { PIECES, VARIANTS, expectedLoss, lost, missingStates, wrongDefaults } from '../../recipes/test/propagation.js'
import { Button, Checkbox, cn, Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, FormField, Input, RadioGroup, RadioGroupItem, Surface, Switch } from '../src'
import { GenesiScope } from '../src/experimental'

const Icon = () => h('svg')
const on = (state) => ({ disabled: state === 'disabled' || undefined, 'aria-invalid': state === 'invalid' ? 'true' : undefined })
const chosen = { checked: true, unchecked: false, indeterminate: 'indeterminate' }
/** Cada peça inteira, com a variante na parte pedida e o estado, se houver */
const DRAW = {
  button: (_, choice, state) => h(Button, { ...choice, ...on(state), loading: state === 'busy' || _ === 'spinner' }, () => 'Salvar'),
  input: (_, choice, state) => h(Input, { ...choice, ...on(state), icon: Icon }),
  field: (part, { inline, over }) => [h(FormField, { label: 'Nome', optional: true, inline, count: over ? 9 : 1, limit: 5, [part === 'description' ? 'description' : 'error']: 'Texto' }, { default: ({ field }) => h('input', field) })],
  surface: (_, choice) => h(Surface, choice),
  checkbox: (_, choice, state) => h(Checkbox, { ...on(state), modelValue: chosen[state] ?? true }),
  radioGroup: (_, choice, state) => h(RadioGroup, { ...choice, ...on(state), modelValue: state === 'unchecked' ? 'b' : 'a' }, () => h(RadioGroupItem, { value: 'a', label: 'Aéreo', description: 'Um dia' })),
  switch: (_, choice, state) => h(Switch, { ...on(state), modelValue: chosen[state] ?? false }),
  dialog: (part, choice) => { const own = (name) => (name === part ? choice : {}); return h(Dialog, { open: true }, () => h(DialogContent, own('content'), () => [h(DialogHeader, own('header'), () => [h(DialogTitle, () => 'Editar'), h(DialogDescription, () => 'Ajuda')]), h(DialogBody, own('body')), h(DialogFooter, own('footer'))])) },
}
let mounted
const clean = () => { mounted?.unmount(); mounted = null }
afterEach(clean)
const draw = async (piece, { part, choice, state, identity }) => {
  clean()
  const content = () => DRAW[piece](part, choice, state)
  mounted = mount({ render: () => (identity ? h(GenesiScope, { identity }, content) : content()) }, { attachTo: document.body })
  await nextTick()
}

it('toda peça do contrato é desenhada aqui', () => expect(Object.keys(DRAW).sort()).toEqual([...PIECES].sort()))

describe.each(PIECES)('%s', (piece) => {
  it('cada parte recebe cada variante', async () => expect(await lost(piece, draw)).toEqual([]))
  it('sem receita própria vale a padrão, e fora do escopo, a publicada', async () => expect(await wrongDefaults(piece, draw, { merge: cn, own: publishedNative })).toEqual([]))
  it('os estados prometidos à receita aparecem pelo seletor do guia', async () => expect(await missingStates(piece, draw)).toEqual([]))
})

// O controle: perder uma variante, mesmo a menor de uma parte de dentro, reprova essa parte e só ela
it.each(VARIANTS)('sem %s, a conferência acusa', async (variant) => expect(await lost(variant.split('.')[0], draw, { lose: variant })).toEqual(expectedLoss(variant)))
