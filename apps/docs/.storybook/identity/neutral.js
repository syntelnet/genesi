// Os exemplos com a identidade neutra, como um projeto a usaria: a folha dos escopos, os valores dela e os atributos no <html>
import '@genesi/tokens/scope.css'
import '@genesi/tokens/neutral.css'
import './neutral.css'

export const applyIdentity = (dark) => Object.assign(document.documentElement.dataset, { genesiScope: 'neutral', genesiMode: dark ? 'dark' : 'light' })
applyIdentity(false)
