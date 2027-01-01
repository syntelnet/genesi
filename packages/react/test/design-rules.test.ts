// Regras do design system conferidas em todos os arquivos do pacote, a cada alteração: as mesmas do Vue (camadas,
// cantos retos, sombra só no que flutua, cor só por nome, situação de cada componente e exemplos neutros).
import { describe, expect, it } from 'vitest'
// @ts-expect-error arquivo de teste, sem tipos
import { RULES } from '../../recipes/test/rules.mjs'
// @ts-expect-error script do repositório, sem tipos
import { reach } from '../../../distribution/graph.mjs'

// Em duas linhas: junto, o Vite troca por um endereço dele
const here = import.meta.url
const src = new URL('../src', here).pathname

// Os arquivos como texto, pelo Vite (sem depender dos tipos do Node)
declare global {
  interface ImportMeta {
    glob<T>(pattern: string, options: { query: string; import: string; eager: true }): Record<string, T>
  }
}
type File = { name: string; text: string }
const files: File[] = Object.entries(import.meta.glob<string>('../src/**/*', { query: '?raw', import: 'default', eager: true })).map(([path, text]) => ({ name: path.replace('../src/', ''), text }))
const code = files.filter((f) => /\.tsx?$/.test(f.name) && !/\.(test|stories)\.tsx?$/.test(f.name))
const tsx = code.filter((f) => f.name.endsWith('.tsx'))
const stories = files.filter((f) => f.name.endsWith('.stories.tsx'))

// Desenhos de aparelho da animação explicativa (celular, navegador, cursor): imitam o objeto real, com canto e sombra
const ILLUSTRATIONS = ['explainer/ExplainerPhone.tsx', 'explainer/ExplainerBrowser.tsx', 'explainer/ExplainerCursor.tsx']
// O que flutua sobre a tela ou sobre uma mídia: menu, lista, janela, controles sobre imagem e vídeo
const FLOATING = [
  'components/combobox/Combobox.tsx', 'components/dialog/Dialog.tsx', 'components/dropdown-menu/DropdownMenu.tsx',
  'components/popover/Popover.tsx', 'components/select/Select.tsx', 'blocks/lightbox/Lightbox.tsx',
  'explainer/MotionPlayer.tsx', 'shell/AuthLayout.tsx', ...ILLUSTRATIONS,
]
const offenders = (list: File[], pattern: RegExp, allowed: string[] = []) => list.filter((f) => !allowed.includes(f.name) && pattern.test(f.text)).map((f) => f.name)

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
  it('o índice do pacote não puxa dependência opcional (editor, tabela, gráfico, lista ordenável)', () => {
    const index = files.find((f) => f.name === 'index.ts')!.text
    expect(index).not.toMatch(/from '.*(rich-text-editor|data-table|chart-panel|sortable-list|message-composer|inertia)/)
  })
})

describe('identidade em trecho da página', () => {
  // O conteúdo de um portal vai para o fim da página, longe da identidade de onde foi aberto
  it('todo portal devolve o escopo ao conteúdo', () => {
    expect(offenders(tsx, /<ScopedPortal>/).length).toBeGreaterThan(5)
    expect(offenders(tsx, /<Ark\.Positioner[^>]*>\s*(?!\s|<ScopeArrival \/>)/)).toEqual([])
    expect(offenders(tsx, /@ark-ui\/react\/portal/)).toEqual(['scope/scope.tsx'])
  })
  it('nada usa a variante dark: os papéis já mudam com o modo do escopo', () => {
    expect(offenders(tsx, /['"` ]dark:/)).toEqual([])
  })
})

// As definições, com exemplos do que passa e do que não passa, estão em recipes/test/rules.mjs
describe('forma, para qualquer identidade', () => {
  it('canto por papel (rounded-control, -surface, -window), círculo (rounded-full) ou nenhum', () => {
    expect(offenders(tsx, RULES['canto só por papel'].pattern, ILLUSTRATIONS)).toEqual([])
  })
  it('cor só por papel: sem a paleta do Tailwind e sem valor escrito na classe', () => {
    expect(offenders(tsx, RULES['cor só por papel'].pattern)).toEqual([])
  })
})

describe('aparência: a preferência da identidade neutra', () => {
  it('sombra só no que flutua; no resto, a linha fina (shadow, shadow-sm)', () => {
    expect(offenders(tsx, RULES['sombra só no que flutua'].pattern, FLOATING)).toEqual([])
  })
})

// A instalação fora do repositório é conferida em distribution/check.mjs; aqui, o que as entradas alcançam, a cada alteração
describe('entradas', () => {
  const entries = ['index', 'shell/index', 'explainer/index', 'inertia/index', 'scope/index', 'parts/index'].map((name) => `${name}.ts`)
  it('não alcançam um arquivo que falta, nem uma fonte', () => {
    const { outside, missing } = reach(src, entries)
    expect(missing).toEqual([])
    expect([...outside.keys()].filter((name) => /brand|fontsource/.test(name))).toEqual([])
  })
})

describe('textos', () => {
  // Todo texto das peças vem de @genesi/core/messages (useMessages, message) ou de quem usa: o projeto troca, e traduz
  const words = '[A-Za-zÀ-ú]{2,}'
  const clean = (text: string) => text.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '')
  const fixed = (text: string) => [
    ...clean(text).matchAll(new RegExp(`<[a-zA-Z][^<>]*[^=]>\\s*([^<>{}()=;]*${words}[^<>{}()=;]*)(?=<\\/|\\{)`, 'g')),
    ...clean(text).matchAll(new RegExp(` (?:aria-label|title|placeholder|alt|label)="([^"]*${words}[^"]*)"`, 'g')),
    ...clean(text).matchAll(/[,{] *\w+ = '([A-ZÀ-Ú][^']+)'/g),
  ].map(([, found]) => found!.trim())
  it('nenhuma peça escreve um texto', () => {
    expect(tsx.flatMap((f) => fixed(f.text).map((text) => `${f.name}: ${text}`))).toEqual([])
    expect(fixed(`function X({ save = 'Salvar' }) { return <p className="a">Fechar</p><i aria-label="Abrir menu" /> }`)).toEqual(['Fechar', 'Abrir menu', 'Salvar'])
  })
})

describe('receitas', () => {
  // Variação (variant, size, tone, status) mora na receita (@genesi/recipes), a mesma do Vue: o componente não
  // guarda um mapa de classes por opção
  it('componente com variação usa a receita, sem mapa de classes no .tsx', () => {
    const map = /const \w+ = \{\s*\n?\s*['"]?[\w-]+['"]?: ['"](?:[\w:[\]/.-]+ )*(?:bg|text|h|w|max-w|grid-cols|border|px|py)-[\w[\]/.-]+/
    expect(offenders(tsx, map)).toEqual([])
  })
})

describe('documentação', () => {
  const meta = (text: string) => text.match(/(?:const meta(?:: Meta[^=]*)? =|export default) \{[\s\S]*?\n\}/)?.[0] ?? ''
  // Pelo endereço, que não muda quando a peça troca de grupo no menu
  const listed = stories.filter((f) => /\bid: '(componentes|padrões|extras)-/.test(meta(f.text)))
  it('todo componente, padrão e extra está no catálogo, como no Vue', () => {
    expect(listed.length).toBeGreaterThan(80)
  })
  it('cada um diz a situação: stable, preview ou deprecated', () => {
    const missing = listed.filter((f) => (meta(f.text).match(/\btags: \[[^\]]*'(stable|preview|deprecated)'/g) ?? []).length !== 1)
    expect(missing.map((f) => f.name)).toEqual([])
  })
  it('cada um tem o resumo da versão React (reactDocs), que aponta o guia da página em Vue', () => {
    expect(listed.filter((f) => !/reactDocs\('/.test(meta(f.text))).map((f) => f.name)).toEqual([])
  })
  it('história de mais de uma palavra tem nome escrito, com acento e só a primeira maiúscula', () => {
    // O bloco de cada história vai do export até a chave que fecha na primeira coluna (ou o fim da mesma linha)
    const block = (text: string, at: number) => {
      const line = text.slice(at, text.indexOf('\n', at))
      return /\}\s*$/.test(line) ? line : text.slice(at, text.indexOf('\n}', at))
    }
    const unnamed = stories.flatMap((f) =>
      [...f.text.matchAll(/^export const ([A-Z][a-z]+[A-Z]\w*)(?:: \w+)? = /gm)]
        .filter((m) => !/(^|\{ |\n  )name: '/.test(block(f.text, m.index).replace(/^export const \w+(?:: \w+)? = (?:screen\(\{)?/, '{ ')))
        .map((m) => `${f.name}: ${m[1]}`),
    )
    expect(unnamed).toEqual([])
  })
  it('exemplos sem o vocabulário de um cliente', () => {
    expect(offenders(files, /(?<![A-Za-zÀ-ú])(lojas?|lojistas?|CNPJs?|padarias?|filia(l|is)|matriz|banners?|empresas?)(?![A-Za-zÀ-ú])/i)).toEqual([])
  })
})
