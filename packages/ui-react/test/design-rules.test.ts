// Regras do design system conferidas em todos os arquivos do pacote, a cada alteração: as mesmas do Vue (camadas,
// cantos retos, sombra só no que flutua, cor só por nome, situação de cada componente e exemplos neutros).
import { describe, expect, it } from 'vitest'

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
const PALETTE = 'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white'
const UTIL = 'bg|text|border|ring|from|to|via|fill|stroke|outline|divide|placeholder|decoration|shadow|accent|caret'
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
    expect(index).not.toMatch(/rich-text-editor|data-table|chart-panel|sortable-list|message-composer|inertia/)
  })
})

describe('forma', () => {
  it('canto por papel (rounded-control, -surface, -window, em zero no Genesi), círculo (rounded-full) ou nenhum', () => {
    expect(offenders(tsx, /\brounded(?!-(?:full|none|control|surface|window)\b)(-[\w[\]]+)?\b/, ILLUSTRATIONS)).toEqual([])
  })
  it('sombra só no que flutua; no resto, a linha fina (shadow, shadow-sm)', () => {
    expect(offenders(tsx, /\bshadow-(md|lg|xl|2xl|float|\[)/, FLOATING)).toEqual([])
  })
})

describe('receitas', () => {
  // Variação (variant, size, tone, status) mora na receita (@syntelnet/recipes), a mesma do Vue: o componente não
  // guarda um mapa de classes por opção
  it('componente com variação usa a receita, sem mapa de classes no .tsx', () => {
    const map = /const \w+ = \{\s*\n?\s*['"]?[\w-]+['"]?: ['"](?:[\w:[\]/.-]+ )*(?:bg|text|h|w|max-w|grid-cols|border|px|py)-[\w[\]/.-]+/
    expect(offenders(tsx, map)).toEqual([])
  })
})

describe('cor só por nome', () => {
  it('sem cor da paleta do Tailwind', () => {
    expect(offenders(tsx, new RegExp(`\\b(${UTIL})-(${PALETTE})(-\\d+)?\\b`))).toEqual([])
  })
  it('sem cor escrita no valor da classe', () => {
    expect(offenders(tsx, new RegExp(`\\b(${UTIL})-\\[(#|rgb|hsl)`))).toEqual([])
  })
})

describe('documentação', () => {
  const meta = (text: string) => text.match(/(?:const meta(?:: Meta[^=]*)? =|export default) \{[\s\S]*?\n\}/)?.[0] ?? ''
  const listed = stories.filter((f) => /title: '(Componentes|Padrões|Extras)\//.test(meta(f.text)))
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
