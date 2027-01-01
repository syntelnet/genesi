// As propriedades que querem dizer a mesma coisa em toda peça, descritas uma vez. Vale só onde o componente não diz nada: o comentário dele
// vence. Onde o nome muda de sentido, a descrição é por componente ("Metric.value"). Nome que não está aqui nem no componente sai sem
// descrição e entra na fila (catalog.mjs --gaps); nos de CRITICAL, a conferência reprova

/** Estado controlado, envio, foco, portais, servidor e acessibilidade: errar aqui quebra a tela, e não só a aparência */
export const CRITICAL = ['modelValue', 'value', 'defaultValue', 'onValueChange', 'open', 'defaultOpen', 'onOpenChange', 'checked', 'defaultChecked', 'onCheckedChange', 'name', 'required', 'disabled', 'form', 'loading', 'id', 'invalid', 'error', 'errors', 'errorKey', 'modal', 'forceMount', 'unmountOnHide', 'to', 'reference', 'asChild', 'as', 'disableOutsidePointerEvents', 'initialFocus', 'onFocus', 'onBlur', 'headingLevel', 'multiple', 'dir', 'aria-label', 'aria-labelledby', 'aria-describedby', 'aria-invalid', 'ref', 'children', 'guard', 'onRetry']

const GENERAL = {
  // Estado controlado
  modelValue: 'O valor, por `v-model`. A peça não o guarda: sem quem receba o evento, a tela não muda.',
  value: 'O valor controlado. Quem passa `value` atualiza-o em `onValueChange`; para a peça guardar sozinha, use `defaultValue`, se ela o tiver.',
  defaultValue: 'O valor de partida, quando é a peça que o guarda. Mudá-lo depois não muda a tela.',
  onValueChange: 'Chamada com o valor novo a cada escolha.',
  open: 'Se está aberta, controlada por quem usa. Sem ela, a peça abre e fecha sozinha.',
  defaultOpen: 'Começa aberta, e depois a peça cuida de abrir e fechar.',
  onOpenChange: 'Chamada com `true` ou `false` quando a pessoa abre ou fecha, também por Esc e por clique fora.',
  checked: 'Se está marcada, controlada por quem usa: atualize em `onCheckedChange`.',
  defaultChecked: 'Começa marcada, e depois a peça guarda a escolha.',
  onCheckedChange: 'Chamada com o estado novo a cada troca.',
  // Formulário
  name: 'O nome do campo no envio do formulário. Sem ele, o valor não é enviado.',
  required: 'O navegador não envia o formulário enquanto estiver vazio, e o leitor de tela anuncia que é obrigatório.',
  disabled: 'Sem foco, sem clique e fora do envio do formulário.',
  loading: 'Esperando o servidor: mostra a espera, guarda o foco e ignora novo clique, Enter e Espaço. Não é `disabled`, que tira o foco.',
  invalid: 'Marca como inválido, para a cor e para o leitor de tela. O texto do erro vai à parte.',
  error: 'O texto do erro, ligado ao campo. Vazio, não há erro.',
  id: 'O `id` do elemento, para o rótulo e as descrições apontarem para ele. Sem um, a peça cria o seu.',
  multiple: 'Aceita mais de um: o valor passa a ser uma lista.',
  // Foco e acessibilidade
  onFocus: 'Chamada quando o controle recebe o foco.',
  onBlur: 'Chamada quando o controle perde o foco. É onde se costuma validar.',
  'aria-label': 'O nome para o leitor de tela, quando não há rótulo visível.',
  'aria-labelledby': 'O `id` do elemento que dá o nome.',
  'aria-describedby': 'O `id` da ajuda e do erro. O `FormField` já o passa.',
  'aria-invalid': 'Diz que o valor está errado. O `FormField` já o passa.',
  headingLevel: 'O nível do título, de 1 a 6, para seguir a ordem da página. Não muda o tamanho.',
  // Portais, desmontagem e servidor
  modal: 'Aberta, prende o foco, e o resto da página não responde nem é lido.',
  forceMount: 'Mantém no documento mesmo fechado, para quem anima a saída por conta própria. Sem ele, fechado não existe na página.',
  unmountOnHide: 'Tira do documento o conteúdo que não aparece. Com `false`, ele fica, e o que foi digitado também.',
  disableOutsidePointerEvents: 'Enquanto está aberta, o resto da página não responde ao ponteiro.',
  reference: 'O elemento que serve de âncora para a posição, quando não é o acionador.',
  asChild: 'Passa o comportamento e as classes ao único filho, em vez de criar um elemento.',
  as: 'O elemento ou componente a desenhar.',
  ref: 'O elemento por baixo, para pôr o foco ou medir.',
  children: 'O conteúdo.',
  dir: 'A direção da leitura: `ltr` ou `rtl`. Vale para as setas do teclado; a aparência não foi conferida da direita para a esquerda.',
  onRetry: 'Chamada pelo botão de tentar de novo, que só aparece quando ela existe.',
  // Posição de camada
  side: 'O lado do acionador em que abre. Sem espaço, vira para o outro.',
  align: 'O alinhamento com o acionador: `start`, `center` ou `end`.',
  sideOffset: 'A distância do acionador, em pixels.',
  alignOffset: 'O deslocamento no alinhamento, em pixels.',
  avoidCollisions: 'Vira e desliza para caber na janela. Com `false`, fica onde foi pedido, mesmo cortada.',
  collisionBoundary: 'O elemento em que precisa caber. Sem ele, a janela.',
  collisionPadding: 'A folga até a borda de onde precisa caber, em pixels.',
  arrowPadding: 'A folga entre a seta e os cantos, em pixels.',
  sideFlip: 'Vira para o lado oposto quando não cabe.',
  alignFlip: 'Troca o alinhamento quando não cabe.',
  hideWhenDetached: 'Some quando o acionador sai da vista.',
  positionStrategy: 'O `position` do CSS: `absolute` ou `fixed`.',
  updatePositionStrategy: 'Quando recalcular a posição: `optimized`, ao rolar e mudar de tamanho, ou `always`, a cada quadro.',
  disableUpdateOnLayoutShift: 'Não recalcula a posição quando o conteúdo em volta muda de lugar.',
  prioritizePosition: 'Cabe na janela mesmo que cubra o acionador.',
  textValue: 'O texto usado na busca ao digitar, quando o conteúdo não é só texto.',
  orientation: 'O sentido: `horizontal` ou `vertical`. As setas do teclado o seguem.',
  // O mesmo sentido em toda peça
  label: 'O nome visível ou lido. Diz o que é, sem ponto no fim.',
  title: 'O título.',
  description: 'O texto de apoio, perto do rótulo ou do título.',
  placeholder: 'Um exemplo dentro do campo vazio. Não substitui o rótulo.',
  emptyText: 'A frase de quando não há nada a mostrar.',
  submitLabel: 'O texto do botão que envia.',
  cancelLabel: 'O texto do botão que desiste.',
  optional: 'Escreve "opcional" ao lado do rótulo.',
  href: 'O endereço. Com ele, é um link; segue o roteador do projeto.',
  divider: 'Uma linha que separa do que vem ao lado.',
  bordered: 'Uma linha em volta.',
  flush: 'Sem o recuo dos lados, para o conteúdo ir de uma borda à outra.',
  sticky: 'Fica preso à borda enquanto a página rola.',
  accept: 'Os tipos de arquivo aceitos, como no `accept` do HTML. O servidor confere de novo.',
  acceptLabel: 'Os tipos aceitos, escritos para a pessoa.',
  maxSize: 'O maior tamanho de cada arquivo, em MB. O servidor confere de novo.',
}

const both = (names, text) => Object.fromEntries(names.map((name) => [name, text]))
const SPECIFIC = {
  ...both(['RadioGroupItem.value', 'DropdownMenuRadioItem.value', 'SelectItem.value'], 'O valor que a escolha passa a ter quando esta opção é marcada.'),
  ...both(['TabsContent.value', 'TabsTrigger.value', 'AccordionItem.value'], 'O nome que liga o acionador ao conteúdo, e o valor de quando está aberto.'),
  ...both(['Checkbox.value', 'Switch.value'], 'O texto enviado no formulário quando está marcada. Sem ele, vai `on`.'),
  'DropdownMenuItem.value': 'O identificador do item no menu. Sem ele, a peça cria um.',
  'DropdownMenuCheckboxItem.value': 'O identificador do item no menu. Sem ele, a peça cria um.',
  'DropdownMenuCheckboxItem.modelValue': 'Se o item está marcado, por `v-model`.',
  'Checkbox.modelValue': '`true`, `false` ou `\'indeterminate\'`, por `v-model`. Parcial é só aparência e leitura: diz que parte dos itens está marcada.',
  'Checkbox.checked': '`true`, `false` ou `\'indeterminate\'`, controlado por quem usa. Parcial é só aparência e leitura: diz que parte dos itens está marcada.',
  'Checkbox.defaultValue': 'Começa marcada, desmarcada ou parcial, e depois a peça guarda a escolha.',
  'Switch.defaultValue': 'Começa ligada, e depois a peça guarda a escolha.',
  'CopyButton.value': 'O texto que vai para a área de transferência.',
  'Metric.value': 'O número ou texto em destaque. `null` mostra que não há dado, e é diferente de zero.',
  'ProgressBar.value': 'Quanto já foi, de 0 a 100. Sem valor, mostra que está em andamento, sem dizer quanto.',
  'Attachment.name': 'O nome do arquivo, como aparece na tela.',
  'Identity.name': 'O nome da pessoa ou da organização, como aparece na tela.',
  ...both(['Combobox.loading'], 'Buscando no servidor: a lista mostra a espera, e a busca continua aceitando texto.'),
  ...both(['Metric.loading', 'RankingList.loading', 'DataTable.loading', 'ChartPanel.loading'], 'Buscando os dados: mostra a espera no lugar deles.'),
  ...both(['RankingList.error', 'ChartPanel.error'], 'A frase de quando os dados não vieram, no lugar deles.'),
  'FieldGroup.error': 'O texto do erro do grupo inteiro, ligado à legenda.',
  'BusinessHoursField.errors': 'Os erros do servidor, um texto por dia ou por intervalo, com a chave que ele usa.',
  'BusinessHoursField.errorKey': 'O começo da chave dos erros, quando o campo tem outro nome no servidor.',
  'FormActions.form': 'O formulário do Inertia, de `useForm()`: dá de uma vez `dirty`, `loading` e `saved`.',
  'FormActions.guard': 'Avisa antes de sair da página com alterações não salvas.',
  'FormActions.loading': 'Salvando: o botão mostra a espera e impede o segundo envio.',
  'Tooltip.disabled': 'Não abre a dica. O acionador continua funcionando.',
  'TooltipProvider.disabled': 'Não abre nenhuma dica dentro dele. Os acionadores continuam funcionando.',
  'DropdownMenuPortal.disabled': 'Desenha no próprio lugar, em vez de ir para o fim da página.',
  'DropdownMenuPortal.to': 'O elemento em que o conteúdo é posto. Sem ele, o `body`.',
  'DateRangeField.to': 'O último dia do período, em `AAAA-MM-DD`.',
  'DateRangeField.from': 'O primeiro dia do período, em `AAAA-MM-DD`.',
  'DropdownMenuGroup.id': 'O `id` do grupo, para ligá-lo ao título dele.',
  'Calendar.initialFocus': 'Ao aparecer, leva o foco ao dia escolhido ou, sem um, a hoje.',
  'Accordion.multiple': 'Deixa mais de uma parte aberta.',
  'FileUpload.disabled': 'Não aceita arquivo, e os que já estão não saem.',
  'DropdownMenu.modal': 'Aberto, o resto da página não responde. Com `false`, responde.',
}

/** A descrição comum de uma propriedade sem comentário próprio */
export const glossaryOf = (component, name) => SPECIFIC[`${component}.${name}`] ?? GENERAL[name]

/** Completa as peças: primeiro o outro adaptador, quando diz algo da mesma propriedade; depois o glossário */
export function describeProps(pieces) {
  for (const piece of pieces) for (const [side, other] of [['vue', 'react'], ['react', 'vue']]) for (const [component, { props }] of Object.entries(piece[side]?.components ?? {})) for (const prop of props) {
    if (prop.description || prop.deprecated) continue
    const twin = piece[other]?.components[component]?.props.find(({ name }) => name === prop.name)
    const text = twin?.description || glossaryOf(component, prop.name)
    if (text) prop.description = text
  }
  return pieces
}

/** O que ainda não tem descrição: { total, missing: [{ component, side, prop, critical }] } */
export function gapsOf(pieces) {
  const all = pieces.flatMap((piece) => ['vue', 'react'].flatMap((side) => Object.entries(piece[side]?.components ?? {}).flatMap(([component, { props }]) => props.map((prop) => ({ component, side, prop: prop.name, critical: CRITICAL.includes(prop.name), told: Boolean(prop.description || prop.deprecated) })))))
  return { total: all.length, missing: all.filter(({ told }) => !told).map(({ told, ...item }) => item) }
}

/** Propriedade crítica sem descrição, e descrição que só repete o nome */
export const checkProps = (pieces) => [
  ...gapsOf(pieces).missing.filter(({ critical }) => critical).map(({ component, side, prop }) => `${component}.${prop} (${side}): propriedade crítica sem descrição`),
  ...pieces.flatMap((piece) => ['vue', 'react'].flatMap((side) => Object.entries(piece[side]?.components ?? {}).flatMap(([component, { props }]) => props.filter(({ name, description }) => description && description.replace(/[^\w]/g, '').toLowerCase() === name.toLowerCase()).map(({ name }) => `${component}.${name} (${side}): a descrição só repete o nome`)))),
]
