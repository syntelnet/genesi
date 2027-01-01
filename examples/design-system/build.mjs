// Os valores de identity.json viram CSS. Com erro nos dados, para aqui e diz qual
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { identityCss } from '@genesi/tokens'

const identity = JSON.parse(readFileSync(new URL('identity.json', import.meta.url), 'utf8'))
mkdirSync(new URL('dist', import.meta.url), { recursive: true })
writeFileSync(new URL('dist/identity.css', import.meta.url), identityCss(identity))
