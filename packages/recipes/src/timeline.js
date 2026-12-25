import { cva } from 'class-variance-authority'

// Linha do tempo. split: período numa coluna à esquerda da linha, a partir de md e no papel; stacked: período
// acima do título. No celular, as duas são uma coluna só.
// size: md, o padrão das telas; sm, a densidade de documento (currículo, relatório, histórico impresso), com os
// mesmos passos da escala de 4 px, menores, e texto em 12 px.
export const timelineItemVariants = cva('grid break-inside-avoid', {
  variants: {
    layout: { split: '', stacked: '' },
    size: { md: '', sm: '' },
  },
  compoundVariants: [
    { layout: 'split', size: 'md', class: 'md:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] md:gap-x-6 print:grid-cols-[8.5rem_minmax(0,1fr)] print:gap-x-5' },
    { layout: 'split', size: 'sm', class: 'md:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] md:gap-x-4 print:grid-cols-[9rem_minmax(0,1fr)] print:gap-x-4' },
  ],
  defaultVariants: { layout: 'split', size: 'md' },
})

// A linha passa pela margem do conteúdo, e o espaço até o próximo item fica dentro dela
export const timelineContentVariants = cva('relative ml-[5px] min-w-0 border-l border-border [li:last-child>&]:pb-0', {
  variants: { size: { md: 'pb-8 pl-6 print:pb-6', sm: 'pb-4 pl-4' } },
  defaultVariants: { size: 'md' },
})

export const timelineTitleVariants = cva('min-w-0 font-heading font-semibold leading-snug', {
  variants: { size: { md: 'text-lg', sm: 'text-base' } },
  defaultVariants: { size: 'md' },
})

// O período (ou o slot side) aparece num só lugar por vez: na coluna ao lado, a partir de md e no papel, ou acima
// do título. Vazio, o lugar de cima não ocupa espaço.
export const timelinePeriodVariants = cva('tabular-nums text-muted-foreground', {
  variants: { size: { md: 'text-sm', sm: 'text-xs' } },
  defaultVariants: { size: 'md' },
})

export const timelineInlineVariants = cva('empty:hidden', {
  variants: {
    layout: { split: 'md:hidden print:hidden', stacked: '' },
    size: { md: 'mb-1', sm: 'mb-0.5' },
  },
  defaultVariants: { layout: 'split', size: 'md' },
})

export const timelineSubtitleVariants = cva('', {
  variants: { size: { md: 'mt-0.5 text-sm', sm: 'text-xs' } },
  defaultVariants: { size: 'md' },
})

export const timelineBodyVariants = cva('max-w-prose', {
  variants: { size: { md: 'mt-2 space-y-2 text-sm leading-relaxed', sm: 'mt-1 space-y-1 text-xs' } },
  defaultVariants: { size: 'md' },
})

export const timelineTagsVariants = cva('flex flex-wrap', {
  variants: { size: { md: 'mt-3 gap-1.5', sm: 'mt-2 gap-1' } },
  defaultVariants: { size: 'md' },
})

// Marca quadrada sobre a linha; a atual é cheia
export const timelineMarkerVariants = cva('absolute -left-[5px] top-1.5 h-[9px] w-[9px] border', {
  variants: {
    current: { true: 'border-primary bg-primary', false: 'border-border-strong bg-background' },
  },
  defaultVariants: { current: false },
})
