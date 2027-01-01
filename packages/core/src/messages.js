/**
 * Os textos fixos dos componentes (botões, rótulos para o leitor de tela, avisos), em português do Brasil, comuns ao
 * Vue e ao React. Para outro idioma, ou outra palavra num projeto, o plugin recebe só o que muda:
 *
 *   genesi({ messages: { locale: 'en-US', dialog: { close: 'Close' }, pagination: { of: (n) => `of ${n}` } } })
 *
 * Texto com valor no meio é uma função. Propriedades como cancelLabel e emptyText continuam valendo e
 * mandam no texto daquele uso.
 */
export const defaultMessages = {
  locale: 'pt-BR',
  common: {
    optional: '(opcional)',
    cancel: 'Cancelar',
    save: 'Salvar',
    close: 'Fechar',
    clear: 'Limpar',
    search: 'Buscar',
    clearSearch: 'Limpar busca',
    loading: 'Carregando',
    moreActions: 'Mais ações',
    notInformed: 'Não informado',
    previous: 'Anterior',
    next: 'Próximo',
    saving: 'Salvando…',
    sending: 'Enviando…',
    newTab: '(abre em nova aba)',
    characters: 'caracteres',
    position: (index, total) => `${index} de ${total}`,
    remove: (name) => `Remover ${name}`,
    moveUp: (name) => `Subir ${name}`,
    moveDown: (name) => `Descer ${name}`,
  },
  dialog: { close: 'Fechar' },
  breadcrumb: { label: 'Caminho' },
  calendar: { label: 'Calendário', previousMonth: 'Mês anterior', nextMonth: 'Próximo mês', month: 'Mês', year: 'Ano' },
  datePicker: {
    open: 'Abrir calendário', choose: 'Escolher data', today: 'Hoje', clear: 'Limpar',
    // Letras do exemplo no campo, na ordem e com o separador do idioma (dd/mm/aaaa em pt-BR)
    letters: { day: 'dd', month: 'mm', year: 'aaaa' },
    invalid: (format) => `Data inválida. Use ${format}.`, from: (day) => `Escolha a partir de ${day}.`, until: (day) => `Escolha até ${day}.`,
  },
  colorPicker: {
    choose: 'Escolher cor', suggested: 'Cores sugeridas', other: 'Outra cor',
    readable: 'Texto branco fica legível sobre esta cor.',
    hardToRead: 'Texto branco fica difícil de ler sobre esta cor. Escolha um tom mais escuro.',
  },
  combobox: {
    placeholder: 'Escolha uma opção', search: 'Buscar', searching: 'Buscando…', none: 'Nenhuma opção.',
    notFound: (term) => `Nada encontrado para “${term}”.`,
    more: (shown, total) => `Mostrando ${shown} de ${total}. Digite para encontrar as outras.`,
    summary: (first, others) => `${first} e mais ${others}`,
    chosen: (count) => `${count} ${count === 1 ? 'escolhida' : 'escolhidas'}`,
  },
  copyButton: { label: 'Copiar', copied: 'Copiado', failed: 'Não foi possível copiar' },
  printButton: { label: 'Imprimir' },
  localeSwitcher: { label: 'Idioma' },
  codeSnippet: { showMore: 'Mostrar tudo', showLess: 'Mostrar menos', plain: 'Texto', copy: (label) => `Copiar ${label.toLowerCase()}` },
  newPassword: {
    email: 'E-mail',
    password: 'Senha nova',
    passwordHelp: 'No mínimo 8 caracteres.',
    confirmation: 'Repita a senha nova',
    passwordRequired: 'Informe a senha nova.',
    confirmationRequired: 'Repita a senha nova.',
    mismatch: 'As senhas não são iguais.',
    submit: 'Salvar senha',
  },
  numberInput: { decrement: 'Diminuir', increment: 'Aumentar' },
  passwordInput: { show: 'Mostrar senha', hide: 'Ocultar senha', capsLock: 'Caps Lock ligado' },
  pinInput: { label: 'Código de verificação', digit: (label, index, total) => `${label}, número ${index} de ${total}` },
  progressBar: { failed: 'Falhou', done: 'Concluído', active: 'Em andamento' },
  richText: {
    toolbar: 'Formatação',
    bold: 'Negrito', italic: 'Itálico', strike: 'Tachado', heading: 'Título', subheading: 'Subtítulo',
    bulletList: 'Lista', orderedList: 'Lista numerada', quote: 'Citação', link: 'Link', unlink: 'Remover link',
    undo: 'Desfazer', redo: 'Refazer', linkPrompt: 'Endereço do link (deixe vazio para remover)',
  },
  timeInput: {
    placeholder: 'hh:mm', invalid: 'Hora inválida. Use de 00:00 a 23:59.',
    from: (time) => `Use a partir de ${time}.`, until: (time) => `Use até ${time}.`,
  },
  toast: { label: 'Aviso' },
  toggletip: { label: (subject) => `Mais sobre: ${subject}` },
  account: {
    open: 'Abrir menu da conta',
    label: 'Conta',
    darkTheme: 'Tema escuro',
    switchTo: 'Trocar de organização',
    search: 'Buscar organização',
    none: 'Nenhuma organização encontrada.',
    logout: 'Sair',
  },
  appShell: {
    home: 'Ir para o início',
    homeCrumb: 'Início',
    openMenu: 'Abrir menu',
    menu: 'Menu',
    menuDescription: 'Navegação do app',
    mainMenu: 'Menu principal',
    collapse: 'Minimizar menu',
    expand: 'Expandir menu',
  },
  attachment: { preview: '(ampliar a imagem)' },
  businessHours: {
    empty: 'Horário não informado', open: 'Aberto', closed: 'Fechado', everyDay: 'Todos os dias',
    days: {
      monday: 'Segunda-feira', tuesday: 'Terça-feira', wednesday: 'Quarta-feira', thursday: 'Quinta-feira',
      friday: 'Sexta-feira', saturday: 'Sábado', sunday: 'Domingo',
    },
    // No resumo: "Segunda a sexta"; a primeira letra vira maiúscula sozinha
    shortDays: { monday: 'segunda', tuesday: 'terça', wednesday: 'quarta', thursday: 'quinta', friday: 'sexta', saturday: 'sábado', sunday: 'domingo' },
    dayRange: (first, last) => `${first} a ${last}`,
    period: (opens, closes) => `${opens} às ${closes}`,
    until: 'às',
    // period: a posição do intervalo, quando o dia tem mais de um
    opensAt: (day, period) => `${day}, abre às${period ? `, intervalo ${period}` : ''}`,
    closesAt: (day, period) => `${day}, fecha às${period ? `, intervalo ${period}` : ''}`,
    add: 'Adicionar intervalo',
    addTo: (day) => `Adicionar intervalo em ${day}`,
    remove: (day, period) => `Remover intervalo ${period} de ${day}`,
    copyToWeek: 'Usar o mesmo horário até sexta',
  },
  carousel: { previous: 'Anterior', next: 'Próximo' },
  chart: {
    loading: 'Carregando o gráfico',
    retry: 'Tentar de novo',
    empty: 'Nenhum registro no período.',
    showTable: 'Ver como tabela',
    showChart: 'Ver como gráfico',
    category: 'Período',
    missing: 'Sem dado',
    omitted: (names) => (names.length === 1 ? `Mais 1 série só na tabela: ${names[0]}.` : `Mais ${names.length} séries só na tabela: ${names.join(', ')}.`),
    periodOf: (title) => `Período de ${title}`,
    summary: (totals) => `Total no período: ${totals}. Use "Ver como tabela" para ler cada valor.`,
    periods: [
      { value: 7, label: '7 dias' },
      { value: 30, label: '30 dias' },
      { value: 90, label: '90 dias' },
      { value: 365, label: '12 meses' },
    ],
  },
  dataTable: { empty: 'Nenhum registro encontrado.', order: 'Ordem', defaultOrder: 'Padrão da lista', actions: 'Ações' },
  dateRange: { legend: 'Período', from: (legend) => `${legend}: de`, to: (legend) => `${legend}: até` },
  detailList: {
    copy: (label) => `Copiar ${label}`, copied: (label) => `${label} copiado`, failed: (label) => `Não foi possível copiar ${label}`,
    failedHelp: 'Não foi possível copiar. Selecione o texto e copie.',
  },
  explainerPhone: { space: 'espaço', go: 'seguir' },
  fileUpload: {
    choose: (multiple) => (multiple ? 'Selecione os arquivos' : 'Selecione um arquivo'),
    drop: (multiple) => (multiple ? ' ou arraste-os para esta área' : ' ou arraste-o para esta área'),
    upTo: (megabytes, multiple) => `até ${megabytes} MB${multiple ? ' cada' : ''}`,
    refused: (name, accept) => `"${name}" não é um tipo aceito.${accept ? ` Envie ${accept}.` : ''}`,
    tooBig: (name, size, megabytes) => `"${name}" tem ${size}. O limite é ${megabytes} MB.`,
    tooMany: (max) => `Envie no máximo ${max} arquivos.`,
    state: 'Situação', size: 'Tamanho', ready: 'Pronta para enviar', current: 'Arquivo atual',
    readyToSend: 'pronto para enviar', replace: 'Trocar', remove: 'Remover',
    enlargeOf: (name) => `Ampliar ${name}`, uploading: (name) => `Enviando ${name}`,
    enlarge: 'Ampliar a imagem', previewAlt: 'Prévia da imagem', chosen: 'Arquivos escolhidos',
  },
  formActions: { submit: 'Salvar alterações', unsaved: 'Alterações não salvas', saved: 'Salvo', leave: 'Há alterações não salvas. Sair mesmo assim?' },
  formDialog: { discard: 'Há alterações não salvas. Fechar mesmo assim?' },
  iconPicker: {
    choose: 'Escolher ícone', remove: 'Remover ícone', icons: 'Ícones', search: 'Buscar ícone', loading: 'Carregando ícones…',
    none: (term) => `Nenhum ícone para "${term}".`,
    more: (shown, total) => `Mostrando ${shown} de ${total}. Escreva mais para encontrar.`,
    hint: 'Busque pelo nome em português ou em inglês: casa, home, foguete.',
    failed: 'Não foi possível carregar os ícones. Feche e tente de novo.',
  },
  inertia: {
    loadingMore: 'Carregando…',
    listFailed: 'Não foi possível atualizar a lista. Tente de novo.',
  },
  lightbox: {
    previous: 'Imagem anterior', next: 'Próxima imagem', dimensions: 'Dimensões', measuring: 'Carregando…', loading: 'Carregando a imagem…',
    failed: 'Não foi possível mostrar a imagem. Tente abrir em nova aba.',
    one: 'Imagem ampliada, com os dados ao lado.',
    many: (index, total) => `Imagem ${index} de ${total}. As setas do teclado passam de uma para outra.`,
    download: 'Baixar', open: 'Abrir em nova aba',
  },
  listToolbar: { filters: 'Filtros', clearAll: 'Limpar tudo', removeFilter: (label) => `Remover filtro ${label}` },
  messageComposer: {
    label: 'Mensagem', placeholder: 'Escreva a mensagem', submit: 'Enviar mensagem', accept: 'PDF, Word, imagem ou ZIP',
    attach: 'Anexar arquivo', replace: 'Trocar anexo', removeAttachment: (name) => `Remover anexo ${name}`,
    empty: 'Escreva a mensagem antes de enviar.', tooLong: (max) => `A mensagem passou de ${max} caracteres.`,
    limit: (types, megabytes) => `${types}, até ${megabytes} MB.`, shortcut: 'Ctrl + Enter envia.',
  },
  messageThread: {
    label: 'Mensagens do atendimento', removedPerson: 'Pessoa removida', at: (date, time) => `${date} às ${time}`,
    from: (author) => `Mensagem de ${author ?? 'pessoa removida'}`,
  },
  metric: { up: 'aumento de', down: 'queda de', same: 'sem variação,', missing: 'sem dado' },
  motionPlayer: {
    role: 'vídeo', at: (time, duration, chapter) => `${time} de ${duration}${chapter ? `, ${chapter}` : ''}`,
    close: 'Fechar', time: 'Tempo do vídeo', play: 'Reproduzir', pause: 'Pausar', replay: 'Assistir de novo',
    mute: 'Desativar o som', unmute: 'Ativar o som', volume: 'Volume', captions: 'Legendas',
    fullscreen: 'Tela cheia', exitFullscreen: 'Sair da tela cheia',
  },
  pagination: {
    label: 'Paginação', page: 'Página', goTo: 'Ir para a página', previous: 'Página anterior', next: 'Próxima página',
    of: (total) => `de ${total}`,
  },
  rankingList: {
    current: 'Você', empty: 'Nenhum resultado ainda.', loading: 'Carregando o ranking', retry: 'Tentar de novo', all: 'Ver todos',
    count: (total) => `${total} ${total === 1 ? 'posição' : 'posições'}`, unit: (unit) => `valores em ${unit}`,
    showFirst: (limit) => `Mostrar só os ${limit} primeiros`, showAll: (total) => `Ver todos (${total})`,
  },
  repeatableList: {
    add: 'Adicionar', empty: 'Nenhum item ainda.', item: (index) => `Item ${index}`, removed: (name) => `${name} removido.`,
    moved: (name, index, total) => `${name} agora é o ${index}º de ${total}.`, limit: 'limite atingido',
  },
  rowActions: { label: (subject) => `Ações de ${subject}` },
  siteHeader: { label: 'Menu principal', open: 'Abrir menu', close: 'Fechar menu' },
  sortableList: {
    help: 'Para mudar a ordem, foque a alça de um item e use as setas para cima e para baixo.',
    handle: (name, index, total) => `Mover ${name}, posição ${index} de ${total}`,
    moved: (name, index, total) => `${name}: posição ${index} de ${total}.`,
  },
  stepper: { label: 'Etapas', of: (index, total) => `Etapa ${index} de ${total}`, done: 'concluída', current: 'etapa atual', next: 'a fazer' },
  switchField: { on: 'Ligado', off: 'Desligado' },
}

/** @typedef {typeof defaultMessages} DefaultMessages */
/** Só o que muda: cada grupo e cada texto são opcionais. @typedef {{ [K in keyof DefaultMessages]?: DefaultMessages[K] extends object ? Partial<DefaultMessages[K]> : DefaultMessages[K] }} Messages */

const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value)
export const mergeMessages = (base, extra = {}) =>
  Object.fromEntries(
    [...new Set([...Object.keys(base), ...Object.keys(extra)])].map((key) => [
      key,
      isObject(base[key]) && isObject(extra[key]) ? mergeMessages(base[key], extra[key]) : extra[key] ?? base[key],
    ]),
  )

/** O texto de um caminho, como 'pinInput.label' */
export const messageAt = (messages, path) => path.split('.').reduce((group, key) => group?.[key], messages)
