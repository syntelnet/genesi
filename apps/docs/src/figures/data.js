// Os dados das figuras com peças do Genesi, os mesmos em Vue (index.js) e em React (apps/docs-react/src/figures)
export const speeds = [
  ['duration-100', '100 ms', 'Cor ao passar o mouse, foco, troca de ícone'],
  ['duration-200', '200 ms', 'Abrir menu, lista, janela e painel lateral'],
]

export const questions = () => [
  { id: 1, name: 'Como crio uma conta?' },
  { id: 2, name: 'Posso convidar outras pessoas?' },
  { id: 3, name: 'Onde encontro as faturas?' },
  { id: 4, name: 'Como cancelo a assinatura?' },
]

export const metrics = [
  { label: 'Pedidos no mês', value: 1284, delta: 6.2, deltaLabel: 'em relação ao mês anterior' },
  { label: 'Prazo médio', value: '2,4 dias' },
  { label: 'Devoluções', value: 18, delta: -12, inverse: true, deltaLabel: 'em relação ao mês anterior' },
]

export const regions = [
  ['Norte', 212, '2,9 dias'],
  ['Nordeste', 301, '2,6 dias'],
  ['Centro-Oeste', 168, '2,1 dias'],
  ['Sudeste', 436, '2,0 dias'],
  ['Sul', 167, '2,3 dias'],
]

// Marca fictícia dos exemplos
export const symbol = './exemplos/logo.svg'
export const symbolWhite = './exemplos/logo-branco.svg'
export const siteItems = [
  { label: 'Produto', href: '/produto', current: true },
  { label: 'Preços', href: '/precos' },
  { label: 'Blog', href: '/blog' },
  { label: 'Sobre', href: '/sobre' },
]

export const filters = [{ value: 'all', label: 'Todos' }, { value: 'm', label: 'Modelos' }, { value: 'g', label: 'Guias' }, { value: 'f', label: 'Ferramentas' }]
export const covers = ['painel', 'agenda', 'mapa', 'relatorio', 'apresentacao', 'calculadora']
