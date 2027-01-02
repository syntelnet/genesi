// Sul: espaçosa e arredondada, com serifa. Substitui as receitas por classes próprias, em CSS comum (sul.css)
import { recipes } from '@genesi/recipes'

// Os nomes vão inteiros, nunca montados com ${variant}: o Tailwind 3 só mantém a classe que encontra escrita.
// Sul não declara cores de situação: os quatro contornos são iguais
const variants = {
  default: 'sul-button--solid', outline: 'sul-button--outline', 'outline-success': 'sul-button--outline', 'outline-primary': 'sul-button--outline', 'outline-warning': 'sul-button--outline',
  secondary: 'sul-button--quiet', ghost: 'sul-button--plain', destructive: 'sul-button--danger', link: 'sul-button--link',
}
const sizes = { sm: 'sul-button--sm', md: '', lg: 'sul-button--lg' }

/** @type {import('@genesi/recipes').Identity} */
export const sul = {
  name: 'sul',
  recipes: {
    button: {
      root: ({ variant = 'default', size = 'md', iconOnly = false } = {}) => `sul-button ${sizes[size]} ${variants[variant]} ${iconOnly ? 'sul-button--icon' : ''}`,
      spinner: () => 'sul-spinner',
    },
    // O ícone do campo fica à direita: muda o lado e, com ele, o recuo do texto
    input: { root: ({ size = 'md' } = {}) => `sul-input ${size === 'lg' ? 'sul-input--lg' : ''}`, icon: () => 'sul-input-icon', inset: () => 'sul-input--icon' },
    textarea: { root: () => 'sul-input sul-input--lines' },
    field: { root: ({ inline = false } = {}) => `sul-field ${inline ? 'sul-field--inline' : ''}`, label: () => 'sul-label', description: () => 'sul-help', error: () => 'sul-error' },
    // Painel com sombra, e a camada em vidro fosco: o material padrão, com outro critério
    surface: {
      root: ({ tone = 'background', material = 'solid', bordered = false } = {}) =>
        `${recipes.surface.root({ tone, material: tone === 'layer' ? 'frosted' : material, bordered })} sul-surface ${tone === 'card' ? 'sul-surface--raised' : ''}`,
    },
    checkbox: { root: () => 'sul-box', icon: () => 'sul-box-icon' },
    // A opção vira um cartão, com o círculo à direita e o foco em volta de tudo. A tela não muda
    radioGroup: {
      root: ({ orientation = 'vertical' } = {}) => `sul-options ${orientation === 'horizontal' ? 'sul-options--row' : ''}`,
      item: () => 'sul-option', control: () => 'sul-option-dot', indicator: () => 'sul-option-fill', label: () => 'sul-option-name', description: () => 'sul-option-note',
    },
    switch: { root: () => 'sul-switch', thumb: () => 'sul-switch-thumb' },
    dialog: {
      overlay: () => 'sul-overlay',
      content: () => 'sul-dialog',
      header: () => 'sul-bar',
      title: () => 'sul-title',
      description: () => 'sul-help',
      body: () => 'sul-body',
    },
  },
}
