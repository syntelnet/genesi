import { create } from 'storybook/theming/create'
import identity from '../../../packages/tokens/src/neutral.json'

// A moldura do Storybook (menu, barra e páginas de texto): neutra, com a fonte do sistema e um só acento. Os valores partem da
// paleta de packages/tokens/src/neutral.json, mas a moldura não é a identidade de nenhum exemplo: docs.css os repete com nomes
// próprios (--doc-*), e trocar a identidade de um exemplo não muda nada aqui.
const { palette } = identity
const gray = (step) => palette[`cinza-${step}`]
const blue = (step) => palette[`azul-${step}`]
export const FONT = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'

const shared = {
  // O nome é só texto. Sem brandImage nem brandUrl, o Storybook desenha o brandTitle como HTML: manager.js põe ali também o seletor
  // de tecnologia (selector.js), com o estilo de manager-head.html
  brandTitle: 'Genesi.',
  brandUrl: null,
  fontBase: FONT,
  fontCode: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  appBorderRadius: 6,
  inputBorderRadius: 6,
}

export const light = create({
  ...shared,
  base: 'light',

  colorPrimary: blue(700),
  colorSecondary: blue(700),

  appBg: gray(50),
  appContentBg: gray(0),
  appPreviewBg: gray(0),
  appHoverBg: gray(100),
  appBorderColor: gray(200),

  textColor: gray(900),
  textMutedColor: gray(600),
  textInverseColor: gray(0),

  barBg: gray(0),
  barTextColor: gray(600),
  barHoverColor: blue(700),
  barSelectedColor: blue(700),

  buttonBg: gray(50),
  buttonBorder: gray(500),
  booleanBg: gray(100),
  booleanSelectedBg: gray(0),

  inputBg: gray(0),
  inputBorder: gray(500),
  inputTextColor: gray(900),
})

// Tema escuro das páginas de documentação (o tema da barra de ferramentas troca as páginas, não o menu)
export const dark = create({
  ...shared,
  base: 'dark',

  colorPrimary: blue(300),
  colorSecondary: blue(700),

  appBg: gray(950),
  appContentBg: gray(950),
  appPreviewBg: gray(950),
  appHoverBg: gray(800),
  appBorderColor: gray(800),

  textColor: gray(50),
  textMutedColor: gray(300),
  textInverseColor: gray(950),

  barBg: gray(900),
  barTextColor: gray(300),
  barHoverColor: blue(300),
  barSelectedColor: blue(300),

  buttonBg: gray(900),
  buttonBorder: gray(400),
  booleanBg: gray(800),
  booleanSelectedBg: gray(900),

  inputBg: gray(900),
  inputBorder: gray(400),
  inputTextColor: gray(50),
})
