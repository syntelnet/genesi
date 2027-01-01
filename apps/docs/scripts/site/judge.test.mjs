// Cada vínculo que a conferência promete acusar, plantado de propósito, ao lado do que é legítimo
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { SIGNATURE, drawings, judgeFiles, judgeFrame, judgeIndex, judgeIsolation, judgeRequests, judgeSide, judgeText } from './judge.mjs'

const symbol = readFileSync(new URL('../../../../packages/brand/svg/syntel-symbol.svg', import.meta.url), 'utf8')
const ours = readFileSync(new URL('../../public/favicon.svg', import.meta.url), 'utf8')
const marks = drawings([symbol])
const frame = { title: 'Introdução / Boas-vindas · Genesi.', name: 'Genesi. Escolha a tecnologia React Vue', adapters: ['Escolha a tecnologia', 'React', 'Vue'], images: 0, icons: [{ href: './favicon.svg', text: ours }], description: 'Genesi. Base em React e Vue' }

test('a aba, o nome e o ícone', () => {
  assert.ok(marks.length)
  assert.deepEqual(judgeFrame(frame, marks), [])
  const bad = judgeFrame({ title: 'Cores ⋅ Storybook', name: 'Genesi Design System da Syntel', adapters: [], images: 1, icons: [{ href: 'brand.svg', text: symbol }], description: 'O design system da Syntel' }, marks)
  assert.equal(bad.length, 5)
  assert.deepEqual(judgeFrame({ ...frame, icons: [], description: undefined }, marks).length, 2)
})
test('página e peça da marca no índice', () => {
  assert.deepEqual(judgeIndex(['Introdução/Boas-vindas', 'Componentes/Ações/Button', 'Padrões e exemplos/Site/SiteHeader']), [])
  assert.equal(judgeIndex(['Marca/Logotipo', 'Compatibilidade/BrainRed', 'Compatibilidade/SyntelCredit', 'Compatibilidade/Entrada publicada', 'Marca/Logotipo']).length, 4)
  assert.deepEqual(judgeIndex([]), ['o índice está vazio'])
})
test('logotipo e fonte entre os arquivos, mesmo dentro do JavaScript', () => {
  assert.deepEqual(judgeFiles([{ path: 'assets/a.js', text: "import '@syntelnet/ui-vue/button' // MIT (c) Syntel Soluções" }, { path: 'assets/printer.js', text: '' }, { path: 'favicon.svg', text: ours }], marks), [])
  assert.equal(judgeFiles([{ path: 'brand/x.svg' }, { path: 'assets/inter-latin-wght-normal-a1.woff2' }, { path: 'react/assets/archivo-latin-wdth.woff2' }, { path: 'assets/x.js', text: `const a = '${symbol.replaceAll('\n', '')}'` }], marks).length, 4)
})
test('o que a página busca', () => {
  assert.deepEqual(judgeRequests('a', ['http://x/assets/a.js', 'data:image/png;base64,x', 'http://x/sb-common-assets/nunito-sans-bold.woff2'], 'http://x'), [])
  assert.equal(judgeRequests('a', ['http://x/assets/inter-latin.woff2', 'https://fonts.example/a.css', 'http://x/brand/syntel-symbol.svg'], 'http://x').length, 3)
})
test('o crédito é uma linha de texto, e só no rodapé', () => {
  const footers = [{ text: SIGNATURE, extras: 0 }]
  assert.deepEqual(judgeText('a', { body: 'npm install @syntelnet/ui-vue\nhttps://github.com/syntelnet/genesi/blob/main/README.md', footers }), [])
  assert.deepEqual(judgeText('a', { body: 'O design system da Syntel', footers: [] }).length, 1)
  assert.deepEqual(judgeText('a', { body: 'O símbolo Brain-Red', footers: [] }).length, 1)
  assert.deepEqual(judgeText('a', { body: '', footers: [{ text: SIGNATURE, extras: 1 }] }).length, 1)
  assert.deepEqual(judgeText('a', { body: '', footers: [{ text: 'Conheça a Syntel', extras: 0 }] }).length, 1)
  assert.deepEqual(judgeText('a', { body: 'Logotipos da Syntel', footers: [] }, { history: true }), [])
})
test('cada documentação fala só do próprio pacote', () => {
  const seen = { body: "import { Button } from '@syntelnet/ui-vue/button'", others: ['vue'] }
  assert.equal(judgeSide('Componentes/Ações/Button', seen).length, 1)
  assert.deepEqual(judgeSide('Componentes/Ações/Button', { ...seen, others: ['react'] }), [])
  assert.deepEqual(judgeSide('Contribuir/Arquitetura', seen), [])
})
test('o exemplo não herda nada da página', () => {
  assert.deepEqual(judgeIsolation({ color: 'a', fontFamily: 'b' }, { color: 'a', fontFamily: 'b' }), [])
  assert.equal(judgeIsolation({ color: 'a', fontFamily: 'b' }, { color: 'a', fontFamily: 'c' }).length, 1)
})
