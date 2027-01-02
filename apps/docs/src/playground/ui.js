// Textos e classes do playground, comuns ao Vue e ao React
export const css = {
  lab: 'lg:grid lg:grid-cols-[21rem_minmax(0,1fr)] lg:items-start',
  aside: 'grid auto-rows-max content-start gap-4 border-b border-border bg-background p-4 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r',
  main: 'grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 p-4',
  columns: 'grid gap-4 md:grid-cols-2',
  three: 'grid gap-4 md:grid-cols-2 2xl:grid-cols-3',
  column: 'grid min-w-0 content-start border border-border',
  head: 'grid gap-3 border-b border-border bg-layer p-4',
  options: 'grid grid-cols-2 gap-3',
  scope: 'grid content-start gap-6 p-4 sm:p-6',
  title: 'font-heading text-xl font-semibold',
  label: 'text-xs text-muted-foreground',
  option: 'grid min-w-0 gap-1 text-xs text-muted-foreground',
  select: 'h-8 w-full min-w-0 border border-border-strong bg-background py-0 pl-2 pr-8 text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring',
  text: 'h-8 w-full min-w-0 border border-border-strong bg-background px-2 py-0 font-mono text-xs text-foreground placeholder:text-placeholder focus:border-ring focus:ring-1 focus:ring-ring aria-[invalid=true]:border-error',
  area: 'h-[28rem] w-full border border-border-strong bg-background p-3 font-mono text-xs leading-5 text-foreground focus:border-ring focus:ring-1 focus:ring-ring',
  swatch: 'h-8 w-10 shrink-0 cursor-pointer border border-border-strong bg-background p-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring',
  range: 'h-6 w-full cursor-pointer accent-primary',
  details: 'border-b border-border',
  summary: 'flex h-10 cursor-pointer items-center justify-between gap-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring',
  fields: 'grid gap-4 pb-4',
  field: 'grid gap-1',
  fieldHead: 'flex min-h-6 items-baseline justify-between gap-2 text-xs',
  link: 'shrink-0 text-xs text-link underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring',
  note: 'text-xs leading-5 text-muted-foreground',
  error: 'text-xs leading-5 text-error',
  count: 'text-xs text-muted-foreground',
  part: 'text-xs opacity-80',
  boxes: 'grid gap-3 sm:grid-cols-2',
  box: 'rounded-surface border border-border bg-layer px-[var(--gutter)] py-4 text-sm',
  floating: 'rounded-surface bg-popover px-[var(--gutter)] py-4 text-sm text-popover-foreground shadow-lg',
}

export const MODES = [{ value: 'page', label: 'Da página' }, { value: 'light', label: 'Claro' }, { value: 'dark', label: 'Escuro' }]
export const TABS = [{ value: 'controls', label: 'Controles' }, { value: 'data', label: 'Dados' }, { value: 'css', label: 'CSS' }, { value: 'dtcg', label: 'DTCG' }]
export const modeName = { light: 'claro', dark: 'escuro' }

export const text = {
  help: 'Nome e sobrenome, sem abreviar.',
  missing: 'Informe o nome.',
  notice: 'Sem ele, a transportadora não consegue avisar da entrega.',
  sample: 'Pedidos conferidos até sexta entram na próxima remessa.',
  values: 'Estas peças ainda não leem receitas: seguem só cores, cantos e fontes.',
  data: 'Cole ou edite. O que estiver válido vale na hora; o nome é sempre o da coluna.',
  dtcg: 'Subconjunto do formato do Design Tokens Community Group. Para trazer de outra ferramenta, cole e importe.',
  invalid: 'As colunas mostram a última versão válida.',
  sideBySide: 'Abra as duas janelas: mudam a ordem, as ações e o lugar da ajuda. Foco, Esc e a conferência do nome são os mesmos.',
  composition: 'As duas telas fazem a mesma tarefa com as mesmas peças. Muda a ordem e o lugar de cada parte. Troque as identidades para ver que a estrutura não depende delas.',
  recipes: 'Os mesmos componentes e os mesmos valores, com três receitas. A padrão vem do pacote; a que soma chama a padrão e acrescenta classes; a que substitui usa classes próprias. Nome, rótulo, foco e teclado são da peça, e não mudam.',
  approval: 'O último quadro de cada coluna não existe no Genesi., e é uma composição de fora, feita com as partes do campo e do botão. A ajuda vem antes, o rótulo depois, o erro tem o ícone à direita, e a espera toma o lugar do ícone.',
  usage: 'Na linha Largo, px-10 e shadow-none vieram de quem usa a peça. Vencem nas três colunas.',
  themes: 'Cada quadro é um trecho independente da mesma página. Os valores são os do Laboratório: o que você mudar lá aparece aqui. Abra a lista de um quadro escuro: ela também sai escura. E aperte Guardar pelo teclado: o foco fica no botão durante a espera.',
  shell: 'A casca não traz marca nenhuma: logotipo, rodapé e assinatura são lugares que o projeto preenche. Vazio, o lugar não existe: sem faixa, sem link e sem margem guardada.',
  planning: 'O mesmo conteúdo em gráfico, tabela, animação, slides e papel, com as duas identidades. A conta e a escrita ficam num lugar só: mude a nova previsão, e todas as saídas mudam.',
  weeks: 'As cinco cores de gráfico de cada identidade. Traço, ponto e trama distinguem as séries sem a cor: troque a visão para conferir.',
  nested: 'Abra a janela e, dentro dela, a segunda. A de dentro tem a identidade Sul e segue o tema escuro da de fora.',
}
export const transports = [{ value: 'rodoviario', label: 'Rodoviário' }, { value: 'aereo', label: 'Aéreo' }, { value: 'maritimo', label: 'Marítimo' }]
/** O que se liga e desliga na página Casca */
export const places = [
  { key: 'logo', label: 'Logotipo', description: 'No alto, à esquerda. Minimizado o menu, vira só a letra. No celular, aparece no painel do menu.' },
  { key: 'footer', label: 'Rodapé', description: 'À esquerda da faixa de baixo.' },
  { key: 'brand', label: 'Assinatura', description: 'À direita da faixa de baixo.' },
]
/** Os controles da página Planejamento */
export const planning = {
  locales: [{ value: 'pt-BR', label: 'Português' }, { value: 'en-US', label: 'Inglês' }],
  cases: [{ value: 'exemplo', label: 'Exemplo' }, { value: 'no-prazo', label: 'Tudo no prazo (zero)' }, { value: 'sem-previsao', label: 'Sem previsão (ausente)' }, { value: 'titulo-longo', label: 'Título longo' }, { value: 'longa', label: '40 itens' }],
  views: [{ value: 'screen', label: 'Tela' }, { value: 'sheet', label: 'Folha A4' }, { value: 'slides', label: 'Slides' }, { value: 'memo', label: 'Memorando' }],
}
/** As três maneiras de dar forma, na página Receitas */
export const ways = [{ form: 'padrao', label: 'Padrão', note: 'Nenhuma receita' }, { form: 'norte', label: 'Soma', note: 'A receita do Norte: a padrão, mais compacta' }, { form: 'sul', label: 'Substitui', note: 'A receita do Sul: arredondada, com sombra e vidro, ícone à direita' }]
/** Onde fica cada parte da janela, na ordem de leitura */
export const anatomy = {
  norte: ['Título e descrição', 'Nome, com ajuda embaixo (o erro a substitui)', 'Código', 'Cancelar e Salvar, no rodapé', 'Fechar, no canto'],
  sul: ['Cancelar, título e Salvar, na mesma barra', 'Descrição', 'Nome, com ajuda acima (continua à vista com o erro)', 'Código'],
}
