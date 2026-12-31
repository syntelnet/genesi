// Gera os tokens a partir de src/palette.json, src/light.json e src/dark.json. São os valores da Syntel, escritos nos nomes
// do contrato (experimental/roles.js). O formato é próprio, parecido com o rascunho antigo do Design Tokens; a troca com o
// formato atual fica em experimental/dtcg.js. Saídas:
//   dist/tokens.css   variáveis CSS do tema claro (:root) e do escuro (.dark), para qualquer projeto web
//   dist/tokens.js    os mesmos valores em JavaScript: hex para o React Native, variáveis para o preset do Tailwind 3
//   dist/tokens.d.ts  os tipos de tokens.js, com o nome de cada token
//   dist/theme.css    o tema do Tailwind 4 (@theme, plugins e utilitários), com as mesmas variáveis
//   dist/experimental.css          o que um trecho com identidade própria (GenesiScope) precisa, em qualquer CSS
//   dist/experimental-theme.css    o tema do Tailwind 4 sem valor, fonte nem regra global da Syntel
//   dist/experimental.d.ts         os tipos de experimental/index.js, com o nome de cada papel
// A paleta é a referência (os tons do Carbon): os tokens por papel apontam para ela, e ela não vira variável CSS.
// Cores viram "r g b" nas variáveis, para o Tailwind aplicar transparência: rgb(var(--primary) / 0.5).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ROLES } from '../experimental/roles.js'
import { sheet } from '../experimental/sheet.js'
import { channels, check, follow, target as alias } from '../experimental/values.js'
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

const palette = flatten(read('palette.json'))
const light = flatten(read('light.json'))
const dark = { ...light, ...flatten(read('dark.json')) }
const names = new Set(Object.values(light).map(({ name }) => name))

// Confere antes de gravar: sem isto, "#abc" virava "171 12 NaN" e "1rm" chegava ao CSS
const problems = []
for (const [file, tokens] of Object.entries({ palette, light })) {
  const seen = {}
  for (const [path, { name }] of Object.entries(tokens)) {
    if (seen[name]) problems.push(`${file}.json, ${path}: nome repetido, já usado por ${seen[name]}`)
    seen[name] = path
  }
}
for (const name of Object.keys(ROLES)) if (!ROLES[name].fallback && !names.has(name)) problems.push(`light.json: papel ausente: ${name} (${ROLES[name].use})`)
for (const path of Object.keys(dark)) if (!light[path]) problems.push(`dark.json, ${path}: o claro não tem este token`)
for (const [file, tokens] of Object.entries({ palette, light, dark })) {
  const nodes = { ...palette, ...tokens }
  for (const [path, token] of Object.entries(tokens)) {
    const end = follow(nodes, path)
    const error = end.error ?? (end.type !== token.type ? `é do tipo ${token.type} e aponta para ${end.path.at(-1)}, do tipo ${end.type}`
      : end.type === 'shadow' ? null : check(end.type, end.value).error)
    if (error && (end.error || end.path.length === 1 || end.type !== token.type)) problems.push(`${file}.json, ${path}: ${error}`)
  }
}
if (problems.length) {
  console.error(`tokens: nada foi gravado\n${[...new Set(problems)].map((item) => `  - ${item}`).join('\n')}`)
  process.exit(1)
}

const hex = (value) => check('color', value).value
// Valor da variável CSS: cor em canais, apelido de outro token como var(--outro), tom da paleta pelo valor, o resto como está
function cssValue(tokens, token) {
  const target = alias(token.value)
  if (target && palette[target]) return channels(hex(palette[target].value))
  if (target) return `var(--${tokens[target].name})`
  return token.type === 'color' ? channels(hex(token.value)) : token.value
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
const curve = (name) => `var(--curve-${name}, cubic-bezier(${ROLES[`curve-${name}`].fallback.join(', ')}))`
const frosted = 'blur(var(--glass-blur)) saturate(1.8) brightness(1.05)'
// opening: comentário e import das variáveis. text, heading, headingVariation, wordSpacing: o que vale sem identidade.
// base: as regras da camada base
const tailwind4 = ({ opening, colors, text, heading, headingVariation, wordSpacing, base }) => `${header}${opening}

/* Os mesmos plugins do preset do Tailwind 3: campos, texto longo (Prose) e as entradas e saídas das janelas */
@plugin '@tailwindcss/forms';
@plugin '@tailwindcss/typography';
@plugin 'tailwindcss-animate';

@custom-variant dark (&:where(.dark, .dark *));

/* Fora do inline: a fonte de título chega à página como variável, que uma identidade pode trocar num trecho */
@theme {
  --font-heading: ${heading};
}

@theme inline {
${colors.map((name) => `  --color-${name}: rgb(var(--${name}));`).join('\n')}
  --font-sans: var(--font-text, ${text});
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
  --default-transition-timing-function: ${curve('standard')};
  --ease-carbon: ${curve('standard')};
  --ease-standard: ${curve('standard')};
  --ease-entrance: ${curve('entrance')};
  --ease-exit: ${curve('exit')};
  --transition-duration-fast: var(--duration-fast, ${ROLES['duration-fast'].fallback});
  --transition-duration-normal: var(--duration-normal, ${ROLES['duration-normal'].fallback});
  --height-control: var(--control-height, calc(var(--spacing) * 10));
  --width-control: var(--control-height, calc(var(--spacing) * 10));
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
${base}
}

/* Fonte de título: títulos, menus e números grandes */
@utility font-heading {
  font-family: var(--font-heading);
  font-variation-settings: ${headingVariation};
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
    font-variation-settings: ${headingVariation};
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

const heading = (text, variation, spacing) => ({ text, headingVariation: `var(--font-heading-variation, ${variation})`, wordSpacing: `var(--font-heading-word-spacing, ${spacing})` })
const system = 'ui-sans-serif, system-ui, sans-serif'
const syntel = heading(`'Inter Variable', ${system}`, "'wdth' 75", '0.08em')
writeFileSync(join(root, 'dist/theme.css'), tailwind4({
  ...syntel,
  opening: `/* Tema do Genesi para o Tailwind 4. As variáveis dos dois temas vêm de tokens.css; o escuro vale com .dark no <html>. */
@import './tokens.css';
`,
  colors: colorNames,
  heading: `'Archivo Variable', 'Arial Narrow', ${system}`,
  base: `  * { border-color: rgb(var(--border)); }
  body { background-color: rgb(var(--background)); color: rgb(var(--foreground)); }
  /* Os papéis --font-heading* deixam uma identidade com outra fonte desfazer os ajustes da Archivo */
  h1, h2, h3 { font-family: var(--font-heading); font-variation-settings: ${syntel.headingVariation}; word-spacing: ${syntel.wordSpacing}; }
  @media (prefers-reduced-motion: reduce) {
    *, ::before, ::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
  }`,
}))
// EXPERIMENTAL: a mesma coisa sem a Syntel. Não traz valor de cor, fonte nem regra para fora dos escopos
const neutral = heading(system, 'normal', 'normal')
writeFileSync(join(root, 'dist/experimental-theme.css'), tailwind4({
  ...neutral,
  opening: `/* EXPERIMENTAL: pode mudar ou sair em qualquer versão. Entrada neutra para o Tailwind 4: só os nomes. Os valores vêm da
   identidade, dentro de [data-genesi-scope]; para o app inteiro, ponha o atributo no <html>. Importar depois do Tailwind. */
`,
  colors: colorNames.filter((name) => ROLES[name]),
  heading: `var(--font-text, ${system})`,
  base: `  :where([data-genesi-scope], [data-genesi-scope] *) { border-color: rgb(var(--border)); }
  :where([data-genesi-scope]) :is(h1, h2, h3) { font-family: var(--font-heading); font-variation-settings: ${neutral.headingVariation}; word-spacing: ${neutral.wordSpacing}; }`,
}))

// EXPERIMENTAL, à parte: quem não importa não recebe nada. Um apelido (--field: var(--layer)) se resolve onde é declarado:
// sem repetir ali, o trecho com outra identidade ficaria com o valor da página
writeFileSync(join(root, 'dist/experimental.css'), header + sheet)

// Os tipos da identidade em dados. Um valor de papel nunca é "qualquer texto" sem nome: o editor completa e recusa o papel errado
const rolesOf = (...axes) => union(Object.keys(ROLES).filter((name) => axes.includes(ROLES[name].per)))
const required = union(Object.keys(ROLES).filter((name) => ROLES[name].per === 'mode' && !ROLES[name].fallback && !ROLES[name].group))
writeFileSync(
  join(root, 'dist/experimental.d.ts'),
  `${header}/** EXPERIMENTAL: pode mudar ou sair em qualquer versão */
export type ModeRole = ${rolesOf('mode')}
/** Papéis que cada modo precisa declarar */
export type RequiredRole = ${required}
export type BaseRole = ${rolesOf('base')}
/** Medidas: em base e, se variarem, em density */
export type MeasureRole = ${rolesOf('measure')}
export type RoleName = ModeRole | BaseRole | MeasureRole
export type ShadowLayer = { x: string; y: string; blur?: string; spread?: string; color: string; alpha?: number; inset?: boolean }
/** "#1a2b3c", "0.5rem", "200ms", "{palette.azul}", "{primary}", [0.2, 0, 0.38, 0.9], ["Georgia", "serif"]… conforme o tipo do papel */
export type RoleValue = string | number | number[] | string[] | Record<string, number> | ShadowLayer | ShadowLayer[]
export type ModeRoles = { [Role in RequiredRole]: RoleValue } & { [Role in ModeRole]?: RoleValue }
/** Uma identidade em dados. name é o mesmo de Identity (@syntelnet/recipes/experimental), que traz a forma */
export type IdentitySource = {
  name: string
  description?: string
  /** Tons de referência, só desta identidade; não viram variável */
  palette?: Record<string, string>
  base?: { [Role in BaseRole | MeasureRole]?: RoleValue }
  modes: { light: ModeRoles; dark?: ModeRoles }
  density?: Record<string, { [Role in MeasureRole]?: RoleValue }>
}
export type ResolvedIdentity = { light: Partial<Record<RoleName, string>>; dark?: Partial<Record<RoleName, string>>; density: Record<string, Partial<Record<MeasureRole, string>>> }
export type Role = { type: 'color' | 'dimension' | 'number' | 'duration' | 'curve' | 'fontFamily' | 'fontVariation' | 'wordSpacing' | 'shadow'; per: 'mode' | 'base' | 'measure'; use: string; group?: string; fallback?: unknown }
export declare const ROLES: Record<RoleName, Role>
export declare const GROUPS: Record<'status' | 'chart', string>
/** errors impede a geração; warnings merece atenção (contraste, grupo não declarado, fonte sem família genérica) */
export declare function validateIdentity(source: unknown): { errors: string[]; warnings: string[] }
export declare function identityCss(source: IdentitySource | IdentitySource[]): string
export declare function resolveIdentity(source: IdentitySource): ResolvedIdentity
export declare function contrast(a: string, b: string): number
export type DtcgFiles = { base?: object; light: object; dark?: object; density?: Record<string, object> }
export declare function toDtcg(source: IdentitySource): { files: DtcgFiles; lost: string[] }
export declare function fromDtcg(files: DtcgFiles & { name: string; roles?: Record<string, RoleName> }): { source: IdentitySource; lost: string[] }
`,
)
console.log(`tokens: ${names.size} no claro, ${changed.size} trocados no escuro, ${darkNames.size} repetidos no .dark, ${Object.keys(paletteValues).length} tons na paleta`)
