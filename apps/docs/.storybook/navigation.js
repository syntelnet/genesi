// A navegação da documentação, igual em todas as tecnologias: quem existe, onde mora cada uma e a ordem do
// menu. É lido pelos dois Storybooks (main.js), pelo menu (manager.js), pelas páginas (kit.jsx) e pelas conferências.
//
// Uma tecnologia nova entra em ADAPTERS, com o próprio Storybook, que carrega as mesmas páginas .mdx.

/** path: a pasta de cada uma, a partir da raiz do site. port: a do desenvolvimento, em que cada uma é um servidor */
export const ADAPTERS = [
  { id: 'react', name: 'React', path: 'react/', port: 6007 },
  { id: 'vue', name: 'Vue', path: '', port: 6006 },
]

const page = (id) => `${id}--visão-geral`
/** Mesmo identificador que o Storybook dá ao título de uma página */
export const pageId = (title) => title.toLowerCase().replace(/[ ’–—―′¿'`~!@#$%^&*()_|+\-=?;:'",.<>{}[\]\\/]/gi, '-').replace(/-+/g, '-').replace(/^-+|-+$/g, '')

export const HOME = page(pageId('Introdução/Boas-vindas'))
export const START = page(pageId('Primeiros passos/Comece aqui'))
export const CATALOG = page(pageId('Componentes/Catálogo'))

/**
 * O nome permanente de cada parte do menu e de cada página de texto, separado do rótulo. Uma tradução troca o rótulo, à direita; o nome, à
 * esquerda, fica. ?page=getting-started abre a página em qualquer idioma, e o catálogo em dados traz os dois. As peças usam o slug delas
 */
export const SECTIONS = {
  introduction: 'Introdução', start: 'Primeiros passos', foundations: 'Fundamentos', 'design-system': 'Criar seu design system', components: 'Componentes', patterns: 'Padrões e exemplos',
  playground: 'Playground', formats: 'Outros formatos', reference: 'Referência', contribute: 'Contribuir',
  actions: 'Ações', forms: 'Formulários', navigation: 'Navegação', data: 'Dados', feedback: 'Feedback', overlays: 'Janelas e dicas', structure: 'Estrutura', media: 'Mídia',
  'lists-and-filters': 'Listas e filtros', application: 'Aplicação', conversation: 'Conversa', site: 'Site', 'app-screens': 'Telas do app',
}
export const DOCUMENTS = {
  welcome: 'Introdução/Boas-vindas', principles: 'Introdução/Princípios',
  'getting-started': 'Primeiros passos/Comece aqui', 'path-developer': 'Primeiros passos/Primeira tela',
  colors: 'Fundamentos/Cores', typography: 'Fundamentos/Tipografia', spacing: 'Fundamentos/Espaçamento e grade', layers: 'Fundamentos/Camadas', glass: 'Fundamentos/Vidro fosco', motion: 'Fundamentos/Movimento', icons: 'Fundamentos/Ícones', accessibility: 'Fundamentos/Acessibilidade', writing: 'Fundamentos/Escrita',
  identity: 'Criar seu design system/Identidade e receitas', 'path-designer': 'Criar seu design system/Do desenho à peça',
  catalog: 'Componentes/Catálogo', 'which-control': 'Componentes/Qual controle usar',
  playground: 'Playground/Visão geral',
  'path-communication': 'Outros formatos/Da tela ao slide', print: 'Outros formatos/Impressão',
  api: 'Referência/API em comum', agents: 'Referência/Para agentes', 'whats-new': 'Referência/Novidades',
  architecture: 'Contribuir/Arquitetura', quality: 'Contribuir/Qualidade',
}
/** O nome permanente de um rótulo do menu */
export const sectionId = (label) => Object.keys(SECTIONS).find((id) => SECTIONS[id] === label)

/** A ordem do menu, a mesma em todas */
export const ORDER = [
  'Introdução', ['Boas-vindas', 'Princípios'],
  'Primeiros passos', ['Comece aqui', 'Primeira tela'],
  'Fundamentos', ['Cores', 'Tipografia', 'Espaçamento e grade', 'Camadas', 'Vidro fosco', 'Movimento', 'Ícones', 'Acessibilidade', 'Escrita'],
  'Criar seu design system', ['Identidade e receitas', 'Do desenho à peça'],
  'Componentes', ['Catálogo', 'Qual controle usar', 'Ações', 'Formulários', 'Navegação', 'Dados', 'Feedback', 'Janelas e dicas', 'Estrutura', 'Mídia'],
  'Padrões e exemplos', ['Formulários', 'Listas e filtros', 'Aplicação', 'Conversa', 'Site', 'Telas do app'],
  'Playground', ['Visão geral', 'Laboratório', 'Receitas', 'Casca', 'Composição', 'Temas e isolamento'],
  'Outros formatos', ['Da tela ao slide', 'Impressão', 'Planejamento'],
  'Referência', ['API em comum', 'Para agentes', 'Novidades'],
  'Contribuir', ['Arquitetura', 'Qualidade'],
]

/** As partes que não dependem da tecnologia. Nas outras, a página e o título da aba dizem qual está em uso */
export const COMMON = ['Introdução', 'Fundamentos', 'Contribuir']
export const isCommon = (id) => COMMON.some((section) => id.startsWith(`${pageId(section)}-`))

/**
 * O que a janela precisa saber: a tecnologia dela e o caminho até as outras. No site, os caminhos são relativos, e ele funciona em
 * qualquer pasta. Só no desenvolvimento há endereço de servidor
 */
export const navigation = (current, configType) => {
  const development = configType === 'DEVELOPMENT'
  const own = ADAPTERS.find(({ id }) => id === current)
  const up = '../'.repeat(own.path.split('/').length - 1)
  return { current, development, home: HOME, start: START, catalog: CATALOG, pages: Object.fromEntries(Object.entries(DOCUMENTS).map(([id, title]) => [id, page(pageId(title))])), adapters: ADAPTERS.map(({ id, name, path, port }) => ({ id, name, root: !path, base: id === current ? './' : development ? `http://localhost:${port}/` : `${up}${path}` || './' })) }
}

/**
 * Para onde ir antes de o Storybook abrir: { url, own }, ou null para ficar. own: a página é desta mesma documentação. Na ordem, vale o que
 * o endereço pede, a escolha guardada, só para quem chega à raiz sem pedir página, e a abertura
 */
export function resolve(href, nav, preference) {
  const url = new URL(href)
  const other = (id) => nav.adapters.find((adapter) => adapter.id === id && id !== nav.current)
  const move = (base) => { const to = new URL(base, `${url.origin}${url.pathname}`); to.search = url.search; to.hash = url.hash; return to.href }
  // ?page=getting-started: o nome permanente da página, que não depende do idioma do menu
  const asked = nav.pages && nav.pages[url.searchParams.get('page')]
  if (asked) { url.searchParams.delete('page'); url.searchParams.set('path', `/docs/${asked}`); return { url: url.href, own: true } }
  if (/^\/(docs|story)\/./.test(url.searchParams.get('path') || '')) return null
  const chosen = other(preference)
  return chosen && !nav.development && nav.adapters.find((adapter) => adapter.id === nav.current).root ? { url: move(chosen.base) } : null
}

const KEY = 'genesi-framework'
/** Nas duas janelas (menu e página): os dados, em window.genesi */
export const dataScript = (nav) => `<script>window.genesi = ${JSON.stringify({ ...nav, key: KEY })}</script>`
/** Só na do menu, antes de o Storybook ler o endereço. Nada aqui cria um passo a mais no histórico */
export const bootScript = (nav) => `${dataScript(nav)}
<script>
(function () {
  var preference = null
  try { preference = localStorage.getItem('${KEY}') } catch (e) {}
  var to = (${resolve.toString()})(location.href, window.genesi, preference && preference.toLowerCase())
  if (to && to.own) history.replaceState(history.state, '', to.url)
  else if (to) return location.replace(to.url)
  // O Storybook escreve o tema depois do # e estraga o endereço. A seção espera aqui, e volta quando a página abrir (selector.js)
  if (location.hash) { window.genesi.section = location.hash; history.replaceState(history.state, '', location.pathname + location.search) }
})()
</script>`
