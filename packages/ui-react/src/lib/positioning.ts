// Onde abre o que flutua (Popover, Tooltip, menu, lista): o lado e o alinhamento, como no reka-ui do Vue
export type Side = 'top' | 'right' | 'bottom' | 'left'
export type Align = 'start' | 'center' | 'end'
export type PositionProps = { side?: Side; align?: Align; sideOffset?: number; alignOffset?: number }

export const positioning = ({ side = 'bottom', align = 'center', sideOffset = 4, alignOffset = 0 }: PositionProps, extra: Record<string, unknown> = {}) => ({
  placement: (align === 'center' ? side : `${side}-${align}`) as `${Side}` | `${Side}-${'start' | 'end'}`,
  gutter: sideOffset,
  shift: alignOffset,
  ...extra,
})

// A animação de entrada vem do lado oposto ao que abriu; o Ark marca data-placement (bottom, bottom-start…)
export const slideIn =
  '[&[data-placement^=bottom]]:slide-in-from-top-2 [&[data-placement^=left]]:slide-in-from-right-2 [&[data-placement^=right]]:slide-in-from-left-2 [&[data-placement^=top]]:slide-in-from-bottom-2'
