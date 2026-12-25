// Conteúdo de exemplo do catálogo: uma biblioteca fictícia de modelos, guias e ferramentas.
export const brand = { name: 'Acme', section: 'Biblioteca', logo: './exemplos/logo.svg', logoWhite: './exemplos/logo-branco.svg' }

export const types = {
  template: 'Modelo',
  guide: 'Guia',
  tool: 'Ferramenta',
}

export const filters = [
  { value: 'all', label: 'Todos' },
  { value: 'template', label: 'Modelos' },
  { value: 'guide', label: 'Guias' },
  { value: 'tool', label: 'Ferramentas' },
]

export const nav = [
  { label: 'Início', href: '#topo' },
  { label: 'Modelos', href: '#modelos' },
  { label: 'Guias', href: '#guias' },
  { label: 'Ferramentas', href: '#ferramentas' },
]

// Fileiras do catálogo, na ordem da página
export const collections = [
  { id: 'destaques', title: 'Em destaque', featured: true },
  { id: 'guias', title: 'Guias e apresentações', type: 'guide' },
  { id: 'modelos', title: 'Modelos prontos', type: 'template' },
  { id: 'ferramentas', title: 'Ferramentas e calculadoras', type: 'tool' },
]

export const items = [
  { id: 'painel', type: 'template', featured: true, badge: 'Novo', title: 'Painel de indicadores', description: 'Modelo de painel com os números da semana, a tendência do mês e as metas da equipe.' },
  { id: 'apresentacao', type: 'guide', featured: true, badge: 'Novo', title: 'Como apresentar um projeto', description: 'Roteiro em dez telas para apresentar objetivo, plano e resultados em menos de quinze minutos.' },
  { id: 'calculadora', type: 'tool', featured: true, title: 'Calculadora de prazos', description: 'Estima a data de entrega a partir das etapas, da equipe disponível e dos feriados.' },
  { id: 'relatorio', type: 'template', featured: true, title: 'Relatório mensal', description: 'Modelo de relatório com resumo, gráficos e próximos passos, pronto para preencher.' },
  {
    id: 'agenda', type: 'template', title: 'Agenda da equipe', detail: true,
    description: 'Modelo de agenda semanal com reuniões fixas, entregas e folgas da equipe.',
    body: ['Uma semana por tela, com uma cor por tipo de compromisso.', 'Funciona no computador e no celular, e pode ser impressa.'],
    meta: [['Tipo', 'Modelo'], ['Situação', 'Pronto para usar'], ['Formato', 'Planilha e PDF']],
    url: '#agenda', cta: 'Baixar o modelo',
  },
  {
    id: 'mapa', type: 'tool', featured: true, badge: 'Prévia', detail: true,
    title: 'Mapa de entregas',
    description: 'Mostra no mapa as entregas do dia, com a situação de cada uma e a rota sugerida.',
    body: ['Proposta de tela para acompanhar entregas em tempo real.', 'O mapa é o elemento principal, com marcadores por situação e uma lista sincronizada ao lado.'],
    highlights: ['Resumo rápido: total, a caminho e entregues', 'Mapa como foco da tela', 'Lista sincronizada com endereço e horário', 'Navegação inferior no celular'],
    meta: [['Formato', 'Protótipo'], ['Situação', 'Em teste'], ['Plataforma', 'Celular']],
    images: ['mapa', 'painel'],
    url: '#mapa', cta: 'Abrir o protótipo',
  },
].map((item) => ({
  ...item,
  url: item.url ?? `#${item.id}`,
  cover: `./exemplos/capas/${item.id}.svg`,
  // Galeria do detalhe: as imagens do item, ou só a capa
  gallery: (item.images ?? [item.id]).map((name) => `./exemplos/capas/${name}.svg`),
  typeLabel: types[item.type],
}))
