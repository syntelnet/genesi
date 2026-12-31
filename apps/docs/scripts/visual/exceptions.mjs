/**
 * Onde o React e o Vue podem diferir, caso a caso. Tudo o que não está aqui tem de ser igual, pixel a pixel.
 *
 *   { story, hide, why, review }    esconde nos dois o trecho explicado e compara o resto
 *   { page, only, why, review }     página cujas histórias só existem de um lado
 *
 * why diz por que difere; review, quando rever. Não há tolerância de pixels nem regra por prefixo. Exceção que não serve mais reprova.
 */
const internal = (name) => ({ page: `Interno/${name}`, only: 'vue', why: 'Figura de uma página de texto. As páginas de texto só existem no Storybook principal, o do Vue', review: 'Se o Storybook do React ganhar páginas próprias' })
const template = (name) => ({ page: `Modelos/${name}`, only: 'vue', why: 'Modelo montado só com peças do Vue; as peças dele têm par', review: 'No lote da 05F que tratar as peças de site' })

export const EXCEPTIONS = [
  { story: 'componentes-numberinput--vazio', hide: '[aria-label="Diminuir"] svg', why: 'Vazio, o Ark UI desliga o botão de menos quando há mínimo, e o reka-ui deixa ligado', review: 'No lote da 05F com o NumberInput' },
  { story: 'componentes-numberinput--com-erro', hide: '[aria-label="Diminuir"] svg', why: 'O mesmo do vazio', review: 'No lote da 05F com o NumberInput' },
  { story: 'framework-playground-composição--playground', hide: 'figure:has(> div > pre)', why: 'Mostra o código da composição, que é outro em cada framework', review: 'Nunca: é o conteúdo da página' },
  { story: 'framework-playground-receitas--playground', hide: 'figure:has(> div > pre)', why: 'Mostra o código da composição, que é outro em cada framework', review: 'Nunca: é o conteúdo da página' },
  ...['Fundamentos/Acessibilidade', 'Fundamentos/Camadas', 'Fundamentos/Cores', 'Fundamentos/Escrita', 'Fundamentos/Espaçamento e grade', 'Fundamentos/Ícones', 'Fundamentos/Impressão', 'Fundamentos/Movimento', 'Fundamentos/Tipografia', 'Fundamentos/Vidro fosco', 'Introdução/Caminhos'].map(internal),
  ...['Composições de site', 'Documentos', 'Páginas de site'].map(template),
]
