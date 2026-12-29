import { cva } from 'class-variance-authority'

// Ícone sobre um quadrado da cor de um item (categoria, etiqueta): o quadrado e o tamanho do ícone dentro dele
export const iconTileVariants = cva('flex shrink-0 items-center justify-center rounded-control text-on-color', {
  variants: {
    size: { sm: 'h-8 w-8 [&>svg]:h-4 [&>svg]:w-4', md: 'h-10 w-10 [&>svg]:h-5 [&>svg]:w-5', lg: 'h-12 w-12 [&>svg]:h-6 [&>svg]:w-6' },
  },
  defaultVariants: { size: 'md' },
})
