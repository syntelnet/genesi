// Gera os tokens a partir de src/palette.json, src/light.json e src/dark.json (formato do W3C, Design Tokens):
//   dist/tokens.css   variáveis CSS do tema claro (:root) e do escuro (.dark), para qualquer projeto web
//   dist/tokens.js    os mesmos valores em JavaScript: hex para o React Native, variáveis para o preset do Tailwind 3
//   dist/tokens.d.ts  os tipos de tokens.js, com o nome de cada token
//   dist/theme.css    o tema do Tailwind 4 (@theme, plugins e utilitários), com as mesmas variáveis
// A paleta é a referência (os tons do Carbon): os tokens por papel apontam para ela, e ela não vira variável CSS.
// Cores viram "r g b" nas variáveis, para o Tailwind aplicar transparência: rgb(var(--primary) / 0.5).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { proseColors } from '../src/prose.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (name) => JSON.parse(readFileSync(join(root, 'src', name), 'utf8'))

// { grupo: { nome: { $value } } } → { 'grupo.nome': { name, type, value } }; $type do grupo vale para os filhos
function flatten(tree) {
  const out = {}
  for (const [group, members] of Object.entries(tree)) {
    if (group.startsWith('$')) continue
    for (const [name, token] of Object.entries(members)) {
      if (name.startsWith('$')) continue
      out[`${group}.${name}`] = { name, type: token.$type ?? members.$type, value: token.$value }
    }
  }
  return out
}

const alias = (value) => typeof value === 'string' && value.match(/^\{(.+)\}$/)?.[1]
const channels = (hex) => {
  const n = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16)).join(' ')
}

const palette = flatten(read('palette.json'))
const light = flatten(read('light.json'))
const dark = { ...light, ...flatten(read('dark.json')) }
const names = new Set()
for (const { name } of Object.values(light)) {
  if (names.has(name)) throw new Error(`Token repetido: ${name}`)
  names.add(name)
}
for (const [path, token] of Object.entries(dark)) if (!light[path]) throw new Error(`O escuro tem um token que o claro não tem: ${path}`)

// Valor da variável CSS: cor em canais, apelido de outro token como var(--outro), tom da paleta pelo valor, o resto como está
function cssValue(tokens, token) {
  const target = alias(token.value)
  if (target && palette[target]) return channels(palette[target].value)
  if (target) {
    if (!tokens[target]) throw new Error(`Apelido sem destino: {${target}}`)
    return `var(--${tokens[target].name})`
  }
  return token.type === 'color' ? channels(token.value) : token.value
}
// Valor final, sem apelidos (para o React Native)
function resolved(tokens, token) {
  const target = alias(token.value)
  if (target && palette[target]) return palette[target].value
  return target ? resolved(tokens, tokens[target]) : token.value
}

const vars = (tokens, only) =>
  Object.fromEntries(Object.entries(tokens).filter(([path]) => !only || only.has(path)).map(([, t]) => [`--${t.name}`, cssValue(tokens, t)]))
// No escuro saem os tokens trocados e os que dependem de outros: uma variável como --card-foreground: var(--foreground) é
// resolvida onde é declarada; sem repetir no .dark, um trecho escuro dentro de página clara herdaria o valor claro
const changed = new Set(Object.keys(flatten(read('dark.json'))))
const aliases = Object.keys(light).filter((path) => {
  const target = alias(light[path].value)
  return (target && !palette[target]) || String(light[path].value).includes('var(')
})
const darkNames = new Set([...changed, ...aliases])
const lightVars = vars(light)
const darkVars = vars(dark, darkNames)
const values = (tokens) => Object.fromEntries(Object.values(tokens).map((t) => [t.name, resolved(tokens, t)]))

const block = (selector, scheme, list) =>
  `${selector} {\n  color-scheme: ${scheme};\n${Object.entries(list).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}\n`

// Campos sobem um tom dentro de camadas, para continuarem visíveis
const fields = `
/* Dentro de uma camada, o campo sobe um tom */
.on-layer { --field: var(--field-on-layer); }
/* Sobre o fundo cinza da página (claro), o campo é branco; no escuro, o fundo é o de sempre */
.on-page { --field: var(--field-on-layer); }
.dark .on-page { --field: var(--layer); }
/* Dentro de um painel: cinza no claro; no escuro, um tom acima do painel */
.on-card { --field: var(--layer); }
.dark .on-card { --field: var(--field-on-layer); }
`

// Impressão: papel é sempre claro e branco, a folha tem margem, nada é cortado no meio e o link mostra o endereço.
// Vale para qualquer projeto (tokens.css) e entra também no preset do Tailwind 3 e no tema do Tailwind 4.
const printLight = Object.keys(darkVars).map((name) => `    ${name}: ${lightVars[name]};`).join('\n')
const print = `
/* Impressão: o tema escuro volta ao claro, o fundo cinza da página fica branco e o que só serve na tela sai */
@media print {
  @page { margin: 16mm 14mm; }
  .dark {
    color-scheme: light;
${printLight}
  }
  :root, .dark { --page: ${lightVars['--background']}; }
  h1, h2, h3, h4 { break-after: avoid; }
  tr, img, svg, figure, blockquote, pre { break-inside: avoid; }
  thead { display: table-header-group; }
  p { orphans: 3; widows: 3; }
  .material-frosted { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; background-color: rgb(var(--glass)) !important; }
  *, ::before, ::after { animation: none !important; transition: none !important; }
  /* Link para outro site mostra o endereço, que no papel não dá para clicar */
  .print-url[href^="http"]::after, .prose-genesi a[href^="http"]::after { content: " (" attr(href) ")"; font-size: 0.85em; color: rgb(var(--muted-foreground)); word-break: break-all; }
  /* Cores de fundo que carregam sentido (gráfico, marca): saem mesmo com "imprimir fundos" desligado */
  .print-color-exact { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
`

mkdirSync(join(root, 'dist'), { recursive: true })
const header = '/* Gerado por scripts/build.mjs a partir de src/*.json. Não editar à mão. */\n'
const tokensCss = block(':root', 'light', lightVars) + block('.dark', 'dark', darkVars) + fields + print
writeFileSync(join(root, 'dist/tokens.css'), header + tokensCss)
const paletteValues = Object.fromEntries(Object.values(palette).map((t) => [t.name, t.value]))
writeFileSync(
  join(root, 'dist/tokens.js'),
  header +
    `/** Valores finais em cada tema (hex e medidas), para o React Native e para quem não usa CSS. */\n` +
    `export const light = ${JSON.stringify(values(light), null, 2)}\n` +
    `export const dark = ${JSON.stringify(values(dark), null, 2)}\n` +
    `/** Variáveis CSS de cada tema; no escuro, só as que mudam. */\n` +
    `export const vars = ${JSON.stringify({ light: lightVars, dark: darkVars }, null, 2)}\n` +
    `/** Paleta de referência (tons do Carbon e da marca). Para montar um tema; nas telas, use os nomes por papel. */\n` +
    `export const palette = ${JSON.stringify(paletteValues, null, 2)}\n`,
)

// Tipos de tokens.js: o nome de cada token, para o editor completar e reclamar de nome errado
const union = (list) => list.map((name) => `'${name}'`).join(' | ')
writeFileSync(
  join(root, 'dist/tokens.d.ts'),
  header +
    `export type TokenName = ${union([...names])}\n` +
    `export type PaletteName = ${union(Object.keys(paletteValues))}\n` +
    `/** Valores finais do tema claro (hex e medidas) */\nexport declare const light: Record<TokenName, string>\n` +
    `/** Valores finais do tema escuro */\nexport declare const dark: Record<TokenName, string>\n` +
    `/** Variáveis CSS de cada tema; no escuro, só as que mudam */\nexport declare const vars: { light: Record<\`--\${TokenName}\`, string>; dark: Partial<Record<\`--\${TokenName}\`, string>> }\n` +
    `/** Paleta de referência */\nexport declare const palette: Record<PaletteName, string>\n`,
)

// Tailwind 4: o mesmo tema do preset, em CSS. Cores pelo nome (bg-primary, text-muted-foreground), cantos por papel,
// sombra só como linha ou no que flutua, curva do Carbon, fontes, os mesmos plugins e o vidro fosco. Com o ui-vue, entra
// por @syntelnet/ui-vue/styles.css; sem ele, o projeto importa depois do Tailwind:
//   @import 'tailwindcss';
//   @import '@syntelnet/tokens/theme.css';
const internal = (name) => name.startsWith('syntax-') || name.startsWith('glass') || name === 'field-on-layer'
const colorNames = Object.values(light).filter((t) => t.type === 'color' && !internal(t.name)).map((t) => t.name)
const frosted = 'blur(var(--glass-blur)) saturate(1.8) brightness(1.05)'
const theme = `${header}/* Tema do Genesi para o Tailwind 4. As variáveis dos dois temas vêm de tokens.css; o escuro vale com .dark no <html>. */
@import './tokens.css';

/* Os mesmos plugins do preset do Tailwind 3: campos, texto longo (Prose) e as entradas e saídas das janelas */
@plugin '@tailwindcss/forms';
@plugin '@tailwindcss/typography';
@plugin 'tailwindcss-animate';

@custom-variant dark (&:where(.dark, .dark *));

@theme inline {
${colorNames.map((name) => `  --color-${name}: rgb(var(--${name}));`).join('\n')}
  --font-sans: 'Inter Variable', ui-sans-serif, system-ui, sans-serif;
  --font-heading: 'Archivo Variable', 'Arial Narrow', ui-sans-serif, system-ui, sans-serif;
  --radius-xs: var(--radius);
  --radius-sm: var(--radius);
  --radius-md: var(--radius);
  --radius-lg: var(--radius);
  --radius-xl: var(--radius);
  --radius-2xl: var(--radius);
  --radius-control: var(--corner-control);
  --radius-surface: var(--corner-surface);
  --radius-window: var(--corner-window);
  --shadow-xs: var(--shadow-line);
  --shadow-sm: var(--shadow-line);
  --shadow-md: var(--shadow-float);
  --shadow-lg: var(--shadow-float);
  --shadow-xl: var(--shadow-float);
  --default-transition-timing-function: cubic-bezier(0.2, 0, 0.38, 0.9);
  --ease-carbon: cubic-bezier(0.2, 0, 0.38, 0.9);
  --animate-pop: pop 0.3s cubic-bezier(0.2, 0, 0.38, 0.9);
  --animate-saved: saved 1.6s ease-out;
  --animate-accordion-down: accordion-down 0.2s ease-out;
  --animate-accordion-up: accordion-up 0.2s ease-out;

  @keyframes accordion-down {
    from { height: 0; }
    to { height: var(--reka-accordion-content-height); }
  }
  @keyframes accordion-up {
    from { height: var(--reka-accordion-content-height); }
    to { height: 0; }
  }
  @keyframes pop {
    0% { transform: scale(0.4); opacity: 0; }
    60% { transform: scale(1.2); opacity: 1; }
    100% { transform: scale(1); }
  }
  @keyframes saved {
    from { background-color: rgb(var(--success) / 0.18); }
  }
}

@layer base {
  * { border-color: rgb(var(--border)); }
  body { background-color: rgb(var(--background)); color: rgb(var(--foreground)); }
  h1, h2, h3 { font-family: var(--font-heading); font-variation-settings: 'wdth' 75; word-spacing: 0.08em; }
  @media (prefers-reduced-motion: reduce) {
    *, ::before, ::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
  }
}

/* Archivo estreita: títulos, menus e números grandes */
@utility font-heading {
  font-family: var(--font-heading);
  font-variation-settings: 'wdth' 75;
}

/* Vidro fosco: só o fundo fica translúcido; o texto de apoio, o link e o foco sobem um tom. Sólido sem suporte ou com menos transparência */
@utility material-frosted {
  background-color: rgb(var(--glass));
  @supports ((-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px))) {
    background-color: rgb(var(--glass) / calc(var(--glass-alpha) + var(--glass-lift, 0)));
    -webkit-backdrop-filter: ${frosted};
    backdrop-filter: ${frosted};
    --muted-foreground: var(--glass-muted-foreground);
    --link: var(--glass-link);
    --ring: var(--glass-link);
  }
  @media (prefers-reduced-transparency: reduce) {
    background-color: rgb(var(--glass));
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    --muted-foreground: inherit;
    --link: inherit;
    --ring: inherit;
  }
}

/* Texto longo (Prose): as cores do plugin de tipografia seguem o tema */
@utility prose-genesi {
${Object.entries(proseColors).map(([key, name]) => `  --tw-prose-${key}: rgb(var(--${name}));`).join('\n')}
  & :where(h1, h2, h3, h4):not(:where(.not-prose *)) {
    font-family: var(--font-heading);
    font-variation-settings: 'wdth' 75;
    font-weight: 600;
  }
  & :where(a):not(:where(.not-prose *)) { font-weight: 400; text-underline-offset: 4px; }
}

/* Item que acompanha o ponteiro ao arrastar (SortableList) */
@utility sortable-dragging {
  cursor: grabbing;
  background-color: rgb(var(--layer));
  box-shadow: var(--shadow-float);
  opacity: 1 !important;
}

/* Barra fina enquanto a lista busca dados no servidor */
@utility loading-bar {
  background: linear-gradient(90deg, transparent, rgb(var(--ring)), transparent) 0 0 / 40% 100% no-repeat;
  animation: loading-bar 1.1s ease-in-out infinite;
}

@keyframes loading-bar {
  from { background-position: -70% 0; }
  to { background-position: 170% 0; }
}

@utility scrollbar-thin {
  scrollbar-width: thin;
  scrollbar-color: rgb(var(--muted-foreground) / 0.2) transparent;
}

@utility scrollbar-none {
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
}
`
writeFileSync(join(root, 'dist/theme.css'), theme)
console.log(`tokens: ${names.size} no claro, ${changed.size} trocados no escuro, ${darkNames.size} repetidos no .dark, ${Object.keys(paletteValues).length} tons na paleta`)
