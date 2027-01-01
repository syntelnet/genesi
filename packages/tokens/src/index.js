/**
 * A identidade escrita como dados: conferência, CSS e valores finais.
 *
 *   import { identityCss, validateIdentity } from '@genesi/tokens'
 *   writeFileSync('src/identidade.css', identityCss(norte))
 *
 * Nada aqui lê ou grava arquivo, nem carrega fonte: quem decide é o projeto.
 */
export { GROUPS, ROLES } from './roles.js'
export { contrast, identityCss, resolveIdentity, validateIdentity } from './identity.js'
export { fromDtcg, toDtcg } from './dtcg.js'
