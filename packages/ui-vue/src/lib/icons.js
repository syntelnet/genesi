// Ícones que podem ser escolhidos (IconPicker): por padrão, todos os do lucide-vue-next. O projeto pode restringir
// com uma lista própria, um array ou o endereço de um JSON: [{ icon: 'Rocket', name: 'foguete', tags: 'Lançamento, Início' }].
// Carregados uma vez por página e só quando alguém precisa.
let loading
let source = null

/** configureIcons({ list: '/icones.json' }) ou configureIcons({ list: [...] }) */
export const configureIcons = ({ list } = {}) => {
  source = list ?? null
  loading = undefined
}

const fromPackage = (icons) =>
  Object.keys(icons)
    .filter((name) => /^[A-Z]/.test(name) && !name.endsWith('Icon') && !name.startsWith('Lucide'))
    .map((name) => ({ icon: name, name: name.toLowerCase(), tags: name }))

export const loadIcons = () =>
  (loading ??= import('lucide-vue-next').then(async (icons) => {
    const list = typeof source === 'string' ? await fetch(source).then((response) => response.json()) : source
    return { list: list ?? fromPackage(icons), icons }
  }))
