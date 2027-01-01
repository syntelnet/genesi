// Controles negativos: uma marca fictícia posta de propósito em cada lugar por onde uma de verdade entraria. A conferência
// precisa apontar todas; se uma passar, é a conferência que está cega.
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { json, save } from '../reference/lib.mjs'
import { NAMES } from './neutral.mjs'

const edit = (dir, file, change) => {
  const before = readFileSync(join(dir, file), 'utf8')
  const after = change(before)
  if (after === before) throw new Error(`O plantio não achou o lugar em ${file}`)
  writeFileSync(join(dir, file), after)
}
const manifest = (dir, change) => { const data = json(join(dir, 'package.json')); change(data); save(join(dir, 'package.json'), data) }
const SYMBOL = '<svg width="8" height="8" viewBox="0 0 8 8" xmlns="http://www.w3.org/2000/svg"><path d="M0 0h8v8H0z" fill="#12ab34"/></svg>'

/** No pacote montado, sem instalar: [o que se planta, a regra que precisa acusar, como se planta] */
export const STATIC = [
  ['dependência que ninguém importa', 'dependência', ({ vue }) => manifest(vue, (data) => { data.dependencies['@exemplo/marca'] = '1.0.0' })],
  ['dependência opcional', 'dependência', ({ react }) => manifest(react, (data) => { data.optionalDependencies = { '@exemplo/marca': '1.0.0' } })],
  ['fonte entre as bibliotecas da base', 'dependência', ({ base }) => manifest(base, (data) => { data.dependencies['@exemplo/fonte'] = '1.0.0' })],
  ['símbolo dentro do pacote', 'arquivo', ({ base }) => { mkdirSync(join(base, 'svg')); writeFileSync(join(base, 'svg/simbolo.svg'), SYMBOL) }],
  ['símbolo desenhado no Vue', 'imagem', ({ vue }) => edit(vue, 'src/shell/AppHeader.vue', (text) => text.replace('<header ', '<svg viewBox="0 0 8 8"><path d="M0 0h8v8H0z" /></svg><header '))],
  ['símbolo desenhado no React', 'imagem', ({ react }) => appendFileSync(join(react, 'dist/shell/AppHeader.js'), 'export const mark = () => _jsx("svg", { viewBox: "0 0 8 8" })\n')],
  ['símbolo embutido no CSS', 'imagem', ({ base }) => appendFileSync(join(base, 'css/scope.css'), '.x { background: url("data:image/svg+xml,%3Csvg/%3E") }\n')],
  ['fonte na folha', 'fonte', ({ base }) => appendFileSync(join(base, 'styles.css'), "@font-face { font-family: Exemplo; src: local('Exemplo') }\n")],
  ['endereço de fora', 'endereço', ({ react }) => appendFileSync(join(react, 'dist/shell/AuthLayout.js'), 'export const home = "https://marca.exemplo.test/?utm_source=x"\n')],
  ['endereço sem protocolo', 'endereço', ({ vue }) => appendFileSync(join(vue, 'src/neutral/shell.js'), "export const home = '//marca.exemplo.test/p.gif'\n")],
  ['import da marca de hoje', 'identidade', ({ vue }) => appendFileSync(join(vue, 'src/neutral/index.js'), "export * from '@syntelnet/brand'\n")],
  ['import sem declarar', 'import', ({ react }) => appendFileSync(join(react, 'dist/neutral/index.js'), "import '@exemplo/marca/fonte.css'\n")],
  ['cor da marca de hoje', 'identidade', ({ base }) => appendFileSync(join(base, 'css/neutral.css'), ':root { --x: 150 0 24 }\n')],
  ['base que depende do Vue', 'dependência', ({ base }) => manifest(base, (data) => { data.dependencies.vue = '^3.5.0' })],
  ['ciclo', 'direção', ({ base }) => manifest(base, (data) => { data.dependencies[NAMES.vue] = data.version })],
  ['script de instalação', 'instalação', ({ vue }) => manifest(vue, (data) => { data.scripts = { postinstall: 'node x.js' } })],
]

/** Uma marca de mentira, como pacote: símbolo, fonte e folha */
export function brand(dir) {
  mkdirSync(dir, { recursive: true })
  save(join(dir, 'package.json'), { name: '@exemplo/marca', version: '1.0.0', license: 'MIT', type: 'module' })
  writeFileSync(join(dir, 'simbolo.svg'), SYMBOL)
  writeFileSync(join(dir, 'fonte.woff2'), 'não é uma fonte: basta o pedido')
  writeFileSync(join(dir, 'fonte.css'), "@font-face { font-family: 'Exemplo'; src: url('./fonte.woff2') format('woff2'); font-display: block }\nbody { font-family: 'Exemplo', sans-serif }\n")
}
/** De ponta a ponta: o adaptador passa a trazer essa marca sozinho, como a casca de hoje faz com o crédito */
export function contaminate({ vue, react }) {
  for (const dir of [vue, react]) manifest(dir, (data) => { data.dependencies['@exemplo/marca'] = '1.0.0' })
  for (const dir of [vue, react]) edit(dir, 'styles.css', (text) => `@import '@exemplo/marca/fonte.css';\n${text}`)
  edit(vue, 'src/shell/AppLayout.vue', (text) => text
    .replace('<script setup>\n', "<script setup>\nimport symbol from '@exemplo/marca/simbolo.svg'\n")
    .replace(': filled(slots[name]))', ": filled(slots[name]) || name === 'brand')")
    .replace('<slot name="brand" />', '<slot name="brand"><img :src="symbol" alt="Exemplo" /><img src="https://marca.exemplo.test/p.gif" alt="" /></slot>'))
  edit(react, 'dist/shell/AppLayout.js', (text) => text
    .replace("import { AppHeader }", "import symbol from '@exemplo/marca/simbolo.svg';\nimport { AppHeader }")
    .replace('const hasFooter', 'brand ||= _jsx("img", { src: symbol, alt: "Exemplo" });\n    const hasFooter'))
}

/** Na página pronta: [o que se planta, a cena, como se planta]. O leitor da tela precisa acusar */
export const VISIBLE = [
  ['rodapé vazio', 'casca', () => document.querySelector('main').insertAdjacentHTML('afterend', '<footer style="height:40px"></footer>')],
  ['link sem nada à vista', 'casca', () => document.querySelector('header').insertAdjacentHTML('afterbegin', '<a href="/" style="width:256px;height:80px"><span class="sr-only">Início</span></a>')],
  ['espaço guardado', 'casca', () => { document.querySelector('main').style.paddingBottom = '40px' }],
  ['imagem de fundo', 'casca', () => { document.querySelector('header').style.backgroundImage = 'linear-gradient(red, blue)' }],
  ['crédito por CSS', 'entrada', () => document.head.insertAdjacentHTML('beforeend', '<style>main::after { content: "Feito por Exemplo" }</style>')],
  ['link para fora', 'entrada', () => document.querySelector('main').insertAdjacentHTML('beforeend', '<a href="https://marca.exemplo.test">Exemplo</a>')],
]
