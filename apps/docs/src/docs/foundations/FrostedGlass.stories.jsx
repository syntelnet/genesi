import { filterBar, glassBackgrounds, glassFallback, glassHeader } from '#figures'

export default {
  // Figuras da página Fundamentos/Vidro fosco; não aparecem sozinhas no menu
  title: 'Interno/Fundamentos/Vidro fosco',
  tags: ['!autodocs', '!dev'],
  parameters: { layout: 'fullscreen' },
}

export const Cabecalho = { name: 'Cabeçalho com a página rolando atrás', render: glassHeader }
export const Fundos = { name: 'Sobre fundos variados, nos dois temas', render: glassBackgrounds }
export const Contingencia = { name: 'Sem suporte ou com menos transparência', render: glassFallback }
export const BarraDeFiltros = { name: 'Barra de filtros que acompanha a rolagem', render: filterBar }
