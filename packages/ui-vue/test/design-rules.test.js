// Regras do design system conferidas em todos os arquivos do pacote, a cada alteração:
// camadas, cantos retos, sombra só no que flutua, cor só por nome, situação de cada componente e exemplos neutros.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { RULES } from '../../recipes/test/rules.mjs'
import { reach } from '../../../distribution/graph.mjs'

const src = join(import.meta.dirname, '../src')
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]))
const files = walk(src).map((path) => ({ path, name: relative(src, path), text: readFileSync(path, 'utf8') }))
const code = files.filter((f) => /\.(vue|js)$/.test(f.name) && !/\.(test|stories)\.js$/.test(f.name))
const vue = code.filter((f) => f.name.endsWith('.vue'))
const stories = files.filter((f) => f.name.endsWith('.stories.js'))
// As receitas (@syntelnet/recipes) seguem as mesmas regras de forma e cor
const recipesSrc = join(import.meta.dirname, '../../recipes/src')
const recipes = walk(recipesSrc).map((path) => ({ path, name: `recipes/${relative(recipesSrc, path)}`, text: readFileSync(path, 'utf8') }))
const styled = [...vue, ...recipes]

// Desenhos de aparelho da animação explicativa (celular, navegador, cursor): imitam o objeto real, com canto e sombra
const ILLUSTRATIONS = ['explainer/ExplainerPhone.vue', 'explainer/ExplainerBrowser.vue', 'explainer/ExplainerCursor.vue']
// O que flutua sobre a tela ou sobre uma mídia: menu, lista, janela, controles sobre imagem e vídeo
const FLOATING = [
  'components/combobox/Combobox.vue', 'components/dialog/DialogScrollContent.vue',
  'components/dropdown-menu/DropdownMenuContent.vue', 'components/dropdown-menu/DropdownMenuSubContent.vue',
  'components/popover/PopoverContent.vue', 'components/select/SelectContent.vue', 'blocks/lightbox/Lightbox.vue',
  'explainer/MotionPlayer.vue', 'recipes/toast.js', 'recipes/sheet.js', 'recipes/experimental-dialog.js', 'shell/AuthLayout.vue', ...ILLUSTRATIONS,
]
const offenders = (list, pattern, allowed = []) => list.filter((f) => !allowed.includes(f.name) && pattern.test(f.text)).map((f) => f.name)

describe('camadas', () => {
  it('componente não importa padrão nem a animação explicativa', () => {
    expect(offenders(code.filter((f) => f.name.startsWith('components/')), /from '\.\.\/\.\.\/(blocks|explainer)\//)).toEqual([])
  })
  it('padrão não importa a animação explicativa', () => {
    expect(offenders(code.filter((f) => f.name.startsWith('blocks/')), /from '\.\.\/\.\.\/explainer\//)).toEqual([])
  })
  it('só o adaptador do Inertia importa o Inertia', () => {
    expect(offenders(code.filter((f) => !f.name.startsWith('inertia/')), /from '@inertiajs\//)).toEqual([])
  })
  it('componente e padrão não importam a casca do app', () => {
    expect(offenders(code.filter((f) => /^(components|blocks)\//.test(f.name)), /from '\.\.\/\.\.\/shell\//)).toEqual([])
  })
})

// As definições, com exemplos do que passa e do que não passa, estão em recipes/test/rules.mjs
describe('forma, para qualquer identidade', () => {
  it('canto por papel (rounded-control, -surface, -window), círculo (rounded-full) ou nenhum', () => {
    expect(offenders(styled, RULES['canto só por papel'].pattern, ILLUSTRATIONS)).toEqual([])
  })
  it('cor só por papel: sem a paleta do Tailwind e sem valor escrito na classe', () => {
    expect(offenders(styled, RULES['cor só por papel'].pattern)).toEqual([])
  })
})

describe('aparência publicada: preferência da identidade de hoje, que vai com ela', () => {
  it('sombra só no que flutua; no resto, a linha fina (shadow, shadow-sm)', () => {
    expect(offenders(styled, RULES['sombra só no que flutua'].pattern, FLOATING)).toEqual([])
  })
})

// O caminho neutro (distribution/) é montado com o que estas entradas alcançam. A instalação fora do repositório é conferida em
// distribution/check.mjs; aqui, o mesmo a cada alteração
describe('entrada neutra', () => {
  const neutral = files.filter((f) => /^neutral\/[\w-]+\.js$/.test(f.name)).map((f) => f.name)
  const kits = ['explainer', 'inertia', 'experimental'].map((name) => `${name}/index.js`)
  it('não alcança a marca, a rota de transição nem um arquivo que falta', () => {
    const { files: reached, outside, missing } = reach(src, [...neutral, ...kits])
    expect(neutral).toContain('neutral/shell.js')
    expect(missing).toEqual([])
    expect([...outside.keys()].filter((name) => /brand|fontsource/.test(name))).toEqual([])
    expect([...reached].filter((name) => /^legacy\/|brain-red|syntel-credit|^index\./.test(name))).toEqual([])
  })
  it('a publicada alcança: a conferência enxerga', () => {
    const { files: reached, outside } = reach(src, ['index.js'])
    expect([outside.has('@syntelnet/brand'), reached.has('legacy/AppLayout.vue')]).toEqual([true, true])
  })
})

describe('identidade em trecho da página', () => {
  // O conteúdo de um portal vai para o fim da página, longe da identidade de onde foi aberto
  it('todo portal devolve o escopo ao conteúdo', () => {
    const portal = /<\w+Portal\b[^>]*>/
    const bare = vue.filter((f) => portal.test(f.text) && !/<\w+Portal\b[^>]*:to="(props\.to \?\? )?host"/.test(f.text)).map((f) => f.name)
    expect(vue.filter((f) => portal.test(f.text)).length).toBeGreaterThan(7)
    expect(bare).toEqual([])
  })
  it('dark: lê a página, e não o escopo: só por useDarkClass, e na marca', () => {
    expect(vue.filter((f) => /class="[^"]*\bdark:/.test(f.text)).map((f) => f.name)).toEqual(['components/syntel-credit/SyntelCredit.vue'])
  })
})

describe('receitas', () => {
  // Variação (variant, size, tone, status) mora na receita, para o Vue e o React partirem da mesma: o .vue não
  // guarda um mapa de classes por opção
  it('componente com variação usa a receita, sem mapa de classes no .vue', () => {
    const map = /const \w+ = \{\s*\n?\s*['"]?[\w-]+['"]?: ['"](?:[\w:[\]/.-]+ )*(?:bg|text|h|w|max-w|grid-cols|border|px|py)-[\w[\]/.-]+/
    expect(offenders(vue, map)).toEqual([])
  })
})

describe('documentação', () => {
  const meta = (text) => text.match(/export default \{[\s\S]*?\n\}/)?.[0] ?? ''
  // Pelo endereço, que não muda quando a peça troca de grupo no menu
  const listed = stories.filter((f) => /\bid: '(componentes|padrões|extras)-/.test(meta(f.text)))
  it('todo componente, padrão e extra está no catálogo', () => {
    expect(listed.length).toBeGreaterThan(80)
  })
  it('cada um diz a situação: stable, preview ou deprecated', () => {
    const missing = listed.filter((f) => (meta(f.text).match(/\btags: \[[^\]]*'(stable|preview|deprecated)'/g) ?? []).length !== 1)
    expect(missing.map((f) => f.name)).toEqual([])
  })
  it('cada um traz o guia de uso (parameters.docs.guide): quando usar, quando não e textos', () => {
    const guide = (f) => f.text.match(/const guide = \{[\s\S]*?\n\}/)?.[0] ?? ''
    const missing = listed.filter((f) => !/docs: \{\s*guide,/.test(meta(f.text)) || !/\n  use: '/.test(guide(f)) || !/\n  avoid: '/.test(guide(f)))
    expect(missing.map((f) => f.name)).toEqual([])
  })
  it('história de mais de uma palavra tem nome escrito, com acento e só a primeira maiúscula', () => {
    // O bloco de cada história vai do export até a chave que fecha na primeira coluna (ou o fim da mesma linha)
    const block = (text, at) => {
      const line = text.slice(at, text.indexOf('\n', at))
      return /\}\s*$/.test(line) ? line : text.slice(at, text.indexOf('\n}', at))
    }
    const unnamed = stories.flatMap((f) =>
      [...f.text.matchAll(/^export const ([A-Z][a-z]+[A-Z]\w*) = \{/gm)]
        .filter((m) => !/(^|\{ |\n  )name: '/.test(block(f.text, m.index).replace(/^export const \w+ = /, '')))
        .map((m) => `${f.name}: ${m[1]}`),
    )
    expect(unnamed).toEqual([])
  })
  it('exemplos sem o vocabulário de um cliente', () => {
    expect(offenders(files, /(?<![A-Za-zÀ-ú])(lojas?|lojistas?|CNPJs?|padarias?|filia(l|is)|matriz|banners?|empresas?)(?![A-Za-zÀ-ú])/i)).toEqual([])
  })
})
