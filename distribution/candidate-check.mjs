// Prova um candidato como quem o recebe: copia a pasta para outro lugar e usa só o que está nela.
//   node distribution/candidate-check.mjs --from ~/candidato --out ~/ensaio [--cache ~/npm-cache]
// No macOS, os comandos rodam com a leitura deste repositório proibida pelo sistema: um caminho que escapasse para cá falharia.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import { json, option, run, save, walk } from '../reference/lib.mjs'
import { contents } from './contents.mjs'
import { NAMES, repository } from './neutral.mjs'
import * as rules from './rules.mjs'

if (!option('from') || !option('out')) throw new Error('Diga o candidato e a pasta do ensaio: --from /candidato --out /ensaio')
const [from, out] = [resolve(option('from')), resolve(option('out'))]
for (let at = out; at !== dirname(at); at = dirname(at)) if (existsSync(join(at, 'pnpm-workspace.yaml'))) throw new Error(`${out} está dentro do workspace ${at}`)
if (existsSync(out) && readdirSync(out).length) throw new Error(`${out} não está vazia: use uma pasta nova`)
mkdirSync(out, { recursive: true })

const env = { npm_config_userconfig: '/dev/null', npm_config_cache: resolve(option('cache', join(out, 'npm-cache'))), npm_config_audit: 'false', npm_config_fund: 'false', npm_config_update_notifier: 'false' }
const locked = process.platform === 'darwin' && existsSync('/usr/bin/sandbox-exec')
const WALL = `(version 1)(allow default)(deny file-read* (subpath ${JSON.stringify(repository.replace(/\/$/, ''))}))`
/** Todo comando do ensaio passa por aqui */
const away = (command, args, cwd) => (locked ? run('/usr/bin/sandbox-exec', ['-p', WALL, command, ...args], { cwd, env }) : run(command, args, { cwd, env }))
const last = (text, lines = 8) => text.trim().split('\n').slice(-lines).join('\n    ')

let failures = 0
const report = (title, problems) => { failures += problems.length ? 1 : 0; console.log(problems.length ? `✗ ${title}\n    ${problems.slice(0, 12).join('\n    ')}` : `✓ ${title}`) }
const step = async (title, command, args, cwd) => { const { code, output } = await away(command, args, cwd); report(title, code ? [last(output, 14)] : []); return !code }
const refused = async (title, wanted, command, args, cwd) => { const { code, output } = await away(command, args, cwd); report(title, code && wanted.test(output) ? [] : [code ? `falhou por outro motivo: ${last(output)}` : 'passou, e não devia']) }
const digest = (dir) => createHash('sha256').update(walk(dir).map((file) => `${file}\0${createHash('sha256').update(readFileSync(join(dir, file))).digest('hex')}`).join('\n')).digest('hex')
const copy = (name) => { const dir = join(out, name); cpSync(from, dir, { recursive: true, filter: (file) => !/\/(?:node_modules|dist)$/.test(file) }); return dir }

const delivered = copy('entregue')
const manifest = json(join(delivered, 'manifesto.json'))
const packageOf = (name) => manifest.packages.find((item) => item.name === name)

/** A trava: os nossos vêm dos tarballs do manifesto, uma versão de cada; o resto, do npm e com resumo */
function lock(dir, names) {
  const entries = Object.entries(json(join(dir, 'package-lock.json')).packages).filter(([path]) => path)
  const nameOf = (path) => path.split('node_modules/').pop()
  const ours = entries.filter(([path]) => /^@(?:framework|syntelnet)\//.test(nameOf(path)))
  return [
    ...names.filter((name) => ours.filter(([path]) => nameOf(path) === name).length !== 1).map((name) => `${name}: ${ours.filter(([path]) => nameOf(path) === name).length} instalações, e precisa ser uma`),
    ...ours.filter(([path]) => !names.includes(nameOf(path))).map(([path]) => `${nameOf(path)} não era para vir`),
    ...ours.filter(([path, item]) => item.integrity !== packageOf(nameOf(path))?.integrity || !item.resolved?.startsWith('file:')).map(([path]) => `${nameOf(path)} não é o tarball do manifesto`),
    ...entries.filter(([path, item]) => !item.inBundle && !ours.some(([own]) => own === path) && (!item.integrity || !item.resolved?.startsWith('https://registry.npmjs.org/'))).map(([path]) => `${path} sem resumo ou de outro lugar`),
  ]
}

async function example(side) {
  const dir = join(delivered, 'exemplos', side)
  if (!await step(`${side}: npm ci só com a pasta entregue`, 'npm', ['ci', '--prefer-offline'], dir)) return
  report(`${side}: trava e árvore conferem com o manifesto`, lock(dir, [NAMES.base, NAMES[side]]))
  await step(`${side}: npm ls sem falta nem conflito`, 'npm', ['ls', '--all'], dir)
  await step(`${side}: compila`, 'npm', ['run', 'build'], dir)
  await Promise.all([step(`${side}: tipos`, 'npm', ['run', 'typecheck'], dir), step(`${side}: uso pelo teclado no navegador`, 'npm', ['test'], dir)])
  const { found, total } = rules.tree(dir, NAMES[side])
  report(`${side}: árvore de ${total} pacotes e compilado sem marca, fonte nem imagem`, [...found, ...rules.output(join(dir, 'dist'))])

  // Sem empacotador: o que o Node consegue abrir. Só pode faltar a biblioteca opcional que a entrada pede
  writeFileSync(join(dir, 'direto.mjs'), `import { readFileSync } from 'node:fs'
const bad = []
for (const name of ${JSON.stringify(side === 'react' ? [NAMES.base, NAMES.react] : [NAMES.base])}) {
  const { exports, peerDependencies } = JSON.parse(readFileSync(\`node_modules/\${name}/package.json\`))
  for (const entry of Object.keys(exports)) if (!entry.endsWith('.css')) await import(name + entry.slice(1)).catch((error) => {
    const missing = error.code === 'ERR_MODULE_NOT_FOUND' && error.message.match(/^Cannot find package '((?:@[^/']+\\/)?[^/']+)/)?.[1]
    if (!missing || !peerDependencies[missing]) bad.push(\`\${name}\${entry.slice(1)}: \${error.code} \${error.message.split('\\n')[0].slice(0, 160)}\`)
  })
}
if (bad.length) { console.log(bad.join('\\n')); process.exit(1) }
`)
  await step(`${side}: ${side === 'react' ? 'base e React abrem' : 'a base abre'} direto no Node`, 'node', ['direto.mjs'], dir)
  if (side === 'react') {
    writeFileSync(join(dir, 'nodenext.tsx'), `import { Button } from '${NAMES.react}/button'\nexport const right = <Button variant="outline">x</Button>\n// @ts-expect-error a variante não existe, e os tipos precisam dizer\nexport const wrong = <Button variant="nao-existe">x</Button>\n`)
    await step('react: tipos em NodeNext, com variante inventada acusada', 'npx', ['tsc', '--noEmit', '--strict', '--jsx', 'react-jsx', '--module', 'NodeNext', '--ignoreConfig', '--target', 'ES2022', '--types', 'react', 'nodenext.tsx'], dir)
  }
}

/** Um design system em pacote próprio, com os arquivos que o guia manda escrever, instalado por um projeto que não é o dele */
async function packaged(side) {
  const guide = readFileSync(join(delivered, 'LEIA.md'), 'utf8').split('### Um design system em pacote próprio')[1].split('\n## ')[0]
  const block = (kind) => guide.match(new RegExp(`\`\`\`${kind}\\n([\\s\\S]*?)\`\`\``))[1].replaceAll('framework/react', `framework/${side}`).replaceAll('framework-react', `framework-${side}`)
  const [ds, sample, needs] = [join(out, `ds-${side}`), join(delivered, 'exemplos', side), [NAMES.base, NAMES[side]]]
  const vendor = (dir) => { for (const name of needs) cpSync(join(delivered, packageOf(name).file), join(dir, 'vendor/genesi', packageOf(name).file.split('/').pop())) }
  const scope = `${NAMES.base.split('/')[0]}:registry=http://127.0.0.1:9/\n@exemplo:registry=http://127.0.0.1:9/\n`
  for (const file of ['src/recipes.js', 'identity.json', 'identity.mjs']) cpSync(join(sample, file), join(ds, file))
  vendor(ds)
  writeFileSync(join(ds, '.npmrc'), scope)
  writeFileSync(join(ds, 'package.json'), block('json'))
  writeFileSync(join(ds, 'src/styles.css'), block('css'))
  writeFileSync(join(ds, 'src/index.js'), `export { mar } from './recipes.js'\n`)
  for (const [title, command, args] of [['instala', 'npm', ['install', '--prefer-offline']], ['gera os valores', 'node', ['identity.mjs']], ['empacota', 'npm', ['pack']]]) {
    if (!await step(`${side}: o design system em pacote próprio ${title}`, command, args, ds)) return
  }
  const { name, version } = json(join(ds, 'package.json'))
  const tarball = `${name.slice(1).replace('/', '-')}-${version}.tgz`

  /** O exemplo, com a identidade vinda do pacote em vez da pasta */
  const project = (folder, file) => {
    const dir = join(out, folder)
    cpSync(sample, dir, { recursive: true, filter: (path) => !/\/(?:node_modules|dist|package-lock\.json|identity\.\w+|recipes\.js|direto\.mjs|nodenext\.tsx)$/.test(path) })
    vendor(dir)
    cpSync(file, join(dir, 'vendor', tarball))
    writeFileSync(join(dir, '.npmrc'), scope)
    writeFileSync(join(dir, 'src/app.css'), `@import 'tailwindcss';\n@import '${name}/styles.css';\n`)
    for (const path of ['src/App.vue', 'src/main.js', 'src/main.tsx'].map((path) => join(dir, path)).filter(existsSync)) writeFileSync(path, readFileSync(path, 'utf8').replace(`'./recipes.js'`, `'${name}'`).replace(`import './identity.css'\n`, ''))
    const manifest = json(join(dir, 'package.json'))
    const files = Object.fromEntries(needs.map((id) => [id, `file:vendor/genesi/${packageOf(id).file.split('/').pop()}`]))
    save(join(dir, 'package.json'), { ...manifest, scripts: { build: 'vite build', test: manifest.scripts.test }, dependencies: { ...manifest.dependencies, ...files, [name]: `file:vendor/${tarball}` } })
    return dir
  }
  const [npm, pnpm] = [project(`projeto-ds-${side}`, join(ds, tarball)), project(`projeto-ds-${side}-pnpm`, join(ds, tarball))]
  writeFileSync(join(pnpm, 'pnpm-workspace.yaml'), `packages: ['.']\nallowBuilds:\n  esbuild: false\noverrides:\n  '${NAMES.base}': file:vendor/genesi/${packageOf(NAMES.base).file.split('/').pop()}\n`)
  const manager = json(join(repository, 'package.json')).packageManager
  const use = async (dir, title, command, install, check) => {
    if (!await step(`${side}: um projeto instala o design system com ${title}`, command, install, dir)) return
    report(`${side}: com ${title}, uma cópia só da base`, check())
    if (await step(`${side}: com ${title}, compila`, command, [...install.slice(0, command === 'corepack' ? 1 : 0), 'run', 'build'], dir)) await step(`${side}: com ${title}, uso pelo teclado no navegador`, 'node', ['--test', 'use.test.mjs'], dir)
  }
  await Promise.all([
    use(npm, 'npm', 'npm', ['install', '--prefer-offline'], () => { const found = Object.keys(json(join(npm, 'package-lock.json')).packages).filter((path) => path.endsWith(`node_modules/${NAMES.base}`)); return found.length === 1 ? [] : found }),
    use(pnpm, 'pnpm', 'corepack', [manager, 'install', '--prefer-offline', '--store-dir', join(out, 'pnpm-store')], () => { const found = readdirSync(join(pnpm, 'node_modules/.pnpm')).filter((folder) => folder.startsWith(`${NAMES.base.replace('/', '+')}@`)); return found.length === 1 ? [] : found }),
    (async () => {
      // O jeito que parece certo, e era o que o guia mandava: só quebra na casa de quem instala
      const wrong = join(out, `controle-ds-${side}`)
      cpSync(ds, wrong, { recursive: true, filter: (path) => !/\/(?:node_modules|package-lock\.json|[^/]*design-system[^/]*\.tgz)$/.test(path) })
      const { peerDependencies: _, devDependencies, ...manifest } = json(join(ds, 'package.json'))
      save(join(wrong, 'package.json'), { ...manifest, files: ['src', 'vendor'], dependencies: devDependencies })
      if ((await away('npm', ['pack'], wrong)).code) return report(`controle: ${side}, o pacote com file: não empacotou`, ['npm pack falhou'])
      const dir = project(`controle-projeto-ds-${side}`, join(wrong, tarball))
      const data = json(join(dir, 'package.json')); for (const id of needs) delete data.dependencies[id]; save(join(dir, 'package.json'), data)
      await refused(`controle: ${side}, o pacote que pede o framework por file: não instala em outro projeto`, /ENOENT/, 'npm', ['install', '--prefer-offline', '--fetch-retries=0'], dir)
    })(),
  ])
}

/** Quem já usa o Genesi: da versão do npm para a deste candidato, e de volta, com o mesmo código */
async function upgrade(side) {
  const [dir, root] = [join(out, `atualizacao-${side}`), `@syntelnet/ui-${side}`]
  const versions = json(join(repository, 'reference/versions.json'))
  cpSync(join(repository, 'examples/project', side), dir, { recursive: true, filter: (file) => !file.endsWith('.sh') })
  const screen = `FirstScreen.${side === 'vue' ? 'vue' : 'tsx'}`
  cpSync(join(repository, 'examples', side, screen), join(dir, 'src', screen))
  // Sem isto o Tailwind lê o compilado anterior à procura de classes, e a volta nunca daria o mesmo
  writeFileSync(join(dir, '.gitignore'), 'node_modules\ndist\n')
  const project = { name: `projeto-${side}`, private: true, type: 'module', dependencies: { [root]: 'latest', ...versions[side], ...versions.tw4, vite: versions.common.vite, typescript: versions.common.typescript } }
  save(join(dir, 'package.json'), project)
  const build = async () => { for (const args of [['vite', 'build', '--logLevel', 'error'], ...(side === 'react' ? [['tsc', '-p', '.']] : [])]) { const { code, output } = await away('npx', args, dir); if (code) throw new Error(last(output)) } return digest(join(dir, 'dist')) }
  const install = async (args) => { const { code, output } = await away('npm', [...args, '--prefer-offline'], dir); if (code) throw new Error(last(output)); return json(join(dir, `node_modules/${root}/package.json`)).version }
  try {
    const old = await install(['install'])
    const before = await build()
    const saved = ['package.json', 'package-lock.json'].map((file) => [file, readFileSync(join(dir, file), 'utf8')])

    const ours = ['brand', 'tokens', 'recipes', 'core', `ui-${side}`].map((name) => `@syntelnet/${name}`)
    const files = Object.fromEntries(ours.map((name) => [name, `file:../entregue/${packageOf(name).file}`]))
    save(join(dir, 'package.json'), { ...project, dependencies: { ...project.dependencies, ...files }, overrides: Object.fromEntries(ours.map((name) => [name, `$${name}`])) })
    const next = await install(['install'])
    const wrong = lock(dir, ours)
    await build()
    for (const [file, text] of saved) writeFileSync(join(dir, file), text)
    const back = await install(['ci'])
    const after = await build()
    report(`${side}: ${root} ${old} → ${next} → ${back}, sem mudar o código, e a volta dá o mesmo compilado`, [...wrong, ...(next === old ? ['a versão não mudou'] : []), ...(back !== old ? [`voltou para ${back}`] : []), ...(after !== before ? ['o compilado da volta é outro'] : [])])
  } catch (error) { report(`${side}: atualização e volta de ${root}`, [error.message]) }
}

/** Cada proteção, quebrada de propósito numa cópia */
async function controls() {
  const [broken, partial] = [copy('controle-adulterado'), copy('controle-faltando')]
  const base = packageOf(NAMES.base).file
  // Um tarball válido, com outros bytes: o que se teria se alguém o montasse de novo e trocasse no lugar
  writeFileSync(join(broken, base), gzipSync(gunzipSync(readFileSync(join(broken, base))), { level: 1 }))
  rmSync(join(partial, base))
  const lonely = join(partial, 'exemplos/react')
  const data = json(join(lonely, 'package.json')); delete data.dependencies[NAMES.base]; save(join(lonely, 'package.json'), data); rmSync(join(lonely, 'package-lock.json'))
  await Promise.all([
    refused('controle: outro tarball no lugar, e a conferência da pasta acusa', new RegExp(`${base} mudou`), 'node', ['conferir.mjs'], broken),
    // Com o cache vazio: num cache que já viu o tarball certo, o npm usa a cópia boa, pelo resumo da trava, e não reclama
    refused('controle: outro tarball no lugar, e o npm recusa', /EINTEGRITY/, 'npm', ['ci', '--cache', join(out, 'cache-vazio')], join(broken, 'exemplos/vue')),
    refused('controle: sem a base, a instalação para em vez de buscar fora', /ECONNREFUSED|E404|ENOTCACHED|127\.0\.0\.1:9/, 'npm', ['install', '--prefer-offline', '--fetch-retries=0'], lonely),
  ])
  if (locked) report('controle: a leitura do repositório está mesmo proibida', (await away('cat', [join(repository, 'package.json')], out)).code ? [] : ['deu para ler'])

  const plants = [
    ['workspace: no manifesto', 'versão', (dir) => { const item = json(join(dir, 'package.json')); item.dependencies['@syntelnet/core'] = 'workspace:*'; save(join(dir, 'package.json'), item) }],
    ['script de instalação', 'instalação', (dir) => { const item = json(join(dir, 'package.json')); item.scripts = { postinstall: 'node x.js' }; save(join(dir, 'package.json'), item) }],
    ['entrada sem arquivo', 'entrada', (dir) => rmSync(join(dir, 'styles.css'))],
    ['sem a licença', 'licença', (dir) => rmSync(join(dir, 'LICENSE'))],
    ['uma fonte', 'arquivo', (dir) => writeFileSync(join(dir, 'fonte.woff2'), 'x')],
    ['um arquivo de teste', 'arquivo', (dir) => writeFileSync(join(dir, 'x.test.js'), '')],
    ['uma chave', 'segredo', (dir) => writeFileSync(join(dir, 'x.js'), `const token = 'npm_${'a'.repeat(36)}'\n`)],
    ['um caminho pessoal', 'caminho', (dir) => writeFileSync(join(dir, 'x.js'), `// ${['', 'Users', 'alguem', 'projeto'].join('/')}\n`)],
  ]
  await Promise.all(plants.map(async ([title, rule, plant]) => {
    const dir = mkdtempSync(join(tmpdir(), 'genesi-plantio-'))
    await run('tar', ['-xzf', join(delivered, packageOf(NAMES.vue).file), '-C', dir, '--strip-components', '1'])
    const clean = contents(dir)
    plant(dir)
    report(`controle: ${title}`, clean.length ? clean : contents(dir).some((line) => line.startsWith(`${rule}: `)) ? [] : ['não foi acusado'])
    rmSync(dir, { recursive: true, force: true })
  }))
}

await step(`a pasta chegou inteira: ${Object.keys(manifest.files).length} arquivos`, 'node', ['conferir.mjs'], delivered)
report('cada pacote publicado traz a nota da versão que está na pasta', manifest.packages.filter(({ kind }) => kind === 'publicado').map(({ name, version }) => [`publicados/notas/${name.split('/')[1]}.md`, version]).filter(([file, version]) => !existsSync(join(delivered, file)) || !readFileSync(join(delivered, file), 'utf8').includes(`\n## ${version}\n`)).map(([file, version]) => `${file} não fala da ${version}`))
await Promise.all([example('vue'), example('react'), controls()])
await Promise.all([upgrade('vue'), upgrade('react')])
await Promise.all([packaged('vue'), packaged('react')])
report('depois de instalada, compilada e usada, a pasta continua igual ao manifesto', (await away('node', ['conferir.mjs'], delivered)).output.split('\n').filter((line) => line.startsWith('✗') && !/direto\.mjs|nodenext\.tsx/.test(line)))
if (!locked) console.log('! Neste sistema a leitura do repositório não foi bloqueada: rode numa máquina sem ele para a prova completa')
console.log(failures ? `\n${failures} conferências falharam` : '\nTudo confere')
process.exit(failures ? 1 : 0)
