// Cada vínculo que a conferência promete acusar, plantado de propósito, ao lado do que é legítimo
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SIGNATURE, judgeFrame, judgeIsolation, judgeRequests, judgeSide, judgeText } from './judge.mjs'

const frame = { title: 'Introdução / Boas-vindas · Genesi.', name: 'Genesi. Escolha a tecnologia React Vue', adapters: ['Escolha a tecnologia', 'React', 'Vue'], images: 0, icons: ['./favicon.svg'], description: 'Genesi. Base em React e Vue' }

test('a aba, o nome e o ícone', () => {
  assert.deepEqual(judgeFrame(frame), [])
  const bad = judgeFrame({ title: 'Cores ⋅ Storybook', name: 'Genesi Design System da Syntel', adapters: [], images: 1, icons: [], description: 'O design system da Syntel' })
  assert.equal(bad.length, 5)
  assert.deepEqual(judgeFrame({ ...frame, icons: [], description: undefined }).length, 2)
})
test('o que a página busca', () => {
  assert.deepEqual(judgeRequests('a', ['http://x/assets/a.js', 'data:image/png;base64,x'], 'http://x'), [])
  assert.deepEqual(judgeRequests('a', ['http://x/a.js', 'https://fonts.example/a.css'], 'http://x'), ['a: busca https://fonts.example/a.css, fora do site'])
})
test('o crédito é uma linha de texto, e só no rodapé', () => {
  const footers = [{ text: SIGNATURE, extras: 0 }]
  assert.deepEqual(judgeText('a', { body: 'npm install @genesi/vue\nhttps://github.com/syntelnet/genesi/blob/main/README.md', footers }), [])
  assert.deepEqual(judgeText('a', { body: 'O design system da Syntel', footers: [] }).length, 1)
  assert.deepEqual(judgeText('a', { body: '', footers: [{ text: SIGNATURE, extras: 1 }] }).length, 1)
  assert.deepEqual(judgeText('a', { body: '', footers: [{ text: 'Conheça a Syntel', extras: 0 }] }).length, 1)
  assert.deepEqual(judgeText('a', { body: 'Logotipos da Syntel', footers: [] }, { history: true }), [])
})
test('cada documentação fala só do próprio pacote', () => {
  const seen = { body: "import { Button } from '@genesi/vue/button'", others: ['vue'] }
  assert.equal(judgeSide('Componentes/Ações/Button', seen).length, 1)
  assert.deepEqual(judgeSide('Componentes/Ações/Button', { ...seen, others: ['react'] }), [])
  assert.deepEqual(judgeSide('Contribuir/Arquitetura', seen), [])
})
test('o exemplo não herda nada da página', () => {
  assert.deepEqual(judgeIsolation({ color: 'a', fontFamily: 'b' }, { color: 'a', fontFamily: 'b' }), [])
  assert.equal(judgeIsolation({ color: 'a', fontFamily: 'b' }, { color: 'a', fontFamily: 'c' }).length, 1)
})
