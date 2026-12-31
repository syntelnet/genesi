// Acessibilidade de todas as histórias, nos dois temas, com o axe-core (as regras automáticas da WCAG 2.2 A e AA).
// Reprova com violação grave ou crítica; as moderadas e leves só aparecem no relatório. Também reprova se não houver o que conferir.
// O axe acha uma parte dos problemas: passar aqui não é conformidade. O que falta está em quality/README.md.
//   pnpm --filter @syntelnet/docs build-storybook && pnpm --filter @syntelnet/docs a11y
//   --dir storybook-static   --only button (só as histórias com esse trecho no id)   --report a11y.json
import { createRequire } from 'node:module'
import { writeFile } from 'node:fs/promises'
import { StoryError, browser, open, option, pool, retry, serve, stories } from './storybook.mjs'

const dir = option('dir', 'storybook-static')
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const BLOCKING = ['serious', 'critical']

const server = await serve(dir)
const chrome = await browser()
const list = await stories(dir, { only: option('only') })
const results = []

await pool(list.flatMap((story) => ['light', 'dark'].map((theme) => ({ story, theme }))), 6, async ({ story, theme }) => {
  const page = await chrome.newPage({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' })
  try {
    // A página inteira: janelas e menus abertos ficam fora do #storybook-root
    const { violations } = await retry(async () => {
      await open(page, server.url, story.id, theme)
      await page.addScriptTag({ path: axe })
      return page.evaluate(() => window.axe.run(document.body, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }))
    })
    for (const violation of violations) {
      results.push({ id: story.id, title: `${story.title} › ${story.name}`, theme, rule: violation.id, impact: violation.impact, help: violation.help, nodes: violation.nodes.map((node) => node.target.join(' ')) })
    }
  } catch (error) {
    results.push({ id: story.id, title: `${story.title} › ${story.name}`, theme, rule: error instanceof StoryError ? 'erro-na-história' : 'falhou-ao-abrir', impact: 'critical', help: String(error.message ?? error), nodes: [] })
  } finally {
    await page.close()
  }
})

await chrome.close()
server.close()

const blocking = results.filter((result) => BLOCKING.includes(result.impact))
if (option('report')) await writeFile(option('report'), JSON.stringify(results, null, 2))
for (const result of blocking) console.log(`✗ ${result.title} (${result.theme}): ${result.rule}, ${result.help}\n    ${result.nodes.slice(0, 3).join('\n    ')}`)
console.log(`\n${list.length} histórias × 2 temas: ${blocking.length} violações graves, ${results.length - blocking.length} menores.`)
if (!list.length) console.log('Nenhuma história para conferir.')
process.exit(blocking.length || !list.length ? 1 : 0)
