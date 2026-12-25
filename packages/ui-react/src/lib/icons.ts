// Ícones que podem ser escolhidos (IconPicker): por padrão, todos os do lucide-react. O projeto pode restringir
// com uma lista própria, um array ou o endereço de um JSON: [{ icon: 'Rocket', name: 'foguete', tags: 'Lançamento, Início' }].
// Carregados uma vez por página e só quando alguém precisa.
import type { ComponentType } from 'react'

export type IconEntry = { icon: string; name: string; tags?: string }
export type IconSet = { list: IconEntry[]; icons: Record<string, ComponentType<{ className?: string }>> }

let loading: Promise<IconSet> | undefined
let source: string | IconEntry[] | null = null

/** configureIcons({ list: '/icones.json' }) ou configureIcons({ list: [...] }) */
export const configureIcons = ({ list }: { list?: string | IconEntry[] } = {}) => {
  source = list ?? null
  loading = undefined
}

const fromPackage = (icons: Record<string, unknown>): IconEntry[] =>
  Object.keys(icons)
    .filter((name) => /^[A-Z]/.test(name) && !name.endsWith('Icon') && !name.startsWith('Lucide'))
    .map((name) => ({ icon: name, name: name.toLowerCase(), tags: name }))

export const loadIcons = (): Promise<IconSet> =>
  (loading ??= import('lucide-react').then(async (module) => {
    const icons = module as unknown as IconSet['icons']
    const list = typeof source === 'string' ? await fetch(source).then((response) => response.json()) : source
    return { list: list ?? fromPackage(icons), icons }
  }))
