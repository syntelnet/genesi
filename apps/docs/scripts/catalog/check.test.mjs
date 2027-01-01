// Cada defeito que a conferência promete achar, plantado num trecho pequeno, ao lado do certo
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkFiles, checkImports, checkLibraries, checkLinks, checkNames, checkPieces, checkRetired, checkTags, codeBlocks, emptySections, genesiImports, jsxTags, propertyTable, vueTags } from './check.mjs'
import { sampleOf } from './sample.mjs'
import { pageText } from './text.mjs'

const props = [{ name: 'variant', values: ['default', 'outline'] }, { name: 'iconOnly' }]
const piece = (more = {}) => ({
  name: 'Button', path: 'button', exported: true, argTypes: {}, docs: { guide: { recipe: 'button', anatomy: { root: 'O botão' }, choices: [['Principal', { variant: 'default' }], ['Outra', { variant: 'outline' }]], limits: 'Só estas' } },
  vue: { entry: 'x', needs: [], components: { Button: { props: [...props, { name: 'open' }, { name: 'kind', deprecated: 'use variant' }], events: ['update:open'] } } }, react: { needs: [], components: { Button: { props, inherits: true }, Tag: { props: [] } } }, ...more,
})
const anatomy = { button: { root: { variants: { variant: ['default', 'outline'] } } } }
const vue = propertyTable([piece()], 'vue')
const react = propertyTable([piece()], 'react')

test('Vue: propriedade inventada e descontinuada', () => {
  assert.deepEqual(checkTags(vueTags('<Button variant="outline" icon-only aria-label="Apagar" :disabled="x" @click="y" v-model:open="z" class="ml-2" />'), vue, 'a'), [])
  assert.deepEqual(checkTags(vueTags('<Button color="red" />'), vue, 'a'), ['a: Button não tem a propriedade "color"'])
  assert.deepEqual(checkTags(vueTags('<script setup>\nconst a = 1\n</script>\n<template><div><Button :kind="a" /></div></template>'), vue, 'a'), ['a: Button usa "kind", descontinuado: use variant'])
  assert.deepEqual(checkTags(vueTags('<Button color="red" kind="x" />'), vue, 'a', { strict: false }).length, 1, 'nas histórias, só o que saiu')
})
test('React: atributo nativo só em quem o aceita', () => {
  assert.deepEqual(checkTags(jsxTags('<Button iconOnly aria-label="Apagar" onClick={() => {}} className="ml-2" />'), react, 'a'), [])
  assert.deepEqual(checkTags(jsxTags('<Button tone="danger">Apagar</Button>'), react, 'a'), ['a: Button não tem a propriedade "tone"'])
  assert.deepEqual(checkTags(jsxTags('<Tag role="status">Novo</Tag>'), react, 'a'), ['a: Tag não tem a propriedade "role"'])
})
test('valor que a propriedade não aceita', () => {
  assert.deepEqual(checkTags(vueTags('<Button variant="perigo" />'), vue, 'a'), ['a: Button não aceita variant="perigo"; há default, outline'])
  assert.deepEqual(checkTags(jsxTags('<Button variant="perigo" />'), react, 'a'), ['a: Button não aceita variant="perigo"; há default, outline'])
  assert.deepEqual(checkTags(vueTags('<Button :variant="shape" />'), vue, 'a'), [], 'valor calculado não se confere aqui')
})
test('caminho que não é público e nome que ele não exporta', () => {
  const imports = genesiImports("import { Button, buttonVariants as shape } from '@genesi/vue/button'\nimport { Chip } from '@genesi/vue/button'\nimport '@genesi/vue/src/x'")
  assert.deepEqual(checkImports(imports, { '@genesi/vue/button': ['Button', 'buttonVariants'] }, 'a'), ['a: @genesi/vue/button não exporta Chip', 'a: @genesi/vue/src/x não é um caminho público'])
})
test('nome entre crases, fora dos blocos de código', () => {
  const text = 'Use `Button`, e não `FormSection`.\n```js\n`Nada`\n```\n`<FormSection />`'
  assert.deepEqual(checkNames(text, new Set(['Button']), 'a'), ['a:1: `FormSection` não existe'])
})
test('links do Storybook, em todas as formas', () => {
  const text = "docsHref('Componentes/Button') docsHref('Componentes/Botao') path=\"/story/componentes-botao--livre\"\n[x](?path=/docs/componentes-button--visão-geral) [y](?path=/docs/fundamentos-cor--visão-geral) [z](./iframe.html?id=framework-lab--playground&viewMode=story)"
  assert.deepEqual(checkLinks(text, ['componentes-button'], 'a'), ['a:1: a página componentes-botao não existe', 'a:2: a página framework-lab não existe', 'a:1: a página componentes-botao não existe', 'a:2: a página fundamentos-cor não existe'])
})
test('biblioteca que a tabela esquece, e a que ela inventa', () => {
  const pieces = [{ path: 'inertia', vue: { needs: [{ library: '@inertiajs/vue3' }, { library: '@tanstack/vue-table' }] } }, { path: 'tag', vue: { needs: [] } }]
  assert.deepEqual(checkLibraries('| `inertia` (adaptador) | `npm install @inertiajs/vue3` |\n| `tag` | `npm install chart.js` |', pieces, 'vue', 'a'), ['a: inertia pede "@inertiajs/vue3 @tanstack/vue-table", e a tabela diz "@inertiajs/vue3"', 'a: tag pede "nada", e a tabela diz "chart.js"'])
})
test('guia do piloto: parte esquecida, parte que não existe, valor inventado, variante sem aparecer', () => {
  assert.deepEqual(checkPieces([piece()], anatomy), [])
  const guide = { recipe: 'button', anatomy: { rot: 'x' }, choices: [['Perigo', { variant: 'danger' }], ['Cor', { color: 'red' }]], limits: 'x' }
  const errors = checkPieces([piece({ docs: { guide } })], anatomy).join('\n')
  for (const expected of ['falta descrever a parte "root"', 'descreve a parte "rot", que a receita não tem', 'variant="danger"; há default, outline', 'Button.color, que não existe no Vue', 'Button.color, que não existe no React', 'não mostra default, outline']) assert.ok(errors.includes(expected), expected)
  assert.match(checkPieces([piece({ argTypes: { variant: { options: ['default'] } } })], anatomy)[0], /oferece default na história e default, outline nos tipos/)
  assert.match(checkPieces([piece({ exported: false, react: undefined, docs: {} })], anatomy).join(), /não exporta a peça da história.*não é um caminho público/)
})
test('peça e página que gravariam o mesmo arquivo em texto', () => {
  const pages = [{ slug: 'path-identity', title: 'Identidade e receitas' }]
  assert.deepEqual(checkFiles([{ slug: 'identity', name: 'Identity' }], pages), [])
  assert.deepEqual(checkFiles([{ slug: 'path-identity', name: 'Identity' }], pages), ['llms/path-identity.md: serve a Identity e a Identidade e receitas'])
})
test('página em texto: abas, tabelas, exemplos e links viram Markdown', () => {
  const source = "import { X } from './kit.jsx'\n\n<Meta title=\"Introdução/A\" />\n\n<Unstyled>\n<PageIntro eyebrow=\"x\" title=\"A\">\n  Texto.\n</PageIntro>\n</Unstyled>\n\n<Example name=\"Button\" />\n\n<RefTable\n  head={['a', 'b']}\n  rows={[\n    ['1', '`x|y`'],\n  ]}\n/>\n[l](?path=/docs/a--visão-geral)"
  const text = pageText(source, { Button: { vue: '<Button />', react: '<Button />' } }, { vue: { Button: 'vue' }, react: { Button: 'tsx' } })
  assert.match(text, /^# A\n\nTexto\./)
  assert.match(text, /\*\*Vue\*\*\n\n```vue\n<Button \/>\n```\n\n\*\*React\*\*\n\n```tsx/)
  assert.match(text, /\| 1 \| `x\\\|y` \|/)
  assert.match(text, /\]\(https:\/\/syntelnet\.github\.io\/genesi\/\?path=/)
  assert.doesNotMatch(text.replace(/```[\s\S]*?```/g, ''), /<[A-Z]/)
  assert.deepEqual(codeBlocks('a\n```vue\n<Button />\n```')[0], { language: 'vue', code: '<Button />\n', line: 3 })
})
test('guia que cita propriedade descontinuada', () => {
  const text = (one) => one.docs.guide.use
  assert.deepEqual(checkRetired([piece({ file: 'a', docs: { guide: { use: 'Com `variant` e `Button`.' } } })], text), [])
  assert.deepEqual(checkRetired([piece({ file: 'a', docs: { guide: { use: 'Com `kind`.' } } })], text), ['a: o texto cita `kind`, descontinuado: use variant'])
})
test('versão em texto: o import do exemplo fica, e seção vazia é acusada', () => {
  const source = "import * as S from './A.stories.js'\n<Meta title=\"Introdução/A\" />\n## Um\n\n```vue\nimport { ref } from 'vue'\n```\n\n## Dois\n\n<Story of={S.Lista} />\n\n## Três\n\n<Story of={S.Foto} />"
  const text = pageText(source, {}, {}, { Lista: [['Botão', 'Verbo']] })
  assert.match(text, /import \{ ref \} from 'vue'/)
  assert.doesNotMatch(text, /import \* as S/)
  assert.match(text, /- \*\*Botão:\*\* Verbo/)
  assert.match(text, /Demonstração visual/)
  assert.deepEqual(emptySections(text), [])
  assert.deepEqual(emptySections('# A\n\n## B\n\n## C\n\n### D\n\ntexto\n\n## E\n'), ['B', 'E'])
})
test('trecho de uma história leva junto só o que ela usa', () => {
  const source = "import { toast } from '.'\nexport default { title: 'x' }\nconst other = 1\nconst show = () => toast({})\nexport const Tipos = { render: () => <a onClick={show} /> }\nexport const Outra = {}"
  assert.equal(sampleOf(source), "const show = () => toast({})\n\nexport const Tipos = { render: () => <a onClick={show} /> }")
})
