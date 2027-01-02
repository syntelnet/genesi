/**
 * Receitas por parte, que uma identidade substitui.
 *
 *   import { recipes } from '@genesi/recipes'
 *   export const norte = {
 *     name: 'norte',
 *     recipes: {
 *       button: { root: (variants) => `${recipes.button.root(variants)} h-8` },   // soma: chama a padrão
 *       dialog: { overlay: () => 'norte-fundo' },                                 // substitui: classe própria, em CSS comum
 *     },
 *   }
 *
 * Sem name, só a forma muda: o trecho fica com as cores, o modo e as outras receitas de fora.
 *
 * Uma receita recebe as variantes e devolve nomes de classe. A parte que a identidade não declara usa a padrão.
 *
 * A ordem é uma só, da mais fraca para a mais forte: `structure` (o que a peça precisa para funcionar, sem aparência), a
 * receita da parte (a da identidade substitui a padrão) e a classe do uso. As partes, as variantes e os estados estão em
 * check.js, com a conferência.
 */
import { buttonVariants } from './button.js'
import { choice, choiceStructure } from './choice.js'
import { dialog, dialogStructure } from './dialog-parts.js'
import { fieldVariants } from './field.js'
import { surfaceVariants } from './surface.js'

/** @typedef {'default' | 'outline' | 'outline-success' | 'outline-primary' | 'outline-warning' | 'secondary' | 'ghost' | 'destructive' | 'link'} ButtonVariant */
/**
 * O contrato: as variantes entram, e sai um texto com nomes de classe.
 * input.inset é o recuo que o ícone pede ao texto: quem muda o lado ou o tamanho do ícone muda os dois. Em field, inline é o
 * rótulo ao lado do controle; header junta rótulo e contador; over é o texto acima do limite; icon é o do erro.
 * textarea é o texto de várias linhas: receita à parte porque a altura e o canto de um campo de uma linha nem sempre servem nele.
 * Em checkbox, icon é o sinal de marcado e o de parcial. Em radioGroup, item é a opção inteira, control o círculo e indicator a bolinha
 * @typedef {{
 *   button: { root: (variants?: { variant?: ButtonVariant, size?: 'sm' | 'md' | 'lg', iconOnly?: boolean }) => string, spinner: () => string },
 *   input: { root: (variants?: { size?: 'md' | 'lg' }) => string, icon: () => string, inset: () => string },
 *   textarea: { root: () => string },
 *   field: {
 *     root: (variants?: { inline?: boolean }) => string, header: (variants?: { inline?: boolean }) => string, label: (variants?: { inline?: boolean }) => string,
 *     optional: () => string, count: (variants?: { over?: boolean }) => string, control: (variants?: { inline?: boolean }) => string,
 *     description: () => string, error: () => string, icon: () => string,
 *   },
 *   surface: { root: (variants?: { tone?: 'background' | 'layer' | 'card', material?: 'solid' | 'frosted', bordered?: boolean }) => string },
 *   checkbox: { root: () => string, icon: () => string },
 *   radioGroup: {
 *     root: (variants?: { orientation?: 'vertical' | 'horizontal' }) => string, item: () => string, control: () => string, indicator: () => string,
 *     label: () => string, description: () => string,
 *   },
 *   switch: { root: () => string, thumb: () => string },
 *   dialog: {
 *     overlay: () => string, content: (variants?: { size?: 'sm' | 'md' | 'lg' }) => string, close: () => string,
 *     header: (variants?: { divider?: boolean }) => string, title: () => string, description: () => string,
 *     body: (variants?: { flush?: boolean }) => string, footer: (variants?: { divider?: boolean }) => string,
 *   },
 * }} Recipes
 */
/** @typedef {{ name?: string, recipes?: { [Piece in keyof Recipes]?: Partial<Recipes[Piece]> } }} Identity */

// O vidro pega o tom da camada, um pouco mais opaco: o texto secundário precisa de mais fundo para manter 4,5:1
const glass = { layer: '[--glass:var(--layer)] [--glass-lift:0.06]', card: '[--glass:var(--card)] [--glass-lift:0.06]' }

/** Forma padrão de cada parte @type {Recipes} */
export const recipes = {
  button: {
    root: buttonVariants,
    spinner: () => 'animate-spin',
  },
  input: {
    root: (variants) => `${fieldVariants(variants)} block file:border-0 file:bg-transparent file:text-foreground file:text-sm file:font-medium`,
    icon: () => 'left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground',
    inset: () => 'pl-10',
  },
  textarea: { root: () => fieldVariants({ multiline: true }) },
  field: {
    root: ({ inline = false } = {}) => (inline ? 'flex items-start gap-3' : 'flex flex-col gap-2'),
    label: ({ inline = false } = {}) => (inline ? 'block cursor-pointer text-sm leading-5 text-foreground' : 'text-xs text-muted-foreground'),
    header: ({ inline = false } = {}) => (inline ? 'order-last' : 'flex items-baseline justify-between gap-4'),
    optional: () => 'text-muted-foreground',
    count: ({ over = false } = {}) => `text-xs tabular-nums ${over ? 'text-error' : 'text-muted-foreground'}`,
    control: ({ inline = false } = {}) => (inline ? 'flex min-h-5 shrink-0 items-center' : 'min-w-0'),
    description: () => 'mt-1.5 flex items-start gap-1.5 text-xs text-muted-foreground',
    error: () => 'mt-1.5 flex items-start gap-1.5 text-xs text-error',
    icon: () => 'h-4 w-4 shrink-0',
  },
  surface: {
    // O tom do vidro vai na classe, para a identidade poder trocar o material: root({ ...variants, material: 'frosted' })
    root: (variants) => `${surfaceVariants(variants)} ${(variants?.material === 'frosted' && glass[variants.tone]) || ''}`,
  },
  ...choice,
  dialog,
}

/** O que a peça precisa para funcionar: posição, limite da tela e o que rola. Sem cor, canto, sombra nem letra. A receita soma por cima */
export const structure = {
  // field-focus tira o anel que o @tailwindcss/forms põe em todo campo com foco: assim o contorno é só o da receita, seja qual for
  input: { root: 'field-focus', box: 'relative', icon: 'pointer-events-none absolute' },
  textarea: { root: 'field-focus' },
  field: { box: 'min-w-0' },
  ...choiceStructure,
  dialog: dialogStructure,
}

/**
 * As receitas de uma peça na identidade em uso; a parte não declarada vem da padrão
 * @template {keyof Recipes} Piece
 * @param {Identity | null | undefined} identity
 * @param {Piece} piece
 * @returns {Recipes[Piece]}
 */
export const recipesOf = (identity, piece) => ({ ...recipes[piece], ...identity?.recipes?.[piece] })
