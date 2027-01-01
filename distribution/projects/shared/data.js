// Uma tela de cada tipo, com os lugares de marca vazios ou preenchidos: ?cena=casca|lista|entrada|pecas e &cheia
export const query = new URLSearchParams(location.search)
export const scene = query.get('cena') ?? 'casca'
export const full = query.has('cheia')
export const icons = (icon) => [{ name: 'Início', href: '/', icon }, { name: 'Projetos', href: '/projetos', icon, active: true }]
