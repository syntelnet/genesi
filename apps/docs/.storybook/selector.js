// O seletor de tecnologia, no topo do menu: o único da documentação. Usa só o que o Storybook oferece: o nome (brandTitle aceita HTML, fica
// parado enquanto o menu rola e aparece também no menu do celular), os avisos do menu e os links comuns do navegador.
import { DOCS_RENDERED, STORY_CHANGED } from 'storybook/internal/core-events'
import { isCommon } from './navigation.js'

const nav = window.genesi
const own = nav.adapters.find(({ id }) => id === nav.current)
const nameOf = (id) => nav.adapters.find((adapter) => adapter.id === id).name

const preference = () => { try { return localStorage.getItem(nav.key)?.toLowerCase() } catch { return null } }
const remember = (id) => { try { localStorage.setItem(nav.key, id) } catch {} }

const pathOf = (id, entry) => `/${entry?.type === 'story' ? 'story' : 'docs'}/${id}`
const hrefOf = (base, path, { search = '', hash = '' } = {}) => {
  const query = [...new URLSearchParams(search)].filter(([key]) => key !== 'path').map(([key, value]) => `&${key}=${value}`).join('')
  return `${base}?path=${path}${query}${hash}`
}

/** A seção que está sendo lida: a do sumário da página ou, sem ele, a do endereço */
function section() {
  try {
    const link = document.getElementById('storybook-preview-iframe').contentDocument.querySelector('.toc-wrapper .is-active-link')
    if (link?.hash) return link.hash
  } catch {}
  return location.hash
}

// Na raiz do site, antes de qualquer escolha, a abertura não assume uma tecnologia. A primeira página técnica assume, mesmo sem escolha guardada
const isTechnical = (id) => Boolean(id) && !isCommon(id)
let technical = !own.root || isTechnical(new URLSearchParams(location.search).get('path')?.split('/')[2])
export const chosen = () => (technical || preference() === nav.current ? nav.current : null)

export const brand = () => {
  const active = chosen()
  const link = ({ id, name }) => `<a class="genesi-adapter" data-genesi-adapter="${id}" href="${hrefOf(nav.adapters.find((adapter) => adapter.id === id).base, `/docs/${nav.start}`)}"${id === active ? ' aria-current="true"' : ''}>${name}</a>`
  return `<a class="genesi-name" data-genesi-home href="${hrefOf('./', `/docs/${nav.home}`)}">Genesi<span class="genesi-dot">.</span></a><nav class="genesi-adapters" aria-label="Tecnologia"><span class="genesi-adapters-label">${active ? `Documentação em ${nameOf(active)}` : 'Escolha a tecnologia'}</span><span class="genesi-adapters-list">${nav.adapters.map(link).join('')}</span></nav>`
}

export function connect(api, redraw) {
  const say = (headline, subHeadline, more = {}) => api.addNotification({ id: 'genesi-adapter', content: { headline, subHeadline }, ...more })
  // Da abertura, escolher é começar; das outras páginas, é continuar no mesmo assunto
  const current = () => {
    const { storyId, viewMode } = api.getUrlState()
    return !storyId || storyId === nav.home ? { id: nav.start, view: 'docs', hash: '' } : { id: storyId, view: viewMode, hash: viewMode === 'docs' ? section() : '' }
  }
  const target = ({ base }) => { const { id, view, hash } = current(); return hrefOf(base, `/${view}/${id}`, { search: location.search, hash }) }

  async function go(adapter) {
    const { id, view, hash } = current()
    const leave = (path, at = '') => {
      remember(adapter.id)
      // Voltar traz de volta também a seção
      if (hash && hash !== location.hash) history.replaceState(history.state, '', `${location.pathname}${location.search}${hash}`)
      location.assign(hrefOf(adapter.base, path, { search: location.search, hash: at }))
    }
    let entries
    try {
      const response = await fetch(`${adapter.base}index.json`, { signal: AbortSignal.timeout(5000) })
      if (!response.ok) throw new Error(response.status)
      ;({ entries } = await response.json())
    } catch {
      return say(`A documentação em ${adapter.name} não respondeu`, nav.development ? `Ligue o servidor dela, em ${adapter.base}, e tente de novo. Aqui, a de ${own.name} continua inteira.` : `Tente de novo daqui a pouco. Aqui, a de ${own.name} continua inteira.`)
    }
    if (entries[id]) return leave(`/${view}/${id}`, hash)
    // Falta só aquele exemplo: a página da mesma peça serve
    const piece = Object.values(entries).find((entry) => entry.type === 'docs' && entry.id.split('--')[0] === id.split('--')[0])
    if (piece) return leave(pathOf(piece.id, piece))
    say(`${api.getCurrentStoryData()?.title.split('/').at(-1) ?? 'Esta página'} não existe em ${adapter.name}`, `Você continua em ${own.name}. Clique aqui para abrir o catálogo em ${adapter.name}.`, { onClick: ({ onDismiss }) => { onDismiss(); leave(`/docs/${nav.catalog}`) } })
  }

  const find = (event) => event.target.closest?.('[data-genesi-adapter]')
  const byId = (link) => nav.adapters.find(({ id }) => id === link.dataset.genesiAdapter)
  // O link leva sempre à página de agora: abrir em outra aba, copiar o endereço e o clique dão no mesmo lugar
  const refresh = (event) => { const link = find(event); if (link) link.href = target(byId(link)) }
  for (const type of ['pointerover', 'pointerdown', 'focusin']) document.addEventListener(type, refresh, true)
  document.addEventListener('click', (event) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (event.target.closest?.('[data-genesi-home]')) { event.preventDefault(); return void api.selectStory(nav.home) }
    const link = find(event)
    if (!link) return
    event.preventDefault()
    const adapter = byId(link)
    if (adapter.id !== nav.current) return void go(adapter)
    remember(adapter.id)
    if (current().id === nav.start) api.selectStory(nav.start)
    redraw()
  }, true)

  // A seção pedida no endereço, que navigation.js guardou: rola até ela e a devolve ao endereço
  const land = () => {
    api.off(DOCS_RENDERED, land)
    const heading = document.getElementById('storybook-preview-iframe').contentDocument.getElementById(decodeURIComponent(nav.section.slice(1)))
    if (!heading) return
    heading.scrollIntoView()
    history.replaceState(history.state, '', `${location.pathname}${location.search}${nav.section}`)
  }
  if (nav.section) api.on(DOCS_RENDERED, land)
  api.on(STORY_CHANGED, (id) => {
    if (technical || !isTechnical(id)) return
    technical = true
    redraw()
  })
}
