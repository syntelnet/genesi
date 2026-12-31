// Os valores da identidade viram CSS antes de montar o app. Com erro nos dados, para aqui e diz qual
import { readFileSync, writeFileSync } from 'node:fs'
import { identityCss, validateIdentity } from '@framework/base/identity'

const identity = JSON.parse(readFileSync('identity.json', 'utf8'))
validateIdentity(identity).warnings.forEach((text) => console.log(`aviso: ${text}`))
writeFileSync('src/identity.css', identityCss(identity))
