import { create } from 'storybook/theming/create'
import { colors } from '@syntelnet/brand'

// Moldura do Storybook com a marca da Syntel: escala Gray do Carbon (neutra, sem o tom azulado do Cool Gray),
// cantos retos e o Carmine Red na seleção e nos links. O Brain Red, vermelho do símbolo, fica só no logotipo.
// Os cinzas repetem os de frame.css, porque a moldura não carrega o CSS das páginas.
// No topo do menu, o nome do design system em preto com um ponto em Brain Red no fim; abaixo,
// "Syntel Design System" (estilo em manager-head.html). Sem brandImage, o Storybook desenha o brandTitle como HTML.
const shared = {
  brandTitle:
    '<span class="genesi-brand"><span class="genesi-mark">Genesi<span class="genesi-dot"></span></span>' +
    '<span class="genesi-by">Syntel Design System</span></span>',
  brandUrl: './?path=/docs/introdução-boas-vindas--visão-geral',
  brandTarget: '_self',
  fontBase: '"Inter Variable", Inter, system-ui, sans-serif',
  fontCode: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  appBorderRadius: 0,
  inputBorderRadius: 0,
}

export const syntel = create({
  ...shared,
  base: 'light',

  colorPrimary: colors.carmine,
  colorSecondary: colors.carmine,

  appBg: '#F4F4F4',
  appContentBg: '#FFFFFF',
  appPreviewBg: '#FFFFFF',
  appHoverBg: '#E8E8E8',
  appBorderColor: '#E0E0E0',

  textColor: colors.ink,
  textMutedColor: '#525252',
  textInverseColor: '#FFFFFF',

  barBg: '#FFFFFF',
  barTextColor: '#525252',
  barHoverColor: colors.carmine,
  barSelectedColor: colors.carmine,

  buttonBg: '#F4F4F4',
  buttonBorder: '#8D8D8D',
  booleanBg: '#E0E0E0',
  booleanSelectedBg: '#FFFFFF',

  inputBg: '#FFFFFF',
  inputBorder: '#8D8D8D',
  inputTextColor: colors.ink,
})

// Tema escuro das páginas de documentação (o tema da barra de ferramentas troca as páginas, não a moldura)
export const syntelDark = create({
  ...shared,
  base: 'dark',

  colorPrimary: colors.carmineLight,
  colorSecondary: colors.carmine,

  appBg: '#161616',
  appContentBg: '#161616',
  appPreviewBg: '#161616',
  appHoverBg: '#333333',
  appBorderColor: '#393939',

  textColor: '#F4F4F4',
  textMutedColor: '#C6C6C6',
  textInverseColor: '#161616',

  barBg: '#262626',
  barTextColor: '#C6C6C6',
  barHoverColor: colors.carmineLight,
  barSelectedColor: colors.carmineLight,

  buttonBg: '#262626',
  buttonBorder: '#6F6F6F',
  booleanBg: '#393939',
  booleanSelectedBg: '#262626',

  inputBg: '#262626',
  inputBorder: '#6F6F6F',
  inputTextColor: '#F4F4F4',
})
