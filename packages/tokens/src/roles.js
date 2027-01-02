/**
 * O contrato: que papéis existem, de que tipo é cada um e o que acontece quando a identidade não o declara.
 * Aqui não há valor de cor. A identidade neutra (neutral.json) é só uma que cumpre isto.
 *
 * per: onde se declara. mode: muda entre claro e escuro. base: um valor para a identidade toda. measure: em base, e a
 *      densidade pode trocar. Um papel nunca está em dois eixos: por isso modo e densidade não disputam precedência.
 * fallback: o valor de quem não declara, sempre a partir da própria identidade ({papel}) ou neutro. Sem fallback, o papel
 *      é obrigatório; com group, é opcional, mas o grupo se declara inteiro ou não se declara.
 */
const color = (use, fallback) => ({ type: 'color', per: 'mode', use, ...(fallback && { fallback }) })
const grouped = (group, use) => ({ type: 'color', per: 'mode', use, group })
const base = (type, fallback, use, per = 'base') => ({ type, per, use, fallback })
// O par suave de uma situação: fundo, texto e texto de apoio. Sem cores próprias, é a camada com os textos de sempre
const soft = (status, use) => ({
  [`${status}-soft`]: color(`fundo suave: ${use}`, '{layer}'),
  [`${status}-soft-foreground`]: color(`texto no fundo suave: ${use}`, '{foreground}'),
  [`${status}-soft-muted-foreground`]: color(`texto de apoio no fundo suave: ${use}`, '{muted-foreground}'),
})
const syntax = (use, fallback = '{foreground}') => color(`código: ${use}`, fallback)

export const ROLES = {
  // Superfície: as camadas, da página ao que flutua
  background: color('fundo da página e dos painéis'),
  layer: color('camada sobre o fundo'),
  'layer-hover': color('camada sob o ponteiro'),
  'layer-accent': color('camada em destaque', '{layer-hover}'),
  field: color('fundo do campo', '{layer}'),
  'field-on-layer': color('campo dentro de uma camada (.on-layer)', '{background}'),
  'field-on-page': color('campo sobre o fundo da área de conteúdo (.on-page)', { light: '{field-on-layer}', dark: '{layer}' }),
  'field-on-card': color('campo dentro de um painel (.on-card)', { light: '{layer}', dark: '{field-on-layer}' }),
  page: color('área de conteúdo das telas', { light: '{layer}', dark: '{background}' }),
  card: color('painel', '{background}'),
  popover: color('lista e menu que abrem', '{background}'),
  overlay: color('o que cobre a página atrás da janela'),
  // Texto
  foreground: color('texto'),
  'card-foreground': color('texto no painel', '{foreground}'),
  'popover-foreground': color('texto na lista que abre', '{foreground}'),
  'muted-foreground': color('texto de apoio'),
  placeholder: color('exemplo dentro do campo'),
  link: color('link', '{primary}'),
  'on-color': color('texto sobre cor forte ou mídia', '#ffffff'),
  // Ação
  primary: color('ação principal'),
  'primary-hover': color('ação principal sob o ponteiro'),
  'primary-foreground': color('texto da ação principal'),
  secondary: color('ação secundária', '{layer}'),
  'secondary-foreground': color('texto da ação secundária', '{foreground}'),
  muted: color('fundo discreto', '{layer}'),
  accent: color('item escolhido', '{layer-hover}'),
  'accent-foreground': color('texto do item escolhido', '{foreground}'),
  destructive: color('ação que exclui', '{error}'),
  'destructive-foreground': color('texto da ação que exclui', '{background}'),
  // Linha e foco
  border: color('linha'),
  'border-strong': color('linha do campo e contorno que delimita um controle'),
  input: color('linha do campo', '{border-strong}'),
  ring: color('foco do teclado'),
  // Situação. Erro é obrigatório porque o campo depende dele
  error: color('erro'),
  success: grouped('status', 'deu certo'),
  warning: grouped('status', 'atenção'),
  info: grouped('status', 'informação'),
  ...soft('error', 'erro'),
  ...soft('success', 'deu certo'),
  ...soft('warning', 'atenção'),
  ...soft('info', 'informação'),
  // Séries de um gráfico, nesta ordem
  'chart-1': grouped('chart', 'série 1'),
  'chart-2': grouped('chart', 'série 2'),
  'chart-3': grouped('chart', 'série 3'),
  'chart-4': grouped('chart', 'série 4'),
  'chart-5': grouped('chart', 'série 5'),
  // Código: sem cores próprias, fica legível e de uma cor só
  'syntax-keyword': syntax('palavra reservada'),
  'syntax-string': syntax('texto'),
  'syntax-tag': syntax('marca'),
  'syntax-attr': syntax('atributo'),
  'syntax-number': syntax('número'),
  'syntax-comment': syntax('comentário', '{muted-foreground}'),
  'syntax-function': syntax('função'),
  'syntax-meta': syntax('anotação'),
  brand: color('cor de identificação (aberturas)', '{primary}'),
  // Forma
  radius: base('dimension', '0px', 'canto das classes rounded-sm a rounded-xl'),
  'corner-control': base('dimension', '0px', 'canto do que se aciona ou preenche'),
  'corner-surface': base('dimension', '0px', 'canto do que agrupa'),
  'corner-window': base('dimension', '0px', 'canto da janela'),
  'field-outline': base('dimension', '0px', 'linha nos lados e no alto do campo'),
  // Medida: o que a densidade troca
  gutter: base('dimension', '1rem', 'recuo lateral dos blocos', 'measure'),
  'control-height': base('dimension', '2.5rem', 'altura do botão e do campo no tamanho padrão', 'measure'),
  // Elevação: linha no que está pousado, sombra no que flutua
  'shadow-line': { type: 'shadow', per: 'mode', use: 'contorno no lugar de sombra', fallback: { x: '0px', y: '0px', blur: '0px', spread: '1px', color: '{border}' } },
  'shadow-float': { type: 'shadow', per: 'mode', use: 'sombra do que flutua', fallback: { x: '0px', y: '2px', blur: '6px', color: '#000000', alpha: 0.2 } },
  // Vidro: sem valores próprios, é a superfície opaca
  glass: color('tom do vidro', '{background}'),
  'glass-alpha': { type: 'number', per: 'mode', use: 'opacidade do vidro', fallback: 1 },
  'glass-blur': base('dimension', '0px', 'desfoque atrás do vidro'),
  'glass-muted-foreground': color('texto de apoio no vidro', '{muted-foreground}'),
  'glass-link': color('link e foco no vidro', '{link}'),
  // Tipografia: a identidade diz a família; carregar a fonte é do projeto, com o import dele
  'font-text': base('fontFamily', ['ui-sans-serif', 'system-ui', 'sans-serif'], 'fonte do texto'),
  'font-heading': base('fontFamily', '{font-text}', 'fonte de títulos e números grandes'),
  'font-heading-variation': base('fontVariation', 'normal', 'eixos da fonte de título, como { "wdth": 75 }'),
  'font-heading-word-spacing': base('wordSpacing', 'normal', 'espaço entre palavras do título'),
  // Movimento. Tempo com função (aviso que some, espera da busca) é do componente, não da identidade
  'duration-fast': base('duration', '100ms', 'resposta ao ponteiro: cor, contorno'),
  'duration-normal': base('duration', '150ms', 'entrada e saída de janela'),
  'curve-standard': base('curve', [0.2, 0, 0.38, 0.9], 'o que muda sem sair do lugar'),
  'curve-entrance': base('curve', [0, 0, 0.38, 0.9], 'o que entra'),
  'curve-exit': base('curve', [0.2, 0, 1, 0.9], 'o que sai'),
}

/** Quem fica sem cor quando o grupo não é declarado */
export const GROUPS = { status: 'avisos e etiquetas de situação', chart: 'gráficos' }

export const MODES = ['light', 'dark']
/** Valor de quem não declara, em cada modo; undefined: não há */
export const fallbackOf = (name, mode) => {
  const { fallback } = ROLES[name]
  return fallback?.light ? fallback[mode] : fallback
}

/**
 * Contraste que o uso de cada papel pede (WCAG 2.2 AA): 4,5 para texto, 3 para foco, contorno de controle e série de gráfico.
 * [de cima, embaixo, mínimo]. Par em que os dois valem o padrão não se mede: já foi medido nos papéis de que ele vem
 */
export const CONTRAST = [
  ...['background', 'layer', 'layer-hover'].map((under) => ['foreground', under, 4.5]),
  ...['background', 'layer'].flatMap((under) => [['muted-foreground', under, 4.5], ['link', under, 4.5], ['error', under, 4.5], ['ring', under, 3], ['border-strong', under, 3]]),
  ['placeholder', 'field', 4.5],
  ['primary-foreground', 'primary', 4.5],
  ['primary-foreground', 'primary-hover', 4.5],
  ['accent-foreground', 'accent', 4.5],
  ['destructive-foreground', 'destructive', 4.5],
  ...['error', 'success', 'warning', 'info'].flatMap((status) => [[`${status}-soft-foreground`, `${status}-soft`, 4.5], [`${status}-soft-muted-foreground`, `${status}-soft`, 4.5], [status, `${status}-soft`, 3]]),
  ...[1, 2, 3, 4, 5].map((index) => [`chart-${index}`, 'card', 3]),
]
