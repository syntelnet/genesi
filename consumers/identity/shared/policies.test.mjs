// As preferências de cada identidade, conferidas por ela, no projeto dela, com o pacote instalado: node --test src/policies.test.mjs
import assert from 'node:assert/strict'
import test from 'node:test'
import { classesOf, validateRecipes } from '@genesi/recipes/check'
import { norte } from './norte.js'
import { sul } from './sul.js'

/** Onde a regra foi quebrada: "surface.root" */
const where = (identity, breaks) => [...new Set(classesOf(identity).filter(breaks).map(({ piece, part }) => `${piece}.${part}`))]
const policies = {
  'Norte: sombra só na janela': [norte, ({ piece, classes }) => piece !== 'dialog' && /\bshadow-/.test(classes)],
  // O círculo da opção é o que a distingue da caixa: fica
  'Norte: nada de pílula': [norte, ({ piece, classes }) => piece !== 'radioGroup' && /\brounded-full\b/.test(classes)],
  'Sul: nada reto': [sul, ({ part, piece, classes }) => part === 'root' && ['button', 'input', 'textarea', 'surface', 'checkbox', 'switch'].includes(piece) && !/\bsul-(?:button|input|surface|box|switch)\b/.test(classes)],
}

for (const identity of [norte, sul]) test(`${identity.name}: receitas válidas`, () => assert.deepEqual(validateRecipes(identity), { errors: [], warnings: [] }))
for (const [name, [identity, breaks]] of Object.entries(policies)) test(name, () => assert.deepEqual(where(identity, breaks), []))
test('cada preferência acusa quem a contraria', () => {
  const [flat, square, round] = Object.values(policies).map(([, breaks]) => breaks)
  const other = { name: 'outra', recipes: { surface: { root: () => 'bg-card shadow-lg' }, button: { root: () => 'rounded-full' } } }
  assert.deepEqual(where(other, flat), ['surface.root'])
  // A chave que ninguém trocou é a padrão, uma pílula: a preferência também acusa o que faltou declarar
  assert.deepEqual(where(other, square), ['button.root', 'switch.root', 'switch.thumb'])
  assert.deepEqual(where(norte, round), ['button.root', 'input.root', 'textarea.root', 'surface.root', 'checkbox.root', 'switch.root'])
})
