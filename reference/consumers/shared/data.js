// Dados fictícios e fixos das cenas, iguais no Vue e no React
export const english = { locale: 'en-US', dialog: { close: 'Close' }, common: { optional: '(optional)' } }
export const columns = [
  { id: 'name', label: 'Nome', sortable: true, role: 'title' },
  { id: 'city', label: 'Cidade', sortable: true },
  { id: 'orders', label: 'Pedidos' },
]
export const rows = [
  { id: 1, name: 'Ana Souza', city: 'Recife', orders: 12 },
  { id: 2, name: 'Bruno Lima', city: 'Curitiba', orders: 3 },
  { id: 3, name: 'Carla Dias', city: 'Belém', orders: 0 },
]
export const categories = ['01/03', '02/03', '03/03']
export const series = [{ name: 'Manual', data: [1200, 34, 8] }, { name: 'Automático', data: [10, 5, 900] }]
export const negatives = [{ name: 'Saldo', data: [-5, -3, 0] }]
export const menu = [
  { name: 'Início', href: '/', active: true },
  { name: 'Projetos', href: '/projetos' },
]
export const captions = [{ start: 0, end: 3, text: 'O arquivo é enviado.' }, { start: 3, end: 6, text: 'Cada linha é conferida.' }]
export const chapters = [{ label: 'Envio', start: 0 }, { label: 'Conferência', start: 3 }]
export const variants = ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link']
export const sizes = ['sm', 'md', 'lg']

const params = new URLSearchParams(globalThis.location?.search ?? '')
export const scene = params.get('scene') ?? 'button'
export const messages = params.get('lang') === 'en' ? english : undefined
export const credit = params.get('credit') ?? ''

// Eventos recebidos pelo projeto, na ordem: o que a bateria compara
export const events = (globalThis.__events = [])
export const log = (name, value) => events.push(value === undefined ? [name] : [name, value])
