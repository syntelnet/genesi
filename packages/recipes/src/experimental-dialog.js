/** EXPERIMENTAL: as partes da janela, usadas por experimental.js. Num arquivo próprio porque só ela tem sombra de elemento flutuante */
import { dialogWidth } from './dialog.js'

const fade = 'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0'

/** @type {import('./experimental.js').Recipes['dialog']} */
export const dialog = {
  overlay: () => `bg-overlay/60 ${fade}`,
  content: (variants) =>
    `gap-4 rounded-window bg-background p-6 shadow-lg data-[state=open]:duration-normal data-[state=closed]:duration-normal ${fade} data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-90 data-[state=open]:ease-entrance data-[state=closed]:ease-exit ${dialogWidth(variants)}`,
  close: () =>
    'absolute right-3 top-4 flex h-10 w-10 items-center justify-center text-foreground transition-colors hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
  header: ({ divider = false } = {}) => `flex flex-col gap-y-1.5 text-left ${divider ? '-mx-6 border-b border-border px-6 pb-6' : ''}`,
  title: () => 'font-heading text-xl font-semibold leading-tight text-foreground pr-8',
  description: () => 'text-sm text-muted-foreground',
  body: ({ flush = false } = {}) => `-mx-6 ${flush ? '' : 'px-6'}`,
  footer: ({ divider = false } = {}) => `flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end ${divider ? '-mx-6 border-t border-border px-6 pt-6' : ''}`,
}

export const dialogStructure = {
  overlay: 'fixed inset-0 z-50',
  // Centrada pelas margens, não por translate: a animação de entrada usa transform, e com translate a janela vinha
  // da diagonal. Assim ela cresce do centro da tela. Com corpo (DialogBody), só ele rola
  content: ({ body = false } = {}) => `fixed inset-0 z-50 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] ${body ? 'flex flex-col overflow-hidden' : 'grid overflow-y-auto'}`,
  body: 'min-h-0 flex-1 overflow-y-auto',
}
