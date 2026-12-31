// Confere se esta pasta chegou inteira. Só pede o Node: node conferir.mjs
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const here = import.meta.dirname
const { files, packages, version } = JSON.parse(readFileSync(join(here, 'manifesto.json'), 'utf8'))
const digest = (kind, file, as) => createHash(kind).update(readFileSync(join(here, file))).digest(as)
// O que um exemplo cria ao ser instalado e compilado não conta
const made = /(?:^|\/)(?:node_modules|dist)\/|\/src\/identity\.css$|^manifesto\.json$/
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? (entry.name === 'node_modules' ? [] : walk(join(dir, entry.name))) : [relative(here, join(dir, entry.name)).split(sep).join('/')]))

const problems = [
  ...Object.entries(files).flatMap(([file, sum]) => (!existsSync(join(here, file)) ? [`falta ${file}`] : digest('sha256', file, 'hex') === sum ? [] : [`${file} mudou`])),
  ...packages.filter((item) => existsSync(join(here, item.file)) && `sha512-${digest('sha512', item.file, 'base64')}` !== item.integrity).map((item) => `${item.file} não é o ${item.name} do manifesto`),
  ...walk(here).filter((file) => !files[file] && !made.test(file)).map((file) => `${file} não está no manifesto`),
]
console.log(problems.length ? `✗ ${problems.join('\n✗ ')}` : `✓ ${version}: ${Object.keys(files).length} arquivos iguais aos do manifesto`)
process.exitCode = problems.length ? 1 : 0
