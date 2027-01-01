// A conferência de uso precisa acusar cada defeito, e só ele: um Storybook de mentira, com uma história para cada regra
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { PNG } from 'pngjs'
import { indicator, unexplained } from './judge.mjs'
import { DRAWINGS, EXCEPTIONS } from './exceptions.mjs'

const AREA = { x: 0, y: 0, width: 40, height: 40 }
const photo = (draw = () => null) => {
  const png = new PNG({ width: 40, height: 40 })
  for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) png.data.set([...(draw(x, y) ?? [255, 255, 255]), 255], (y * 40 + x) * 4)
  return PNG.sync.write(png)
}
const frame = (color) => (x, y) => (x < 2 || y < 2 || x > 37 || y > 37 ? color : null)

test('o contorno: some, fraco ou visível', () => {
  assert.equal(indicator(photo(), photo(), AREA), 'invisible')
  assert.equal(indicator(photo(frame([225, 225, 225])), photo(), AREA), 'weak')
  assert.equal(indicator(photo(frame([22, 22, 22])), photo(), AREA), 'visible')
  // Vermelho de erro que vira vermelho-escuro de foco: muda a cor, e quase ninguém nota
  assert.equal(indicator(photo(frame([150, 0, 24])), photo(frame([218, 30, 40])), AREA), 'weak')
})

test('o que o controle seguinte desenha não conta como foco deste', () => {
  const next = photo((x) => (x > 30 ? [0, 0, 0] : null))
  assert.equal(indicator(photo(), next, AREA, { x: 30, y: 0, width: 20, height: 40 }), 'invisible')
  // O seguinte é o quadro em volta: só a borda dele sai da conta
  const inner = photo((x, y) => (x > 12 && x < 28 && y > 12 && y < 28 ? [0, 0, 0] : null))
  assert.equal(indicator(inner, photo(), AREA, AREA), 'visible')
  assert.equal(indicator(photo(), photo(frame([0, 0, 0])), AREA, AREA), 'invisible')
})

test('exceção vale para uma história e uma regra, e sobrando reprova', () => {
  const item = { story: 'a', rule: 'movimento', why: 'x', review: 'y' }
  const found = [{ id: 'a', rule: 'movimento' }, { id: 'a', rule: 'foco fraco' }, { id: 'b', rule: 'movimento' }]
  assert.deepEqual(unexplained(found, [item]), { open: found.slice(1), stale: [] })
  assert.deepEqual(unexplained([], [item]).stale, [item])
  assert.deepEqual(unexplained([], [item], { ran: ['b'] }).stale, [])
  assert.deepEqual(unexplained(found, [{ ...item, side: 'react' }], { side: 'vue' }), { open: found, stale: [] })
  assert.deepEqual(unexplained(found, [{ ...item, browser: 'webkit' }], { browser: 'chromium' }), { open: found, stale: [] })
})

test('toda exceção diz por quê e quando rever', () => {
  for (const { story, rule, selector, text, why, review } of [...EXCEPTIONS, ...DRAWINGS]) assert.ok(story && (rule || (selector && text)) && why?.length > 30 && review, `${story}: exceção sem explicação`)
})

const STORIES = {
  certa: '<button>Um</button> <button id="open" aria-haspopup="dialog">Abrir</button><div role="dialog" id="box" hidden><button>Dentro</button></div><script>const open = document.querySelector("#open"), box = document.querySelector("#box"); open.onclick = () => { box.hidden = false; box.firstChild.focus() }; onkeydown = (event) => { if (event.key === "Escape") { box.hidden = true; open.focus() } }</script>',
  'foco invisível': '<style>button { outline: none !important }</style><button>Sem contorno</button> <button>Outro</button>',
  'foco fraco': '<style>button:focus-visible { outline: 2px solid #ddd !important }</style><button>Contorno claro</button> <a href="#">Outro</a>',
  'foco encoberto': '<div style="height: 1500px"></div><a href="#">Lá embaixo</a><div style="position: fixed; inset: auto 0 0; height: 80px; background: #fff; z-index: 1"></div>',
  'teclado preso': '<a href="#">Antes</a> <button id="trap">Preso</button> <a href="#">Depois</a><script>document.querySelector("#trap").onkeydown = (event) => { if (event.key === "Tab") event.preventDefault() }</script>',
  'Esc não fecha': '<button id="open">Abrir</button><div role="dialog" id="box" hidden>Janela</div><script>document.querySelector("#open").onclick = () => { document.querySelector("#box").hidden = false }</script>',
  'foco perdido': '<button id="open">Abrir</button><div role="dialog" id="box" hidden><button>Dentro</button></div><script>const box = document.querySelector("#box"); document.querySelector("#open").onclick = () => { box.hidden = false; box.firstChild.focus() }; onkeydown = (event) => { if (event.key === "Escape") box.hidden = true }</script>',
  // Altura em px não acompanha a letra; a linha com reticências e a que já estava cortada não contam
  'texto cortado': '<div style="height: 24px; overflow: hidden; font-size: 1rem">Salvar alterações</div><div style="width: 60px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">Com reticências</div><div style="height: 4px; overflow: hidden">Já cortado</div><button>Um</button>',
  'não cabe em 320 px': '<div style="width: 600px">Largo</div><button>Um</button>',
  movimento: '<style>@keyframes gira { to { rotate: 1turn } } i { display: block; width: 20px; height: 20px; animation: gira .01ms infinite }</style><i></i><button>Um</button>',
  'erro no console': '<button>Um</button><script>setTimeout(() => { throw new Error("quebrou") })</script>',
}
// O Vue não deixa o erro chegar à página: só escreve no console
const QUIET = '<button>Um</button><script>console.error("quebrou")</script>'
const HTML = `<!doctype html><meta name="viewport" content="width=device-width"><style>:focus-visible { outline: 2px solid #000; outline-offset: 2px } [hidden] { display: none } dialog, [role=dialog] { padding: 20px }</style><body class="sb-show-main">`
async function storybook(names) {
  const dir = await mkdtemp(join(tmpdir(), 'uso-'))
  const ids = Object.fromEntries(names.map((name, index) => [`h${index}`, name]))
  await writeFile(join(dir, 'index.json'), JSON.stringify({ entries: Object.fromEntries(Object.keys(ids).map((id) => [id, { id, type: 'story' }])) }))
  const parts = Object.fromEntries(Object.entries(ids).map(([id, name]) => [id, STORIES[name] ?? QUIET]))
  await writeFile(join(dir, 'iframe.html'), `${HTML}<script>document.write(${JSON.stringify(parts).replaceAll('</', '<\\/')}[new URLSearchParams(location.search).get('id')])</script>`)
  return { dir, ids }
}
const run = (dir, ...args) => new Promise((done) => execFile(process.execPath, [join(import.meta.dirname, '../interaction.mjs'), '--dir', dir, ...args], (error, stdout) => done({ code: error?.code ?? 0, stdout })))

test('cada defeito provocado é acusado, e a história certa passa', async () => {
  const { dir, ids } = await storybook(Object.keys(STORIES))
  const report = join(dir, 'uso.json')
  const { code, stdout } = await run(dir, '--report', report)
  assert.equal(code, 1, stdout)
  const found = JSON.parse(await readFile(report, 'utf8'))
  const rules = Object.fromEntries(Object.entries(ids).map(([id, name]) => [name, [...new Set(found.filter((item) => item.id === id).map((item) => item.rule))]]))
  assert.deepEqual(rules, Object.fromEntries(Object.keys(STORIES).map((name) => [name, name === 'certa' ? [] : [name]])))
})

test('tudo certo sai com 0; nada conferido, com 1', async () => {
  const { dir } = await storybook(['certa'])
  assert.equal((await run(dir)).code, 0)
  assert.equal((await run(dir, '--only', 'nao-existe')).code, 1)
})

test('erro só no console também reprova', async () => {
  const { dir } = await storybook(['calado'])
  const { code, stdout } = await run(dir)
  assert.equal(code, 1)
  assert.match(stdout, /erro no console, quebrou/)
})

test('só o texto do desenho pode ficar cortado e o desenho precisa existir', async () => {
  const { story, text } = DRAWINGS.find(({ story }) => story.endsWith('--em-pe'))
  const dir = await mkdtemp(join(tmpdir(), 'desenho-'))
  await writeFile(join(dir, 'index.json'), JSON.stringify({ entries: { [story]: { id: story, type: 'story' } } }))
  const line = (words) => `<p style="margin:0;height:24px;overflow:hidden;font-size:1rem">${words}</p>`
  const check = async (body) => {
    await writeFile(join(dir, 'iframe.html'), HTML + body + '<button>Abrir</button>')
    return run(dir)
  }
  const image = `<div aria-hidden="true" inert>${line(text)}</div>`
  const ok = await check(image)
  assert.equal(ok.code, 0, ok.stdout)
  const cut = await check(image + line(text) + `<div aria-hidden="true" inert>${line('Outro')}</div>`)
  assert.equal(cut.code, 1)
  assert.match(cut.stdout, /texto cortado.*"Dados do perfil", "Outro"/)
  const gone = await check('')
  assert.equal(gone.code, 1)
  assert.match(gone.stdout, /exceção sobrando/)
})
