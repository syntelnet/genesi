// Quanto custa cada identidade para quem consome, e quantas exceções ela precisou. Lê só o código do exemplo.
//   node experiments/identity/measure.mjs
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { identityCss } from '../../packages/tokens/experimental/index.js'
import { walk } from '../../reference/lib.mjs'

const here = import.meta.dirname
const read = (path) => readFileSync(join(here, path), 'utf8')
const lines = (...paths) => paths.map(read).join('\n').split('\n').filter((line) => line.trim()).length
const files = ['shared', 'vue/src', 'react/src'].flatMap((dir) => walk(join(here, dir)).map((name) => `${dir}/${name}`))
const all = files.map((path) => ({ path, text: read(path) }))
const count = (pattern, list = all) => list.reduce((total, { text }) => total + (text.match(pattern) ?? []).length, 0)

const cost = (name) => {
  const data = JSON.parse(read(`shared/${name}.json`))
  const text = read(`shared/${name}.css`).replace(/\/\*[\s\S]*?\*\//g, '')
  const roles = new Set([data.base, data.modes.light, data.modes.dark].flatMap((list) => Object.keys(list ?? {})))
  return {
    'linhas de dados': lines(`shared/${name}.json`), papéis: roles.size, 'CSS gerado, gzip (bytes)': gzipSync(identityCss(data)).length,
    'linhas de CSS à mão': lines(`shared/${name}.css`), 'regras de classe': (text.match(/^\s*\.[^{]+\{/gm) ?? []).length, 'linhas de receita': lines(`shared/${name}.js`),
  }
}
console.log('Configuração de cada identidade, igual para Vue e React')
console.table({ norte: cost('norte'), sul: cost('sul') })
console.log('Tela de edição, em linhas')
console.table({
  vue: { norte: lines('vue/src/NorteEdit.vue'), sul: lines('vue/src/SulEdit.vue'), 'campo do Sul': lines('vue/src/SulField.vue'), 'botão do Sul': lines('vue/src/SulButton.vue'), 'tarefa, comum': lines('vue/src/useEdit.js'), 'composição de fora': lines('vue/src/Approval.vue') },
  react: { norte: lines('react/src/NorteEdit.tsx'), sul: lines('react/src/SulEdit.tsx'), 'campo do Sul': lines('react/src/SulField.tsx'), 'botão do Sul': lines('react/src/SulButton.tsx'), 'tarefa, comum': lines('react/src/useEdit.ts'), 'composição de fora': lines('react/src/Approval.tsx') },
})
const PUBLIC = /^@syntelnet\/(ui-vue|ui-react|recipes|tokens)(\/experimental(\.css|\/theme\.css|\/tailwind|-check)?)?$/
const imports = all.flatMap(({ text }) => [...text.matchAll(/(?:from|import\()\s*'(@syntelnet\/[^']+)'/g)].map((match) => match[1]))
// Seletor de identidade só pode falar do próprio escopo ou das próprias classes
const foreign = ['norte', 'sul'].flatMap((name) => [...read(`shared/${name}.css`).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/^\s*([^@\s{}][^{}]*)\{/gm)].map((match) => match[1].trim()).filter((selector) => !new RegExp(`^(\\[data-genesi-scope='${name}'\\]|\\.${name}-|to$)`).test(selector)))
console.log('Exceções')
console.table({
  '!important': count(/!important/g), 'import de caminho interno': imports.filter((name) => !PUBLIC.test(name)).length,
  'seletor de fora da identidade': foreign.length, 'aria-*, role ou id escritos à mão': count(/\b(aria-[a-z]+|role|id|htmlFor)=/g, all.filter(({ path }) => /\/(?:norte|sul)[^/]*\.(?:js|vue|tsx)$/i.test(path))),
  'foco inicial, por adaptador': count(/open-auto-focus=|initialFocusEl=/g),
})
