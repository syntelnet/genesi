// Roda no consumidor, antes de montar: dos dados ao CSS, com o pacote instalado. Um erro nos dados ou nas receitas para tudo aqui
import { readFileSync, writeFileSync } from 'node:fs'
import { identityCss, validateIdentity } from '@syntelnet/tokens/experimental'
import { validateRecipes } from '@syntelnet/recipes/experimental-check'
import { norte } from './norte.js'
import { sul } from './sul.js'

const read = (name) => JSON.parse(readFileSync(new URL(`${name}.json`, import.meta.url), 'utf8'))
const identities = ['neutro', 'norte', 'sul'].map(read)
for (const identity of identities) for (const warning of validateIdentity(identity).warnings) console.log(`${identity.name}: ${warning}`)
for (const identity of [norte, sul]) {
  const { errors, warnings } = validateRecipes(identity)
  for (const warning of warnings) console.log(`${identity.name}: ${warning}`)
  if (errors.length) throw new Error(`Receitas de ${identity.name}:\n${errors.join('\n')}`)
}
writeFileSync(new URL('identities.css', import.meta.url), identityCss(identities))
