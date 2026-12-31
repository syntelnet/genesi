// O que as páginas (Storybook) e o índice em texto (scripts/catalog) escrevem do mesmo jeito
const kebab = (name) => name.replace(/([A-Z])/g, '-$1').toLowerCase()

/** Uma escolha do desenho como se escreve em cada adaptador: icon-only no Vue, iconOnly no React */
export const writeProps = (props, side) => Object.entries(props).map(([name, value]) => {
  const key = side === 'vue' ? kebab(name) : name
  return value === true ? key : typeof value === 'string' ? `${key}="${value}"` : side === 'vue' ? `:${key}="${value}"` : `${key}={${value}}`
}).join(' ')

/** Como os estados do contrato (ANATOMY) se chamam para quem desenha */
export const STATE_NAMES = {
  hover: 'cursor em cima', focus: 'foco', disabled: 'desabilitado', busy: 'em espera', invalid: 'com erro', checked: 'marcado', unchecked: 'desmarcado', indeterminate: 'parcial', open: 'aberta', closed: 'fechando',
}
/** Os estados que cada parte pode tratar, numa frase */
export const stateList = (states = []) => states.map((state) => STATE_NAMES[state]).join(', ') || 'não muda'
