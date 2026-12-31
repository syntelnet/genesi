/**
 * EXPERIMENTAL: pode mudar ou sair em qualquer versão. Uma identidade escrita como dados, para usar com GenesiScope.
 *
 *   import { identityCss, validateIdentity } from '@syntelnet/tokens/experimental'
 *   writeFileSync('src/identidade.css', identityCss(norte))
 *
 * Nada aqui lê ou grava arquivo, nem carrega fonte: quem decide é o projeto.
 */
export { GROUPS, ROLES } from './roles.js'
export { contrast, identityCss, resolveIdentity, validateIdentity } from './identity.js'
export { fromDtcg, toDtcg } from './dtcg.js'
