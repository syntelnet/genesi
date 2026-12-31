// Prova de que a bateria protege: estraga uma coisa por vez, numa cópia descartável do consumidor, e exige que a
// conferência acuse exatamente aquilo. Os pacotes, os consumidores e a referência não são tocados.
//   node reference/negative.mjs --artifacts ~/x [--only foco]
import { constants, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { artifacts, integrity, json, option, run, save } from './lib.mjs'
import { check } from './contract.mjs'
import { types } from './check.mjs'
import { install, verify } from './install.mjs'
import { surface } from './surface.mjs'

const root = artifacts()
const scratch = join(root, 'tmp/negativos')
const inside = (name, path) => `node_modules/@syntelnet/${name}/${path}`
const contract = (kind) => (app) => check(kind, { root, app })
const names = async (app) => (await surface(root, { apps: [app, join(root, 'consumidores/react-tw3')] })).lost

// [nome, consumidor, arquivo, trecho, troca, conferência, o que ela precisa acusar]
const CASES = [
  ['foco', 'vue-tw3', inside('ui-vue', 'src/components/dialog/DialogContent.vue'), 'v-bind="forwarded"', 'v-bind="forwarded" @close-auto-focus.prevent', contract('vue-tw3'), /dialog\.focusReturns/],
  ['erro-do-campo', 'react-tw3', inside('ui-react', 'dist/blocks/form-field/FormField.js'), "error ? 'true' : undefined", 'undefined', contract('react-tw3'), /field\.input\.attributes\.aria-invalid/],
  ['contorno-do-foco', 'react-tw3', inside('recipes', 'src/button.js'), 'focus-visible:outline-ring', 'focus-visible:outline-transparent', contract('react-tw3'), /button\.focus.*outline-color/],
  ['cor-do-tema', 'vue-tw4', inside('tokens', 'dist/tokens.css'), '--primary: 22 22 22', '--primary: 0 84 120', contract('vue-tw4'), /button\.default\.styles\.background-color/],
  ['credito', 'vue-tw3', inside('ui-vue', 'src/shell/AppLayout.vue'), 'campaign="rodape"', 'campaign="outro"', contract('vue-tw3'), /credit\.link\.attributes\.href/],
  ['evento-da-ordem', 'react-tw3', inside('ui-react', 'dist/blocks/data-table/DataTable.js'), "next.desc ? 'desc' : 'asc'", "next.desc ? 'asc' : 'desc'", contract('react-tw3'), /table\.events/],
  ['papel-escuro', 'vue-tw3', inside('tokens', 'tailwind-preset.js'), "'@media print': print,", '', contract('vue-tw3'), /print\.paper\.body/],
  ['texto-traduzido', 'vue-tw3', inside('core', 'src/messages.js'), "dialog: { close: 'Fechar' }", "dialog: { close: 'Sair' }", names, /mudou messages › dialog › close/],
  ['nome-exportado', 'vue-tw3', inside('ui-vue', 'src/index.js'), "export * from './components/switch/index.js'\n", '', names, /sumiu .*ui-vue › \. › names › Switch/],
  ['variavel-css', 'vue-tw3', inside('tokens', 'dist/tokens.css'), '  --layer-hover: 232 232 232;\n', '', names, /sumiu variables › light › --layer-hover/],
  ['tipo-aberto', 'react-tw3', inside('ui-react', 'dist/components/button/Button.d.ts'), "size?: 'sm' | 'md' | 'lg'", "size?: 'sm' | 'md' | 'lg' | 'icon'", types, /types\.tsx.*TS2578/],
  ['tipo-aberto-no-componente', 'react-tw3', inside('ui-react', 'dist/components/button/Button.d.ts'), 'size?: "sm" | "md" | "lg"', 'size?: "sm" | "md" | "lg" | "icon"', types, /types\.tsx.*TS2578/],
]

function copy(name, kind) {
  const app = join(scratch, name)
  rmSync(app, { recursive: true, force: true })
  mkdirSync(scratch, { recursive: true })
  cpSync(join(root, 'consumidores', kind), app, { recursive: true, verbatimSymlinks: true, mode: constants.COPYFILE_FICLONE })
  return app
}

async function broken([name, kind, file, before, after, verifyIt, expected]) {
  const app = copy(name, kind)
  const text = readFileSync(join(app, file), 'utf8')
  if (!text.includes(before)) return [name, false, `o trecho a estragar não existe em ${file}`]
  writeFileSync(join(app, file), text.replace(before, after))
  const list = await verifyIt(app)
  const hit = list.find((line) => expected.test(line))
  return [name, Boolean(hit), hit ?? `não acusou. Disse: ${list.slice(0, 3).join(' | ') || 'nada'}`]
}

/** As proteções da instalação: pacote que falta não vem do registro, e tarball trocado não entra */
const INSTALL = {
  async 'pacote-fora-dos-tarballs'() {
    const app = join(scratch, 'sem-brand')
    rmSync(app, { recursive: true, force: true })
    mkdirSync(app, { recursive: true })
    const { packages } = json(join(root, 'pacotes.json'))
    const file = (name) => `file:${join(root, packages.find((item) => item.name === name).file)}`
    // Só o adaptador vem do tarball. brand, tokens, recipes e core existem no npm na mesma versão
    save(join(app, 'package.json'), { name: 'sem-brand', private: true, dependencies: { '@syntelnet/ui-vue': file('@syntelnet/ui-vue') } })
    writeFileSync(join(app, '.npmrc'), readFileSync(join(root, 'consumidores/vue-tw3/.npmrc')))
    const { code, output } = await run('npm', ['install', '--ignore-scripts', '--fetch-retries=0'], { cwd: app, env: { npm_config_userconfig: '/dev/null', npm_config_cache: join(scratch, 'cache-vazio') } })
    return [Boolean(code) && /ECONNREFUSED|127\.0\.0\.1:9/.test(output), output.split('\n').find((line) => /ECONNREFUSED|127\.0\.0\.1/.test(line)) ?? 'instalou, e não devia']
  },
  async 'versoes-misturadas'() {
    // Uma segunda cópia de um pacote dentro de outro, vinda do registro
    const app = copy('misturado', 'vue-tw3')
    const lock = json(join(app, 'package-lock.json'))
    const at = 'node_modules/@syntelnet/ui-vue/node_modules/@syntelnet/tokens'
    lock.packages[at] = { version: '0.3.0', resolved: 'https://registry.npmjs.org/@syntelnet/tokens/-/tokens-0.3.0.tgz', integrity: 'sha512-x' }
    save(join(app, 'package-lock.json'), lock)
    mkdirSync(join(app, at), { recursive: true })
    save(join(app, at, 'package.json'), { name: '@syntelnet/tokens', version: '0.3.0' })
    const { problems } = verify(app, root)
    return [problems.some((line) => /instalado 2 vezes/.test(line)) && problems.some((line) => /registry\.npmjs/.test(line)), problems.join(' | ')]
  },
  async 'tarball-trocado'() {
    // A mesma pasta de artefatos, com um byte a mais num tarball: a trava recusa
    const other = join(scratch, 'artefatos')
    rmSync(other, { recursive: true, force: true })
    for (const name of ['pacotes', 'marca/pacote', 'travas', 'pacotes.json']) cpSync(join(root, name), join(other, name), { recursive: true })
    const { packages } = json(join(other, 'pacotes.json'))
    const file = join(other, packages.find((item) => item.name === '@syntelnet/core').file)
    writeFileSync(file, Buffer.concat([readFileSync(file), Buffer.from('x')]))
    if (integrity(file) === packages.find((item) => item.name === '@syntelnet/core').integrity) return [false, 'o arquivo não mudou']
    const { problems } = await install('vue-tw3', other)
    return [problems.some((line) => /EINTEGRITY|não confere/.test(line)), problems.join(' ').split('\n')[0] || 'instalou, e não devia']
  },
}

const only = option('only')
const tasks = [...CASES.map((item) => [item[0], () => broken(item)]), ...Object.entries(INSTALL).map(([name, test]) => [name, async () => [name, ...(await test())]])].filter(([name]) => !only || name === only)
const results = []
let next = 0
await Promise.all(Array.from({ length: 4 }, async () => { while (next < tasks.length) results.push(await tasks[next++][1]()) }))
for (const [name, caught, detail] of results) console.log(`${caught ? '✓ acusou' : '✗ PASSOU'} ${name}: ${String(detail).slice(0, 170)}`)
if (existsSync(scratch)) rmSync(scratch, { recursive: true, force: true })
console.log(`\n${results.filter(([, caught]) => caught).length} de ${results.length} violações acusadas`)
process.exit(results.every(([, caught]) => caught) ? 0 : 1)
