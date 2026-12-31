// Só para o tsc: o que o editor aceita e recusa nas receitas de uma identidade
import { recipes, type Identity } from '@syntelnet/recipes/experimental'
import { classesOf, validateRecipes } from '@syntelnet/recipes/experimental-check'

export const good: Identity = { name: 'tipos', recipes: { button: { root: ({ variant, size = 'md' } = {}) => `${recipes.button.root({ variant, size })} px-3` }, surface: { root: () => 'minha' } } }
export const problems: string[] = validateRecipes(good).errors
export const first: string = classesOf(good)[0]!.classes

// @ts-expect-error parte que não existe
export const typo: Identity = { name: 'x', recipes: { button: { rot: () => 'x' } } }
// @ts-expect-error a receita é uma função
export const text: Identity = { name: 'x', recipes: { input: { root: 'px-2' } } }
// @ts-expect-error variante que não existe
export const variant = recipes.surface.root({ tone: 'muted' })
