// Ícones que podem ser escolhidos (IconPicker): por padrão, todos os do lucide-react. O projeto pode restringir
// com uma lista própria, um array ou o endereço de um JSON: [{ icon: 'Rocket', name: 'foguete', tags: 'Lançamento, Início' }].
// Carregados uma vez por lista e só quando alguém precisa. A lista do app vem do GenesiProvider e fica presa à árvore.
import { createContext, type ComponentType } from 'react'

export type IconEntry = { icon: string; name: string; tags?: string }
export type IconSet = { list: IconEntry[]; icons: Record<string, ComponentType<{ className?: string }>> }

type Source = string | IconEntry[] | null
/** A lista do app; null: a de configureIcons, ou o pacote inteiro */
export const IconsContext = createContext<Source>(null)

// Por endereço ou pelo próprio array: o que a página larga, a memória larga
const byAddress = new Map<string | null, Promise<IconSet>>()
const byList = new WeakMap<IconEntry[], Promise<IconSet>>()
let source: Source = null

/** A lista de quem não tem provedor, na página inteira: configureIcons({ list: '/icones.json' }) ou configureIcons({ list: [...] }) */
export const configureIcons = ({ list }: { list?: string | IconEntry[] } = {}) => {
  source = list ?? null
  if (Array.isArray(source)) byList.delete(source)
  else byAddress.delete(source)
}

const fromPackage = (icons: Record<string, unknown>): IconEntry[] =>
  Object.keys(icons)
    .filter((name) => /^[A-Z]/.test(name) && !name.endsWith('Icon') && !name.startsWith('Lucide'))
    .map((name) => ({ icon: name, name: name.toLowerCase(), tags: name }))

export const loadIcons = (from: Source = null): Promise<IconSet> => {
  const key = from ?? source
  const load = async (): Promise<IconSet> => {
    const icons = (await import('lucide-react')) as unknown as IconSet['icons']
    const list = typeof key === 'string' ? await fetch(key).then((response) => response.json()) : key
    return { list: list ?? fromPackage(icons), icons }
  }
  const known = Array.isArray(key) ? byList.get(key) : byAddress.get(key)
  if (known) return known
  const loading = load()
  if (Array.isArray(key)) byList.set(key, loading)
  else byAddress.set(key, loading)
  return loading
}
