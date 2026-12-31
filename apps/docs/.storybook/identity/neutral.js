// Os exemplos com a identidade neutra, como um projeto a usaria: a folha dos escopos, o CSS gerado dos dados e o atributo no
// <html>. Fonte do sistema, sem imagem
import '@syntelnet/tokens/experimental.css'
import { identityCss } from '@syntelnet/tokens/experimental'
import source from '../../../../distribution/identity.json'
import './neutral.css'

if (!document.querySelector('style[data-identity-sheet]')) {
  const style = document.createElement('style')
  style.setAttribute('data-identity-sheet', source.name)
  style.textContent = identityCss(source)
  document.head.append(style)
}

export const applyIdentity = (dark) => Object.assign(document.documentElement.dataset, { genesiScope: source.name, genesiMode: dark ? 'dark' : 'light' })
applyIdentity(false)
