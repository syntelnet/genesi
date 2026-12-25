/**
 * Marca da Syntel. Sem framework: só dados. Os arquivos ficam em @syntelnet/brand/svg/<arquivo>,
 * para o bundler do projeto (Vite, Next, Metro) importar como endereço ou componente.
 */

/**
 * Cores da marca. brainRed é só do logotipo; carmine é o vermelho da marca na interface (links, seleção, foco),
 * com carmineLight no tema escuro. Nunca para situação: erro e alerta têm cores próprias.
 */
export const colors = {
  /** Brain Red: o vermelho do Brain-Red, o símbolo; só no logotipo (3,8:1 com o branco, não serve a texto) */
  brainRed: '#fb2c36',
  /** Carmine Red: a marca na interface (9,1:1 com o branco) */
  carmine: '#960018',
  /** Carmine no tema escuro (Red 40 do Carbon, 7,6:1 com o Carbon Black) */
  carmineLight: '#ff8389',
  /** Texto da assinatura e fundo escuro da marca (Carbon Black) */
  ink: '#161616',
  white: '#ffffff',
}

/** Neutros da marca: os da escala Gray do IBM Carbon. */
export const neutrals = [
  { name: 'Carbon Black', carbon: 'Gray 100', value: '#161616' },
  { name: 'Graphite', carbon: 'Gray 80', value: '#393939' },
  { name: 'Silver', carbon: 'Gray 30', value: '#c6c6c6' },
  { name: 'Porcelain', carbon: 'Gray 10', value: '#f4f4f4' },
]

/**
 * Versões do logotipo. symbol: só o Brain-Red, o cérebro com circuito (ícone, favicon, espaço pequeno); signature: cérebro e
 * "Syntel Soluções". on: o fundo em que a versão funciona.
 */
export const logos = [
  { file: 'syntel-symbol.svg', kind: 'symbol', on: 'light', label: 'Símbolo em cor' },
  { file: 'syntel-symbol-white.svg', kind: 'symbol', on: 'dark', label: 'Símbolo branco' },
  { file: 'syntel-symbol-black.svg', kind: 'symbol', on: 'light', label: 'Símbolo preto' },
  { file: 'syntel-signature.svg', kind: 'signature', on: 'light', label: 'Assinatura em cor' },
  { file: 'syntel-signature-white.svg', kind: 'signature', on: 'dark', label: 'Assinatura branca' },
  { file: 'syntel-signature-black.svg', kind: 'signature', on: 'light', label: 'Assinatura preta' },
]

/**
 * Endereço do site da Syntel com a origem da visita (utm), para o crédito nos rodapés.
 * source: o projeto (ex.: 'painel-exemplo'); campaign: o lugar do link (ex.: 'rodape').
 */
export const syntelUrl = ({ source, campaign }) =>
  `https://syntel.net.br/?utm_source=${encodeURIComponent(source)}&utm_medium=referral&utm_campaign=${encodeURIComponent(campaign)}`
