import { getCurrentInstance, inject } from 'vue'
import { configureDates } from './date.js'

/**
 * Os textos fixos dos componentes (botões, rótulos para o leitor de tela, avisos), em português do Brasil.
 * Para outro idioma, ou outra palavra num projeto, passe só o que muda no plugin:
 *
 *   app.use(genesi({ messages: { locale: 'en-US', dialog: { close: 'Close' }, pagination: { of: (n) => `of ${n}` } } }))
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
  },
  dialog: { close: 'Fechar' },
  breadcrumb: { label: 'Caminho' },
  calendar: { previousMonth: 'Mês anterior', nextMonth: 'Próximo mês', month: 'Mês', year: 'Ano' },
  datePicker: {
    open: 'Abrir calendário', choose: 'Escolher data', today: 'Hoje', clear: 'Limpar',
    // Letras do exemplo no campo, na ordem e com o separador do idioma (dd/mm/aaaa em pt-BR)
    letters: { day: 'dd', month: 'mm', year: 'aaaa' },
    invalid: (format) => `Data inválida. Use ${format}.`, from: (day) => `Escolha a partir de ${day}.`, until: (day) => `Escolha até ${day}.`,
  },
  colorPicker: { choose: 'Escolher cor', suggested: 'Cores sugeridas' },
  combobox: { placeholder: 'Escolha uma opção', search: 'Buscar', searching: 'Buscando…' },
  copyButton: { label: 'Copiar', copied: 'Copiado', failed: 'Não foi possível copiar' },
  printButton: { label: 'Imprimir' },
  localeSwitcher: { label: 'Idioma' },
  codeSnippet: { showMore: 'Mostrar tudo', showLess: 'Mostrar menos' },
  newPassword: {
    email: 'E-mail',
    password: 'Senha nova',
    passwordHelp: 'No mínimo 8 caracteres.',
    confirmation: 'Repita a senha nova',
    passwordRequired: 'Informe a senha nova.',
    confirmationRequired: 'Repita a senha nova.',
    mismatch: 'As senhas não são iguais.',
    submit: 'Salvar senha',
    saving: 'Salvando…',
  },
  numberInput: { decrement: 'Diminuir', increment: 'Aumentar' },
  passwordInput: { show: 'Mostrar senha', hide: 'Ocultar senha', capsLock: 'Caps Lock ligado' },
  pinInput: { label: 'Código de verificação' },
  progressBar: { failed: 'Falhou', done: 'Concluído', active: 'Em andamento' },
  richText: {
    toolbar: 'Formatação',
    bold: 'Negrito', italic: 'Itálico', strike: 'Tachado', heading: 'Título', subheading: 'Subtítulo',
    bulletList: 'Lista', orderedList: 'Lista numerada', quote: 'Citação', link: 'Link', unlink: 'Remover link',
    undo: 'Desfazer', redo: 'Refazer', linkPrompt: 'Endereço do link (deixe vazio para remover)',
  },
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
  attachment: { preview: '(ampliar a imagem)', newTab: '(abre em nova aba)' },
  businessHours: { empty: 'Horário não informado' },
  carousel: { previous: 'Anterior', next: 'Próximo' },
  chart: {
    loading: 'Carregando o gráfico',
    retry: 'Tentar de novo',
    empty: 'Nenhum registro no período.',
    showTable: 'Ver como tabela',
    showChart: 'Ver como gráfico',
    category: 'Período',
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
  dateRange: { legend: 'Período' },
  fileUpload: {
    choose: (multiple) => (multiple ? 'Selecione os arquivos' : 'Selecione um arquivo'),
    drop: (multiple) => (multiple ? ' ou arraste-os para esta área' : ' ou arraste-o para esta área'),
    upTo: (megabytes, multiple) => `até ${megabytes} MB${multiple ? ' cada' : ''}`,
    refused: (name, accept) => `"${name}" não é um tipo aceito.${accept ? ` Envie ${accept}.` : ''}`,
    tooBig: (name, size, megabytes) => `"${name}" tem ${size}. O limite é ${megabytes} MB.`,
    tooMany: (max) => `Envie no máximo ${max} arquivos.`,
    state: 'Situação', size: 'Tamanho', ready: 'Pronta para enviar', current: 'Arquivo atual',
    enlarge: 'Ampliar a imagem', previewAlt: 'Prévia da imagem', chosen: 'Arquivos escolhidos',
  },
  formActions: { submit: 'Salvar alterações', unsaved: 'Alterações não salvas' },
  iconPicker: {
    choose: 'Escolher ícone', remove: 'Remover ícone', icons: 'Ícones',
    hint: 'Busque pelo nome em português ou em inglês: casa, home, foguete.',
    failed: 'Não foi possível carregar os ícones. Feche e tente de novo.',
  },
  inertia: {
    loadingMore: 'Carregando…',
    listFailed: 'Não foi possível atualizar a lista. Tente de novo.',
  },
  lightbox: { previous: 'Imagem anterior', next: 'Próxima imagem' },
  listToolbar: { clearAll: 'Limpar tudo' },
  messageComposer: {
    label: 'Mensagem', placeholder: 'Escreva a mensagem', submit: 'Enviar mensagem', accept: 'PDF, Word, imagem ou ZIP',
    attach: 'Anexar arquivo', replace: 'Trocar anexo', sending: 'Enviando…', removeAttachment: (name) => `Remover anexo ${name}`,
  },
  messageThread: { label: 'Mensagens do atendimento', removedPerson: 'Pessoa removida', at: (date, time) => `${date} às ${time}` },
  motionPlayer: {
    close: 'Fechar', time: 'Tempo do vídeo', play: 'Reproduzir', pause: 'Pausar', replay: 'Assistir de novo',
    mute: 'Desativar o som', unmute: 'Ativar o som', volume: 'Volume', captions: 'Legendas',
    fullscreen: 'Tela cheia', exitFullscreen: 'Sair da tela cheia',
  },
  pagination: {
    label: 'Paginação', page: 'Página', goTo: 'Ir para a página', previous: 'Página anterior', next: 'Próxima página',
    of: (total) => `de ${total}`,
  },
  rankingList: { current: 'Você', empty: 'Nenhum resultado ainda.', loading: 'Carregando o ranking', retry: 'Tentar de novo', all: 'Ver todos' },
  repeatableList: { add: 'Adicionar', empty: 'Nenhum item ainda.' },
  siteHeader: { label: 'Menu principal', open: 'Abrir menu', close: 'Fechar menu' },
  sortableList: { help: 'Para mudar a ordem, foque a alça de um item e use as setas para cima e para baixo.' },
  stepper: { label: 'Etapas', done: 'concluída', current: 'etapa atual', next: 'a fazer' },
}

/** @typedef {typeof defaultMessages} DefaultMessages */
/** Só o que muda: cada grupo e cada texto são opcionais. @typedef {{ [K in keyof DefaultMessages]?: DefaultMessages[K] extends object ? Partial<DefaultMessages[K]> : DefaultMessages[K] }} Messages */

export const MESSAGES = Symbol('genesi-messages')

const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value)
export const mergeMessages = (base, extra = {}) =>
  Object.fromEntries(
    [...new Set([...Object.keys(base), ...Object.keys(extra)])].map((key) => [
      key,
      isObject(base[key]) && isObject(extra[key]) ? mergeMessages(base[key], extra[key]) : extra[key] ?? base[key],
    ]),
  )

// Sem plugin, vale o que configureMessages definiu (ou o português)
let globalMessages = defaultMessages
/** @param {Messages} [messages] */
export const configureMessages = (messages = {}) => {
  globalMessages = mergeMessages(defaultMessages, messages)
  // As datas (formatDay, formatDate) seguem o mesmo idioma
  configureDates({ locale: messages.locale })
}

/** Os textos do app (do plugin genesi), ou os padrões. Use no setup ou no default de uma propriedade. @returns {DefaultMessages} */
export const useMessages = () => (getCurrentInstance() ? inject(MESSAGES, globalMessages) : globalMessages)

/** Default de propriedade que vem dos textos: label: { type: String, default: message('pinInput.label') } @param {string} path @returns {() => string} */
export const message = (path) => () => path.split('.').reduce((group, key) => group?.[key], useMessages())
