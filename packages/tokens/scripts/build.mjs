// Gera o que os projetos importam, a partir do contrato (src/roles.js) e da identidade neutra (src/neutral.json):
//   dist/tailwind.css   o tema do Tailwind 4: os nomes, as animações e os utilitários, sem valor nenhum
//   dist/scope.css      a folha do framework para [data-genesi-scope], em qualquer CSS
//   dist/neutral.css    a identidade neutra, pelo mesmo caminho da identidade de um projeto
//   dist/index.d.ts     os tipos de src/index.js, com o nome de cada papel
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { identityCss } from '../src/identity.js'
import { proseColors } from '../src/prose.js'
import { ROLES } from '../src/roles.js'
import { sheet } from '../src/sheet.js'

const root = join(import.meta.dirname, '..')
const header = '/* Gerado por scripts/build.mjs. Não editar à mão. */\n'
const save = (file, text) => writeFileSync(join(root, 'dist', file), text)
const union = (list) => list.map((name) => `'${name}'`).join(' | ')
// Papel que só o CSS do framework lê não vira classe
const internal = (name) => name.startsWith('syntax-') || name.startsWith('glass') || name.startsWith('field-on-')
const colors = Object.keys(ROLES).filter((name) => ROLES[name].type === 'color' && !internal(name))
const system = 'ui-sans-serif, system-ui, sans-serif'
const headingVariation = 'var(--font-heading-variation, normal)'
const curve = (name) => `var(--curve-${name}, cubic-bezier(${ROLES[`curve-${name}`].fallback.join(', ')}))`
const frosted = 'blur(var(--glass-blur)) saturate(1.8) brightness(1.05)'
const tailwind4 = `${header}/* O Genesi. no Tailwind 4: só os nomes. Os valores vêm da identidade, dentro de [data-genesi-scope]; para o app inteiro, ponha o
   atributo no <html>. Importar depois do Tailwind. */

/* Os mesmos plugins do preset do Tailwind 3: campos, texto longo (Prose) e as entradas e saídas das janelas */
@plugin '@tailwindcss/forms';
@plugin '@tailwindcss/typography';
@plugin 'tailwindcss-animate';

/* dark: segue o modo do escopo, e só na tela: no papel, a identidade fica clara */
@custom-variant dark {
  @media screen {
    &:where([data-genesi-mode='dark'], [data-genesi-mode='dark'] *) { @slot; }
  }
}

/* Fora do inline: a fonte de título chega à página como variável, que uma identidade pode trocar num trecho */
@theme {
  --font-heading: var(--font-text, ${system});
}

@theme inline {
${colors.map((name) => `  --color-${name}: rgb(var(--${name}));`).join('\n')}
  --font-sans: var(--font-text, ${system});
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
  :where([data-genesi-scope], [data-genesi-scope] *) { border-color: rgb(var(--border)); }
  :where([data-genesi-scope]) :is(h1, h2, h3) { font-family: var(--font-heading); font-variation-settings: ${headingVariation}; word-spacing: var(--font-heading-word-spacing, normal); }
}

/* Fonte de título: títulos, menus e números grandes */
@utility font-heading {
  font-family: var(--font-heading);
  font-variation-settings: ${headingVariation};
}

/* Campo com foco, sem o anel azul do @tailwindcss/forms: o contorno é da receita. Só o anel sai, e focus:ring-2 o põe de volta */
@layer components {
  .field-focus:focus { --tw-ring-shadow: 0 0 #0000; }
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

mkdirSync(join(root, 'dist'), { recursive: true })
save('tailwind.css', tailwind4)
save('scope.css', header + sheet)
save('neutral.css', identityCss(JSON.parse(readFileSync(join(root, 'src/neutral.json'), 'utf8'))))

// Os tipos da identidade em dados. Um valor de papel nunca é "qualquer texto" sem nome: o editor completa e recusa o papel errado
const rolesOf = (...axes) => union(Object.keys(ROLES).filter((name) => axes.includes(ROLES[name].per)))
const required = union(Object.keys(ROLES).filter((name) => ROLES[name].per === 'mode' && !ROLES[name].fallback && !ROLES[name].group))
save(
  'index.d.ts',
  `${header}export type ModeRole = ${rolesOf('mode')}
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
/** Uma identidade em dados. name é o mesmo de Identity (@genesi/recipes), que traz a forma */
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
console.log(`tokens: ${Object.keys(ROLES).length} papéis, ${colors.length} com classe de cor`)
