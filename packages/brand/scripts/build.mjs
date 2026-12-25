// Gera as versões do logotipo a partir dos originais (source/), já otimizadas, em svg/.
// O símbolo original é vermelho; a assinatura original é toda branca, com o cérebro antes de "text6" e,
// no texto, "Syntel" (path19) antes de "Soluções" (path20).
import { readFileSync, writeFileSync } from 'node:fs'
import { optimize } from 'svgo'
import { colors } from '../index.js'

const root = new URL('..', import.meta.url)
const read = (name) => readFileSync(new URL(`source/${name}`, root), 'utf8')
const paint = (svg, from, to) => svg.replaceAll(new RegExp(from, 'gi'), to)

const symbol = read('syntel-symbol.svg')
const signature = read('syntel-signature.svg')
const text = signature.indexOf('id="text6"')
const second = signature.lastIndexOf('<path', signature.indexOf('id="path20"'))
// Cérebro, "Syntel" e "Soluções" em cores separadas
const signatureIn = (brain, name, line = name) =>
  paint(signature.slice(0, text), '#ffffff', brain) +
  paint(signature.slice(text, second), '#ffffff', name) +
  paint(signature.slice(second), '#ffffff', line)

const versions = {
  'syntel-symbol.svg': symbol,
  'syntel-symbol-white.svg': paint(symbol, '#fb2c36', colors.white),
  'syntel-symbol-black.svg': paint(symbol, '#fb2c36', colors.ink),
  // A versão de uso comum: símbolo e "Soluções" em vermelho, "Syntel" em preto
  'syntel-signature.svg': signatureIn(colors.brainRed, colors.ink, colors.brainRed),
  'syntel-signature-white.svg': signature,
  'syntel-signature-black.svg': signatureIn(colors.ink, colors.ink),
}
for (const [name, svg] of Object.entries(versions)) {
  // Sem largura e altura fixas (mm do Inkscape): o tamanho vem de quem usa, pelo viewBox
  const { data } = optimize(svg, { multipass: true, plugins: ['preset-default', 'removeDimensions'] })
  writeFileSync(new URL(`svg/${name}`, root), data + '\n')
  console.log(name, `${(data.length / 1024).toFixed(1)} KB`)
}
