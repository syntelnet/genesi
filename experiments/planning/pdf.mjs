// O PDF em texto, para os roteiros de planejamento e de formatos. O leitor (pdfjs-dist) é instalado na pasta do ensaio, fora deste repositório
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { option, run } from '../../reference/lib.mjs'

const PDFJS = '6.5.438'
export const clean = (text) => text.replace(/\s+/g, ' ').trim()

/** O texto de cada folha de um PDF, com o lugar de cada pedaço em pontos, e os títulos marcados para o leitor de tela */
export async function readPdf(out, data) {
  const folder = join(out, 'pdf')
  if (!existsSync(join(folder, 'node_modules/pdfjs-dist'))) {
    mkdirSync(folder, { recursive: true })
    writeFileSync(join(folder, 'package.json'), JSON.stringify({ private: true, dependencies: { 'pdfjs-dist': PDFJS } }))
    const env = { npm_config_userconfig: '/dev/null', npm_config_cache: option('cache', join(out, 'npm-cache')), npm_config_audit: 'false', npm_config_fund: 'false' }
    const done = await run('npm', ['install', '--prefer-offline', '--ignore-scripts', '--omit=optional'], { cwd: folder, env })
    if (done.code) throw new Error(`o pdfjs-dist não foi instalado: ${done.output.slice(0, 400)}`)
  }
  const { getDocument } = await import(pathToFileURL(join(folder, 'node_modules/pdfjs-dist/legacy/build/pdf.mjs')).href)
  const file = await getDocument({ data: new Uint8Array(data), verbosity: 0, useSystemFonts: true }).promise
  return Promise.all(Array.from({ length: file.numPages }, async (_, index) => {
    const page = await file.getPage(index + 1)
    const { width, height } = page.getViewport({ scale: 1 })
    const items = (await page.getTextContent()).items.filter((item) => item.str.trim()).map((item) => ({ text: item.str, x: item.transform[4], y: height - item.transform[5], width: item.width }))
    const headings = []
    const walk = (node) => { if (/^H\d?$/.test(node?.role ?? '')) headings.push(node.role); node?.children?.forEach(walk) }
    walk(await page.getStructTree())
    return { width, height, items, headings, text: clean(items.map((item) => item.text).join(' ')) }
  }))
}
