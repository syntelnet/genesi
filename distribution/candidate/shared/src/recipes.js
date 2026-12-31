// A forma da identidade, só do que muda: a opção vira cartão. O resto segue a receita padrão
export const mar = {
  name: 'mar',
  recipes: {
    radioGroup: {
      root: () => 'grid gap-2',
      item: () => 'flex cursor-pointer flex-row-reverse justify-between gap-4 rounded-control border border-border p-4 data-[state=checked]:border-primary data-[state=checked]:bg-layer',
      label: () => 'block font-medium',
    },
  },
}
