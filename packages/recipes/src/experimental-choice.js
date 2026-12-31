// Forma dos controles de escolha: caixa, opção e chave. Só para experimental.js, que a reexporta em `recipes` e `structure`.
// O foco pode estar num campo escondido dentro da peça: por isso o estado chega por atributos data-*, iguais no Vue e no React
const ring = 'data-[focus-visible]:outline data-[focus-visible]:outline-2 data-[focus-visible]:outline-offset-2 data-[focus-visible]:outline-ring'
const off = 'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50'
const filled = 'data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground'

/** @param {string} [time] o papel de tempo da identidade; o preset antigo não o tem */
const switchOf = (time = '') => ({
  root: () => `h-6 w-11 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors ${time} ${ring} ${off} data-[state=checked]:bg-primary data-[state=unchecked]:bg-input`,
  thumb: () => `h-5 w-5 rounded-full bg-on-color ring-0 transition-transform ${time} data-[state=checked]:translate-x-5 data-[state=checked]:bg-primary-foreground`,
})

/** @type {Pick<import('./experimental.js').Recipes, 'checkbox' | 'radioGroup' | 'switch'>} */
export const choice = {
  checkbox: {
    root: () => `h-4 w-4 border border-foreground ${ring} data-[invalid]:border-error ${off} ${filled}`,
    icon: () => 'h-4 w-4',
  },
  radioGroup: {
    root: ({ orientation = 'vertical' } = {}) => `flex ${orientation === 'horizontal' ? 'flex-wrap gap-x-6 gap-y-3' : 'flex-col gap-3'}`,
    item: () => `flex cursor-pointer items-start gap-3 text-sm leading-5 ${off}`,
    control: () => `mt-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-foreground bg-transparent ${ring} data-[invalid]:border-error`,
    indicator: () => 'h-2 w-2 rounded-full bg-foreground',
    label: () => 'text-foreground',
    description: () => 'mt-0.5 block text-xs text-muted-foreground',
  },
  switch: switchOf('duration-fast'),
}

/** Fora de um escopo. A caixa e a opção são as mesmas */
export const publishedChoice = { switch: switchOf() }

const nativeRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
/** Fora de um escopo, no Vue: lá quem recebe o foco é o botão à vista, e a classe de uso escrita com disabled: ou focus-visible: vence */
export const publishedNative = {
  checkbox: { root: () => `h-4 w-4 border border-foreground ${nativeRing} aria-[invalid=true]:border-error disabled:cursor-not-allowed disabled:opacity-50 ${filled}` },
  radioGroup: { control: () => `mt-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-foreground bg-transparent ${nativeRing} group-aria-[invalid=true]/radio:border-error` },
  switch: { ...publishedChoice.switch, root: () => `h-6 w-11 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors ${nativeRing} disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input` },
}

/**
 * O que cada controle precisa para funcionar. print-color-exact: o navegador tira os fundos para poupar tinta, e no papel a marcada
 * sairia igual à desmarcada
 */
export const choiceStructure = {
  checkbox: { root: 'peer shrink-0 print-color-exact', indicator: 'flex h-full w-full items-center justify-center' },
  radioGroup: { control: 'shrink-0 print-color-exact', text: 'min-w-0' },
  switch: { root: 'peer inline-flex shrink-0 print-color-exact', thumb: 'pointer-events-none block' },
}
