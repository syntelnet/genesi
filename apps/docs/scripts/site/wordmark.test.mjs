import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { DOT, split, wordmark } from '../../.storybook/wordmark.js'

const repository = fileURLToPath(new URL('../../../..', import.meta.url))
const text = (value) => ({ type: 'text', value })

test('o ponto do nome se separa do texto, e o de um endereço não', () => {
  assert.deepEqual(split('O Genesi. cuida do foco.'), ['O Genesi', '.', ' cuida do foco.'])
  assert.deepEqual(split('Conheça o Genesi.'), ['Conheça o Genesi', '.', ''])
  assert.deepEqual(split('GenesiProvider e syntelnet/Genesi.git'), ['GenesiProvider e syntelnet/Genesi.git'])
})

test('a página pinta o ponto, também dentro de negrito, e não mexe em código', () => {
  const code = { type: 'inlineCode', value: 'Genesi.' }
  const tree = { type: 'root', children: [{ type: 'strong', children: [text('Genesi.')] }, code] }
  wordmark()(tree)
  const [name, point] = tree.children[0].children
  assert.equal(name.value, 'Genesi')
  assert.equal(point.attributes[0].value, DOT)
  assert.equal(point.children[0].value, '.')
  assert.equal(tree.children[1], code)
})

// Ficam como foram escritos: históricos publicados, respostas guardadas de um teste, e os dois pacotes cuja versão daqui já está no npm
test('nenhum texto do repositório escreve o nome sem o ponto', () => {
  const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '*.md', '*.mdx'], { cwd: repository, encoding: 'utf8' }).trim().split('\n')
  const wrong = files.filter((file) => !/CHANGELOG\.md$|^experiments\/adoption\/results\/|^packages\/(tokens|brand)\//.test(file)).flatMap((file) =>
    readFileSync(`${repository}/${file}`, 'utf8').split('\n').flatMap((line, index) => (/(?<![\w/@`-])Genesi(?![\w.`\]])/.test(line) ? [`${file}:${index + 1}`] : [])))
  assert.deepEqual(wrong, [])
})
