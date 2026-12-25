// Paleta de cores por nome (SwatchPicker): identidade de um item, como uma categoria ou uma etiqueta, nunca
// situação. Tons escuros o bastante para um ícone branco por cima ficar legível nos dois temas. O nome (value) é o
// que se grava; o projeto pode passar a própria lista.
export const PALETTE = [
  { value: 'red', label: 'Vermelho', hex: '#DC2626' },
  { value: 'rose', label: 'Rosa-escuro', hex: '#E11D48' },
  { value: 'pink', label: 'Rosa', hex: '#DB2777' },
  { value: 'fuchsia', label: 'Fúcsia', hex: '#C026D3' },
  { value: 'purple', label: 'Roxo', hex: '#9333EA' },
  { value: 'violet', label: 'Violeta', hex: '#7C3AED' },
  { value: 'indigo', label: 'Índigo', hex: '#4F46E5' },
  { value: 'blue', label: 'Azul', hex: '#2563EB' },
  { value: 'sky', label: 'Azul-céu', hex: '#0284C7' },
  { value: 'cyan', label: 'Ciano', hex: '#0891B2' },
  { value: 'teal', label: 'Verde-azulado', hex: '#0D9488' },
  { value: 'emerald', label: 'Esmeralda', hex: '#059669' },
  { value: 'green', label: 'Verde', hex: '#16A34A' },
  { value: 'lime', label: 'Lima', hex: '#4D7C0F' },
  { value: 'yellow', label: 'Amarelo', hex: '#A16207' },
  { value: 'amber', label: 'Âmbar', hex: '#B45309' },
  { value: 'orange', label: 'Laranja', hex: '#EA580C' },
  { value: 'stone', label: 'Pedra', hex: '#57534E' },
  { value: 'neutral', label: 'Neutro', hex: '#525252' },
  { value: 'zinc', label: 'Zinco', hex: '#52525B' },
  { value: 'gray', label: 'Cinza', hex: '#4B5563' },
  { value: 'slate', label: 'Ardósia', hex: '#475569' },
]

const byName = Object.fromEntries(PALETTE.map((color) => [color.value, color]))

// Cor salva, ou cinza quando falta ou é desconhecida
export const paletteColor = (name) => byName[name] ?? byName.gray
