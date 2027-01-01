import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { validateRecipes } from '@genesi/recipes/check'
import { validateIdentity } from '@genesi/tokens'
import { mar } from './src/index.js'

const identity = JSON.parse(readFileSync(new URL('identity.json', import.meta.url), 'utf8'))

test('os valores: papéis completos e contraste suficiente', () => {
  assert.deepEqual(validateIdentity(identity), { errors: [], warnings: [] })
})
test('as receitas: peças e partes que existem, e foco à vista', () => {
  assert.deepEqual(validateRecipes(mar), { errors: [], warnings: [] })
})
test('os valores e as receitas têm o mesmo nome', () => {
  assert.equal(mar.name, identity.name)
})
