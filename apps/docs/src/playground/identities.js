// As identidades fictícias, as mesmas do exemplo de fora (experiments/identity). Só entradas públicas. O CSS da forma delas
// entra em .storybook/frame.css, junto do Tailwind: é o que deixa a classe do uso vencer
import '@syntelnet/tokens/experimental.css'
import neutral from '../../../../distribution/identity.json'
import norteData from '../../../../experiments/identity/shared/norte.json'
import sulData from '../../../../experiments/identity/shared/sul.json'
import { norte } from '../../../../experiments/identity/shared/norte.js'
import { sul } from '../../../../experiments/identity/shared/sul.js'
import { createLab } from './lab.js'

/** Um só para todas as histórias: o que muda no Laboratório aparece também nas outras páginas */
export const lab = createLab({
  slots: { norte: { label: 'Norte', source: norteData }, sul: { label: 'Sul', source: sulData } },
  forms: { padrao: { label: 'Padrão', recipes: undefined }, norte: { label: 'Norte', recipes: norte.recipes }, sul: { label: 'Sul', recipes: sul.recipes } },
  // A paleta é de cada identidade: aqui só entram os valores finais
  examples: neutral.modes,
})
