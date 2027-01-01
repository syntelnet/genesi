/**
 * Onde o React e o Vue podem diferir, caso a caso. Tudo o que não está aqui tem de ser igual, pixel a pixel.
 *
 *   { story, hide, why, review }    esconde nos dois o trecho explicado e compara o resto
 *   { page, only, why, review }     página cujas histórias só existem de um lado
 *
 * why diz por que difere; review, quando rever. Não há tolerância de pixels nem regra por prefixo. Exceção que não serve mais reprova.
 */
const template = (name) => ({ page: name, only: 'vue', why: 'Modelo montado só com peças do Vue; as peças dele têm par', review: 'Quando as histórias em React ganharem o mesmo modelo' })

export const EXCEPTIONS = [
  { story: 'componentes-numberinput--vazio', hide: '[aria-label="Diminuir"] svg', why: 'Vazio, o Ark UI desliga o botão de menos quando há mínimo, e o reka-ui deixa ligado', review: 'Quando o Ark UI ou o reka-ui mudar a regra do botão' },
  { story: 'componentes-numberinput--com-erro', hide: '[aria-label="Diminuir"] svg', why: 'O mesmo do vazio', review: 'Quando o Ark UI ou o reka-ui mudar a regra do botão' },
  { story: 'framework-playground-composição--playground', hide: 'figure:has(> div > pre)', why: 'Mostra o código da composição, que é outro em cada framework', review: 'Nunca: é o conteúdo da página' },
  { story: 'framework-playground-receitas--playground', hide: 'figure:has(> div > pre)', why: 'Mostra o código da composição, que é outro em cada framework', review: 'Nunca: é o conteúdo da página' },
  ...['Padrões e exemplos/Site/Composições de site', 'Outros formatos/Documentos', 'Padrões e exemplos/Site/Páginas de site'].map(template),
]
