// Norte: compacta e retilínea. Soma classes do Tailwind às receitas padrão
import { recipes } from '@genesi/recipes'

/** @type {import('@genesi/recipes').Identity} */
export const norte = {
  name: 'norte',
  recipes: {
    // sm tem altura fixa na padrão, maior que o botão normal daqui (control-height)
    button: { root: (variants) => `${recipes.button.root(variants)} px-3 text-xs font-bold ${variants?.size === 'sm' ? 'h-7' : ''}` },
    input: { root: (variants) => `${recipes.input.root(variants)} px-2 py-1` },
    textarea: { root: () => `${recipes.textarea.root()} px-2 py-1` },
    field: { root: (variants) => `${recipes.field.root(variants)} gap-1`, label: (variants) => `${recipes.field.label(variants)} font-bold` },
    checkbox: { root: () => `${recipes.checkbox.root()} border-2`, icon: () => 'h-3 w-3' },
    radioGroup: { root: (variants) => `${recipes.radioGroup.root(variants)} gap-y-2`, item: () => `${recipes.radioGroup.item()} gap-2 text-xs leading-5`, label: () => 'font-bold' },
    // A chave padrão é uma pílula; a daqui é reta: substitui, em vez de somar
    switch: {
      root: () => 'h-5 w-9 cursor-pointer items-center border-2 border-foreground transition-colors duration-fast data-[focus-visible]:outline data-[focus-visible]:outline-2 data-[focus-visible]:outline-offset-2 data-[focus-visible]:outline-ring data-[disabled]:opacity-50 data-[state=checked]:bg-primary',
      thumb: () => 'ml-0.5 h-3 w-3 bg-foreground transition-transform duration-fast data-[state=checked]:translate-x-4 data-[state=checked]:bg-primary-foreground',
    },
    dialog: {
      content: () => `${recipes.dialog.content({ size: 'sm' })} gap-3 border-t-4 border-primary p-4`,
      title: () => `${recipes.dialog.title()} text-base`,
      body: () => '-mx-4 px-4',
      close: () => `${recipes.dialog.close()} right-2 top-2 h-8 w-8`,
      footer: () => '-mx-4 -mb-4 flex justify-end gap-2 bg-layer px-4 py-2',
    },
  },
}
