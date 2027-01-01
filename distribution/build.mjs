// Monta os três pacotes neutros a partir do código deste checkout. Só entra o que as entradas neutras alcançam: a marca fica
// de fora porque nada chega até ela, e não por uma lista de exclusão.
//   corepack pnpm build && node distribution/build.mjs --out ~/neutro
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { identityCss } from '../packages/tokens/experimental/index.js'
import { json, option, run, save } from '../reference/lib.mjs'
import { reach } from './graph.mjs'
import { DOCS, NAMES, PACKAGES, rename, repository, versionOf } from './neutral.mjs'

const NOTE = '/* Montado por distribution/build.mjs. Não editar à mão. */\n'
const SHEETS = {
  base: () => ({
    'css/tailwind.css': readFileSync(join(repository, 'packages/tokens/dist/experimental-theme.css'), 'utf8'),
    'css/scope.css': readFileSync(join(repository, 'packages/tokens/dist/experimental.css'), 'utf8'),
    'css/neutral.css': `${NOTE}${identityCss(json(join(repository, 'distribution/identity.json')))}`,
    'styles.css': `${NOTE}/* Tailwind 4: os nomes, a folha dos escopos, a identidade neutra e as classes das receitas. Fonte do sistema, sem imagem */
@import './css/tailwind.css';
@import './css/scope.css';
@import './css/neutral.css';
@source './recipes';
`,
  }),
  vue: () => ({ 'styles.css': `${NOTE}@import '${NAMES.base}/styles.css';\n@source './src';\n` }),
  react: () => ({
    'rich-text.css': readFileSync(join(repository, 'packages/ui-react/rich-text.css'), 'utf8'),
    'styles.css': `${NOTE}@import '${NAMES.base}/styles.css';\n@import './rich-text.css';\n@source './dist';\n`,
  }),
}

const USE = {
  vue: `\`\`\`js
// main.js
import { createApp } from 'vue'
import { genesi } from '${NAMES.vue}'
import App from './App.vue'
import './app.css'

createApp(App).use(genesi({ timeZone: 'America/Sao_Paulo' })).mount('#app')
\`\`\`

\`\`\`vue
<script setup>
import { Button } from '${NAMES.vue}/button'
</script>

<template>
  <Button>Salvar</Button>
</template>
\`\`\`

Os componentes vão em código-fonte (\`.vue\`), compilados pelo empacotador do projeto, e ainda não têm tipos do TypeScript. No Nuxt, acrescente
\`build: { transpile: ['${NAMES.vue}'] }\`: sem isso, o servidor responde 500.`,
  react: `\`\`\`tsx
import { createRoot } from 'react-dom/client'
import { GenesiProvider } from '${NAMES.react}'
import { Button } from '${NAMES.react}/button'
import './app.css'

createRoot(document.getElementById('root')!).render(
  <GenesiProvider timeZone="America/Sao_Paulo">
    <Button>Salvar</Button>
  </GenesiProvider>,
)
\`\`\``,
}
/** A página do pacote no npm. Não diz número de versão: o npm já mostra, e o texto vai dentro do arquivo */
const readme = (kind) => `# ${NAMES[kind]}

${PACKAGES[kind].description}. Parte do [Genesi.](${DOCS}), um framework para escrever design systems.

${kind === 'base' ? `Quem usa Vue ou React instala o adaptador, \`${NAMES.vue}\` ou \`${NAMES.react}\`, que traz este pacote. Peça-o direto só para escrever um design
system sobre ele: papéis de cor e de forma, receitas, textos e regras.` : `\`\`\`sh
npm install ${NAMES[kind]}
\`\`\`

Com o Tailwind 4:

\`\`\`css
/* app.css */
@import 'tailwindcss';
@import '${NAMES[kind]}/styles.css';
\`\`\`

\`\`\`html
<html data-genesi-scope="neutral" data-genesi-mode="light">
\`\`\`

${USE[kind]}`}

A instalação não traz logotipo, fonte, crédito nem cor de nenhuma empresa. O tema de partida é cinza e azul, com a fonte do sistema. O seu entra em
dados (valores) e em receitas (forma).

**Série 0.x:** uma mudança que quebra sobe o número do meio. As entradas \`experimental\` podem mudar em qualquer versão. Os pacotes do Genesi. andam
com o mesmo número: atualize todos juntos.

Licença [MIT](LICENSE).
`

/** Monta em `out/<base|vue|react>` e devolve as pastas. `change` mexe na montagem antes da conferência (controle negativo) */
export function assemble(out) {
  const folders = {}
  const version = versionOf()
  for (const [kind, { from, manifests, exports, description }] of Object.entries(PACKAGES)) {
    const work = mkdtempSync(join(tmpdir(), 'genesi-neutro-'))
    for (const [source, target] of from) {
      if (!existsSync(join(repository, source))) throw new Error(`Falta ${source}: rode antes corepack pnpm build`)
      cpSync(join(repository, source), join(work, target), { recursive: true })
    }
    for (const [file, text] of Object.entries(SHEETS[kind]())) { mkdirSync(dirname(join(work, file)), { recursive: true }); writeFileSync(join(work, file), text) }

    const entries = Object.values(exports).flatMap((entry) => (typeof entry === 'string' ? [entry] : Object.values(entry))).map((path) => path.slice(2))
    const absent = entries.filter((path) => !existsSync(join(work, path)) || !statSync(join(work, path)).isFile())
    if (absent.length) throw new Error(`${NAMES[kind]}: entrada sem arquivo: ${absent.join(', ')}`)
    const { files, outside, missing } = reach(work, entries)
    if (missing.length) throw new Error(`${NAMES[kind]}: import sem arquivo: ${missing.join('; ')}`)

    const dir = join(out, kind)
    rmSync(dir, { recursive: true, force: true })
    for (const file of files) {
      mkdirSync(dirname(join(dir, file)), { recursive: true })
      writeFileSync(join(dir, file), rename(readFileSync(join(work, file), 'utf8')))
    }
    rmSync(work, { recursive: true, force: true })

    // As versões são as que os pacotes de hoje já pedem. O que não está em nenhum deles fica sem versão, e a conferência acusa
    const declared = manifests.map((name) => json(join(repository, 'packages', name, 'package.json')))
    const merged = (key) => Object.assign({}, ...declared.map((manifest) => manifest[key]))
    const [direct, peers, optional] = ['dependencies', 'peerDependencies', 'peerDependenciesMeta'].map(merged)
    const wanted = [...new Set([...outside.keys()].map((name) => rename(name)).map((name) => (name.startsWith(NAMES.base) ? NAMES.base : name)))].sort()
    const required = Object.keys(peers).filter((name) => !optional[name]?.optional && !wanted.includes(name))
    const range = (list, from_) => Object.fromEntries(list.filter((name) => from_[name] && !name.startsWith('@syntelnet/')).map((name) => [name, from_[name]]))
    save(join(dir, 'package.json'), {
      name: NAMES[kind], version, description, license: 'MIT', type: 'module', homepage: DOCS,
      repository: declared[0].repository && { ...declared[0].repository, directory: 'distribution' },
      // Sem a lista, quem empacota obedece ao .gitignore de onde a pasta estiver, e o dist/ do React não vai
      sideEffects: ['*.css'], files: [...new Set([...files].map((file) => file.split('/')[0]))].sort(), exports,
      dependencies: { ...(wanted.includes(NAMES.base) ? { [NAMES.base]: version } : {}), ...range(wanted, direct) },
      peerDependencies: range([...wanted, ...required].sort(), peers),
      peerDependenciesMeta: Object.fromEntries(wanted.filter((name) => optional[name]).map((name) => [name, optional[name]])),
      publishConfig: { access: 'public' },
    })
    cpSync(join(repository, 'LICENSE'), join(dir, 'LICENSE'))
    writeFileSync(join(dir, 'README.md'), readme(kind))
    folders[kind] = dir
  }
  return folders
}

export async function pack(folders, out) {
  mkdirSync(out, { recursive: true })
  return Object.fromEntries(await Promise.all(Object.entries(folders).map(async ([kind, dir]) => {
    const name = json(join(dir, 'package.json')).name
    const { code, output } = await run('npm', ['pack', '--pack-destination', out, '--silent'], { cwd: dir, env: { npm_config_userconfig: '/dev/null', npm_config_cache: join(out, '.npm') } })
    if (code) throw new Error(output)
    return [name, join(out, output.trim().split('\n').pop())]
  })))
}

if (import.meta.main) {
  if (!option('out')) throw new Error('Diga a pasta de saída: --out /caminho')
  const out = resolve(option('out'))
  const files = await pack(assemble(join(out, 'pastas')), out)
  rmSync(join(out, '.npm'), { recursive: true, force: true })
  for (const [name, file] of Object.entries(files)) console.log(`${name}  ${file}`)
}
