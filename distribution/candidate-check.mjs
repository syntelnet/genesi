// Prova um candidato como quem o recebe: copia a pasta para outro lugar e usa só o que está nela.
//   node distribution/candidate-check.mjs --from ~/candidato --out ~/ensaio [--cache ~/npm-cache]
// No macOS, os comandos rodam com a leitura deste repositório proibida pelo sistema: um caminho que escapasse para cá falharia.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import { NPM, json, option, run, save, walk } from '../reference/lib.mjs'
import { serve } from '../reference/contract.mjs'
import { useFirstScreen } from '../examples/first-screen.mjs'
import { contents } from './contents.mjs'
import { NAMES, repository } from './neutral.mjs'
import { readReleases } from './releases.mjs'
import * as rules from './rules.mjs'
import { checkLocks, checkPlan, trial } from './upgrade.mjs'

const { chromium } = createRequire(join(repository, 'apps/docs/package.json'))('playwright')

if (!option('from') || !option('out')) throw new Error('Diga o candidato e a pasta do ensaio: --from /candidato --out /ensaio')
const [from, out] = [resolve(option('from')), resolve(option('out'))]
for (let at = out; at !== dirname(at); at = dirname(at)) if (existsSync(join(at, 'pnpm-workspace.yaml'))) throw new Error(`${out} está dentro do workspace ${at}`)
if (existsSync(out) && readdirSync(out).length) throw new Error(`${out} não está vazia: use uma pasta nova`)
mkdirSync(out, { recursive: true })

const env = { ...NPM, npm_config_cache: resolve(option('cache', join(out, 'npm-cache'))) }
const locked = process.platform === 'darwin' && existsSync('/usr/bin/sandbox-exec')
const WALL = `(version 1)(allow default)(deny file-read* (subpath ${JSON.stringify(repository.replace(/\/$/, ''))}))`
/** Todo comando do ensaio passa por aqui */
const away = (command, args, cwd) => (locked ? run('/usr/bin/sandbox-exec', ['-p', WALL, command, ...args], { cwd, env }) : run(command, args, { cwd, env }))
const last = (text, lines = 8) => text.trim().split('\n').slice(-lines).join('\n    ')

let failures = 0
const report = (title, problems) => { failures += problems.length ? 1 : 0; console.log(problems.length ? `✗ ${title}\n    ${problems.slice(0, 12).join('\n    ')}` : `✓ ${title}`) }
const step = async (title, command, args, cwd) => { const { code, output } = await away(command, args, cwd); report(title, code ? [last(output, 14)] : []); return !code }
const refused = async (title, wanted, command, args, cwd) => { const { code, output } = await away(command, args, cwd); report(title, code && wanted.test(output) ? [] : [code ? `falhou por outro motivo: ${last(output)}` : 'passou, e não devia']) }
const copy = (name) => { const dir = join(out, name); cpSync(from, dir, { recursive: true, filter: (file) => !/\/(?:node_modules|dist)$/.test(file) }); return dir }

const delivered = copy('entregue')
const manifest = json(join(delivered, 'manifesto.json'))
const packageOf = (name) => manifest.packages.find((item) => item.name === name)

/** A trava: os nossos vêm dos tarballs do manifesto, uma versão de cada; o resto, do npm e com resumo */
function lock(dir, names) {
  const entries = Object.entries(json(join(dir, 'package-lock.json')).packages).filter(([path]) => path)
  const nameOf = (path) => path.split('node_modules/').pop()
  const ours = entries.filter(([path]) => /^@(?:genesi|syntelnet)\//.test(nameOf(path)))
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
  const block = (kind) => guide.match(new RegExp(`\`\`\`${kind}\\n([\\s\\S]*?)\`\`\``))[1].replaceAll('@genesi/react', `@genesi/${side}`).replaceAll('genesi-react', `genesi-${side}`)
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

/** Quem já usa o Genesi: de uma versão exata para outra e de volta, com o mesmo código, e cada estado usado no navegador */
async function upgrades() {
  const releases = readReleases()
  const folder = copy('ensaio-atualizacao')
  const chrome = await chromium.launch()
  const use = async (dist) => { const site = await serve(dist); try { return await useFirstScreen(chrome, site.url) } finally { site.close() } }
  try {
    const rows = manifest.upgrades
    report(`as trocas de versão são as fixadas: ${rows.map(({ id }) => id).join(', ')}`, [...checkPlan(rows, releases), ...rows.flatMap((row) => checkLocks(row, releases, manifest.packages)), ...json(join(repository, 'distribution/upgrades.json')).published.filter(({ side, from, to }) => !rows.some((row) => row.side === side && row.from === from && row.to === to)).map(({ side, from, to }) => `falta ${side} ${from} → ${to}`)])
    for (const side of ['react', 'vue']) if (!rows.some((row) => row.side === side && row.kind === 'candidate')) console.log(`! ${side}: o candidato tem a mesma versão do npm, e não há troca nova a ensaiar`)
    const results = await Promise.all(rows.map(async (row) => {
      const title = `${row.side}: ${row.from} → ${row.to} → ${row.from}, com uso em cada estado, e a volta dá a mesma árvore, o mesmo HTML e o mesmo compilado`
      try { const { problems, before, next, back } = await trial(join(folder, row.folder), row, { away, use }); report(title, problems); return [row.id, { origem: before, destino: next, volta: back }] } catch (error) { report(title, [error.message]); return [row.id, { erro: error.message }] }
    }))
    save(join(out, 'atualizacao.json'), Object.fromEntries(results))
  } finally { await chrome.close() }
}

/** À parte da troca: o que alguém instala hoje pelo npm é a versão que o arquivo de publicações diz, com aqueles bytes */
async function current(side) {
  const [dir, releases] = [join(out, `corrente-${side}`), readReleases()]
  // O neutro entra quando existir no npm
  const roots = [`@syntelnet/ui-${side}`, NAMES[side]].filter((name) => releases.packages[name])
  mkdirSync(dir)
  save(join(dir, 'package.json'), { name: `corrente-${side}`, private: true, dependencies: Object.fromEntries(roots.map((name) => [name, 'latest'])) })
  if (!await step(`${side}: a versão corrente do npm instala`, 'npm', ['install', '--ignore-scripts'], dir)) return
  const found = Object.entries(json(join(dir, 'package-lock.json')).packages).filter(([path]) => /node_modules\/@(?:syntelnet|genesi)\/[\w-]+$/.test(path)).map(([path, item]) => [path.split('node_modules/').pop(), item])
  report(`${side}: e é ${roots.map((name) => `${name}@${releases.packages[name].latest}`).join(' e ')}, com os resumos de releases.json`, found.filter(([name, { version, integrity }]) => version !== releases.packages[name]?.latest || integrity !== releases.packages[name].versions[version].integrity).map(([name, { version }]) => `${name}@${version} não é o que releases.json diz: rode node distribution/releases.mjs --sync`))
  // Mesmo número com outro conteúdo: falta um changeset, e quem já instalou não receberia a mudança. Compara os arquivos, e não o tarball,
  // que muda com a versão do compactador
  const changed = (await Promise.all(found.map(async ([name, { version }]) => {
    const own = manifest.packages.find((item) => item.name === name && item.version === version)
    if (!own) return []
    const open = mkdtempSync(join(tmpdir(), 'genesi-corrente-'))
    await run('tar', ['-xzf', join(delivered, own.file), '-C', open, '--strip-components', '1'])
    const files = [...new Set([...walk(open), ...walk(join(dir, 'node_modules', name)).filter((file) => !file.startsWith('node_modules/'))])]
    const read = (base, file) => (existsSync(join(base, file)) ? readFileSync(join(base, file), 'utf8') : null)
    const different = files.filter((file) => read(open, file) !== read(join(dir, 'node_modules', name), file))
    rmSync(open, { recursive: true, force: true })
    return different.length ? [`${name}@${version}: ${different.length} arquivos não são os do npm (${different.slice(0, 3).join(', ')}); falta um changeset`] : []
  }))).flat()
  report(`${side}: o que tem o mesmo número no npm e no candidato tem o mesmo conteúdo`, changed)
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
report('cada pacote traz a nota da versão que está na pasta', manifest.packages.map(({ name, version, kind }) => [`${kind === 'neutro' ? 'pacotes' : 'publicados'}/notas/${name.split('/')[1]}.md`, version]).filter(([file, version]) => !existsSync(join(delivered, file)) || !readFileSync(join(delivered, file), 'utf8').includes(`\n## ${version}\n`)).map(([file, version]) => `${file} não fala da ${version}`))
// Dois grupos, cada um com o que não depende do outro: tudo de uma vez disputaria a máquina, e o navegador perderia o prazo
await Promise.all([example('vue'), example('react'), controls(), current('vue'), current('react')])
await Promise.all([upgrades(), packaged('vue'), packaged('react')])
report('depois de instalada, compilada e usada, a pasta continua igual ao manifesto', (await away('node', ['conferir.mjs'], delivered)).output.split('\n').filter((line) => line.startsWith('✗') && !/direto\.mjs|nodenext\.tsx/.test(line)))
if (!locked) console.log('! Neste sistema a leitura do repositório não foi bloqueada: rode numa máquina sem ele para a prova completa')
console.log(failures ? `\n${failures} conferências falharam` : '\nTudo confere')
process.exit(failures ? 1 : 0)
