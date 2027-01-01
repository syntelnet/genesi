// Ícones que podem ser escolhidos (IconPicker): por padrão, todos os do @lucide/vue. O projeto pode restringir
// com uma lista própria, um array ou o endereço de um JSON: [{ icon: 'Rocket', name: 'foguete', tags: 'Lançamento, Início' }].
// Carregados uma vez por lista e só quando alguém precisa. A lista do app vem do plugin genesi e fica presa a ele.
import { inject } from 'vue'

export const ICONS = Symbol('genesi-icons')
/** A lista do app, para loadIcons; null: a de configureIcons, ou o pacote inteiro. Use no setup */
export const useIconSource = () => inject(ICONS, null)

// Por endereço ou pelo próprio array: o que a página larga, a memória larga
const byAddress = new Map()
const byList = new WeakMap()
const cacheOf = (key) => (Array.isArray(key) ? byList : byAddress)
let source = null

/** A lista de quem não usa o plugin, na página inteira: configureIcons({ list: '/icones.json' }) ou configureIcons({ list: [...] })
 * @param {{ list?: string | Array<{ icon: string, name: string, tags?: string }> | null }} [options] */
export const configureIcons = ({ list } = {}) => {
  source = list ?? null
  cacheOf(source).delete(source)
}

const fromPackage = (icons) =>
  Object.keys(icons)
    .filter((name) => /^[A-Z]/.test(name) && !name.endsWith('Icon') && !name.startsWith('Lucide'))
    .map((name) => ({ icon: name, name: name.toLowerCase(), tags: name }))

/** @param {string | Array<{ icon: string, name: string, tags?: string }> | null} [from] */
export const loadIcons = (from = null) => {
  const key = from ?? source
  const load = async () => {
    const icons = await import('@lucide/vue')
    const list = typeof key === 'string' ? await fetch(key).then((response) => response.json()) : key
    return { list: list ?? fromPackage(icons), icons }
  }
  const cache = cacheOf(key)
  if (!cache.has(key)) cache.set(key, load())
  return cache.get(key)
}
