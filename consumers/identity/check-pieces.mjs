// A página de peças (?pecas): a receita padrão, a que soma, a que substitui e uma composição de fora. Confere o que nenhuma
// identidade pode perder (nome, rótulo, foco) e quem vence quando duas classes disputam. Cada conferência também é
// feita com um defeito plantado, e precisa acusá-lo. Usado por check.mjs
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { differences } from '../../tools/lib.mjs'

const NAMES = ['neutral', 'norte', 'sul']
const FIELD = { invalid: false, disabled: false, description: '' }
/** Todo controle da página, na ordem: papel, nome e o que o leitor de tela ouve junto. O mesmo nas três identidades e nos dois adaptadores */
const PIECES = [
  ...['Confirmar', 'Voltar', 'Resolver', 'Encaminhar', 'Reabrir', 'Duplicar', 'Ignorar', 'Excluir', 'Ver detalhes', 'Pequeno', 'Grande', 'Com ícone', 'Buscar'].map((name) => ['button', name, FIELD]),
  ...['Enviando', 'Arquivar'].map((name) => ['button', name, { ...FIELD, disabled: true }]),
  ['textbox', 'Nome', { ...FIELD, description: 'Nome e sobrenome, sem abreviar.' }],
  ['textbox', 'E-mail', { ...FIELD, invalid: true, description: 'Informe um e-mail.' }],
  ['textbox', 'Observação (opcional)', { ...FIELD, description: '4/40 caracteres' }],
  ['textbox', 'Código', { ...FIELD, disabled: true }],
  ['textbox', 'Instruções', FIELD],
  ['checkbox', 'Avisar por e-mail', { ...FIELD, checked: 'false' }],
  ['checkbox', 'Receber o resumo', { ...FIELD, checked: 'true' }],
  ['checkbox', 'Todas as remessas', { ...FIELD, checked: 'mixed' }],
  ['checkbox', 'Li as condições', { invalid: true, disabled: false, description: 'Marque para continuar.', checked: 'false' }],
  ['checkbox', 'Seguro incluído', { ...FIELD, disabled: true, checked: 'true' }],
  ['radiogroup', '', FIELD],
  ['radio', 'Aéreo', { ...FIELD, description: 'Chega em um dia.', checked: 'true' }],
  ['radio', 'Terrestre, com parada para conferência', { ...FIELD, description: 'De três a cinco dias. Volumes acima de trinta quilos seguem separados, com outro código.', checked: 'false' }],
  ['radio', 'Retirada', { ...FIELD, disabled: true, checked: 'false' }],
  ['radiogroup', '', { ...FIELD, invalid: true, description: 'Escolha um turno.' }],
  ...['Manhã', 'Tarde'].map((name) => ['radio', name, { ...FIELD, checked: 'false' }]),
  ['switch', 'Aceitar pedidos', { ...FIELD, checked: 'true' }],
  ['switch', 'Modo de teste', { ...FIELD, disabled: true, checked: 'false' }],
  ...['background', 'layer', 'card'].flatMap((tone) => ['solid', 'frosted'].map((material) => ['textbox', `Campo em ${tone} ${material}`, FIELD])),
  ['button', 'Largo', FIELD], ['textbox', 'Campo largo', FIELD], ['textbox', 'Campo largo com ícone', FIELD],
  ['checkbox', 'Caixa grande', { ...FIELD, checked: 'false' }],
]
/** Num grupo de opções, o Tab para uma vez: na escolhida ou, sem escolha, na primeira. O botão em espera não age, mas continua na volta do Tab */
const STOPS = PIECES.filter(([role, name, { disabled }]) => (!disabled || name === 'Enviando') && role !== 'radiogroup' && (role !== 'radio' || ['Aéreo', 'Manhã'].includes(name))).length
const APPROVAL = [['searchbox', 'Buscar remessa', FIELD], ['textbox', 'Motivo', { ...FIELD, description: 'Quem recebe vê este texto. 0/40 caracteres' }], ['button', 'Aprovar', FIELD]]
/** Nome que não aparece na tela: só ícone, e campo sem rótulo de propósito */
const UNSEEN = /^(?:Buscar|Buscar remessa|Campo .*|Caixa grande)$/

const open = async (page, url, { mode = 'light', sabotage } = {}) => {
  await page.goto(`${url}/?pecas&modo=${mode}`)
  await page.locator('[data-t=sem-escopo]').waitFor()
  // Mede-se o fim, não o meio: até com movimento reduzido sobra uma transição de um quadro
  await page.addStyleTag({ content: '*, ::before, ::after { transition: none !important; }' })
  await sabotage?.(page)
}
const style = (css) => (page) => page.addStyleTag({ content: css })
/** Tira uma regra do CSS da página, como se o Tailwind não tivesse achado a classe */
const drop = (selector) => (page) => page.evaluate((wanted) => {
  const clean = (list) => [...list.cssRules].map((rule, at) => [rule, at]).reverse().forEach(([rule, at]) => (rule.selectorText === wanted ? list.deleteRule(at) : rule.cssRules?.length && clean(rule)))
  ;[...document.styleSheets].forEach(clean)
}, selector)

/** O que o navegador entrega ao leitor de tela, e não o que o código diz */
async function names(page, url, sabotage) {
  await open(page, url, { sabotage })
  const problems = []
  const client = await page.context().newCDPSession(page)
  const { root } = await client.send('DOM.getDocument')
  for (const name of [...NAMES, 'sem-escopo']) {
    const { nodeIds } = await client.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: `[data-t=${name}] :is(button, input, textarea, [role=radiogroup])` })
    const found = []
    for (const nodeId of nodeIds) {
      const { nodes: [node] } = await client.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false })
      if (node.ignored) continue
      const property = (key) => node.properties?.find((item) => item.name === key)?.value.value
      // O erro das opções é do grupo. O Ark o repete em cada uma, e o reka-ui não: a diferença não muda o que se ouve ao entrar no grupo
      const role = node.role.value
      found.push([role, node.name?.value ?? '', { ...(property('checked') && { checked: property('checked') }), invalid: role !== 'radio' && property('invalid') === 'true', disabled: property('disabled') === true, description: (node.description?.value ?? '').replace(/\s+/g, ' ').trim() }])
    }
    problems.push(...differences([...PIECES, ...(name === 'sem-escopo' ? [] : APPROVAL)], found, name))
    // Rótulo à vista: o texto do nome está na página, com tamanho, e tocar nele leva ao controle
    problems.push(...await page.locator(`[data-t=${name}]`).evaluate((scope, { fields, name }) => fields.flatMap((field) => {
      const label = [...scope.querySelectorAll('label')].find((item) => item.textContent.replace(/\s+/g, ' ').trim() === field)
      const box = label?.getBoundingClientRect()
      return !label ? [`${name}: falta o rótulo "${field}"`] : !label.control ? [`${name}: o rótulo "${field}" não leva a nenhum controle`] : box.width < 8 || box.height < 8 || getComputedStyle(label).visibility !== 'visible' || Number(getComputedStyle(label).opacity) < 0.5 ? [`${name}: o rótulo "${field}" não se vê`] : []
    }), { name, fields: [...PIECES, ...(name === 'sem-escopo' ? [] : APPROVAL)].filter(([role, label]) => !['button', 'radio', 'radiogroup'].includes(role) && !UNSEEN.test(label)).map(([, label]) => label) }))
  }
  await client.detach()
  return problems
}

/** Só o teclado: em cada parada, algo muda em volta do controle, com 2 px e contraste de 3:1 com o fundo em que está */
async function focus(page, url, sabotage, { modes = ['light', 'dark'] } = {}) {
  const problems = []
  for (const mode of modes) {
    await open(page, url, { mode, sabotage })
    await page.evaluate(() => {
      const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
      const rgba = (color) => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = '#000'; canvas.fillStyle = color; canvas.fillRect(0, 0, 1, 1); const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255] }
      const over = (top, under) => top.slice(0, 3).map((value, at) => value * top[3] + under[at] * (1 - top[3]))
      const behind = (element) => { const list = []; for (let at = element; at; at = at.parentElement) { const color = rgba(getComputedStyle(at).backgroundColor); list.push(color); if (color[3] > 0.99) break } return list.reduceRight((under, color) => over(color, under), [255, 255, 255]) }
      const light = (color) => { const [r, g, b] = color.map((value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
      const contrast = (a, b) => { const [high, low] = [light(a), light(b)].sort((x, y) => y - x); return (high + 0.05) / (low + 0.05) }
      window.__focusRing = (element) => {
        const css = getComputedStyle(element)
        const width = parseFloat(css.outlineWidth)
        const under = behind(parseFloat(css.outlineOffset) < 0 ? element : element.parentElement)
        return css.outlineStyle === 'none' || width < 2 ? 'sem contorno' : contrast(over(rgba(css.outlineColor), under), under) < 3 ? `contorno com contraste ${contrast(over(rgba(css.outlineColor), under), under).toFixed(2)}` : null
      }
    })
    const seen = {}
    const groups = new Set()
    for (let step = 0; step < 200; step++) {
      await page.keyboard.press('Tab')
      const at = await page.evaluate(() => {
        const element = document.activeElement
        if (!element || element === document.body) return null
        const scope = element.closest('[data-t]').dataset.t
        // A caixa de seleção do React põe o foco num input escondido, e o contorno na caixa em volta dele
        // Numa opção, a identidade escolhe: contorno no círculo ou no cartão inteiro. Basta um
        const shown = element.getBoundingClientRect().width <= 1 ? element.parentElement : element
        const marked = [element, shown, shown.closest('label')].filter(Boolean).flatMap((node) => [node, ...node.querySelectorAll('[data-focus-visible]')])
        const rings = [shown, ...marked.filter((node) => node !== element && node.hasAttribute('data-focus-visible'))].map(window.__focusRing)
        const cited = (element.getAttribute('aria-labelledby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent).join(' ').trim()
        return [scope, element.getAttribute('aria-label') || cited || element.labels?.[0]?.textContent || element.textContent.trim(), rings.includes(null) ? null : rings[0], element.type === 'radio' && element.name, element.matches('textarea, input:not([type=checkbox], [type=radio])') && /[1-9]\d*px/.test(getComputedStyle(element).boxShadow)]
      })
      if (!at) break
      // Exceção: num grupo sem escolha, o React renomeia o campo ao redesenhar, e o Chromium para em cada opção. Conta-se o grupo uma vez
      if (!at[3] || !groups.has(at[3])) seen[at[0]] = (seen[at[0]] ?? 0) + 1
      if (at[3]) groups.add(at[3])
      if (at[2]) problems.push(`${at[0]} ${mode}: "${at[1]}" ${at[2]}`)
      // O @tailwindcss/forms põe um anel azul em todo campo com foco. Nenhuma das três receitas pede um
      if (at[4]) problems.push(`${at[0]} ${mode}: "${at[1]}" com um anel que a receita não pediu`)
    }
    const stops = STOPS
    problems.push(...differences({ neutral: stops + 3, norte: stops + 3, sul: stops + 3, 'sem-escopo': stops }, seen, `paradas do Tab, ${mode}`))
  }
  return problems
}

/** Quem vence: a classe do uso, depois a receita da identidade, depois a padrão. E o que a padrão manteve onde ninguém mexeu */
async function precedence(page, url, sabotage) {
  await open(page, url, { sabotage })
  const read = (selector, properties) => page.locator(selector).first().evaluate((element, list) => list.map((name) => getComputedStyle(element).getPropertyValue(name)), properties)
  const found = {}
  for (const name of NAMES) {
    const at = (part) => `[data-t=${name}] [data-part=${part}]`
    found[name] = {
      'uso, botão': await read(`${at('instance')} button`, ['padding-left', 'padding-right']),
      'uso, campo': await read(`${at('instance')} input >> nth=0`, ['padding-left', 'padding-right', 'width']),
      'uso, campo com ícone': await read(`${at('instance')} input >> nth=1`, ['padding-left', 'padding-right']),
      'uso, caixa': await read(`${at('instance')} > :nth-last-child(2)`, ['width', 'height']),
      'uso, superfície': [...await read(`${at('instance')} > :last-child`, ['padding-left', 'border-top-left-radius']), await page.locator(`${at('instance')} > :last-child`).evaluate((element) => !/[1-9]\d*px/.test(getComputedStyle(element).boxShadow))],
      botão: await read(`${at('button')} [data-variant=default]`, ['padding-left', 'border-top-left-radius', 'min-height']),
      'pequeno, normal e grande em ordem': await page.locator(at('button')).evaluate((group) => { const [small, normal, large] = ['Pequeno', 'Confirmar', 'Grande'].map((text) => [...group.children].find((item) => item.textContent === text).offsetHeight); return small < normal && normal < large }),
      superfície: await page.locator(`${at('surface')} [data-surface=card-solid]`).evaluate((element) => { const css = getComputedStyle(element); return [css.borderTopLeftRadius, /[1-9]\d*px/.test(css.boxShadow), css.borderTopWidth] }),
      'camada em vidro': await page.locator(`${at('surface')} [data-surface=layer-solid]`).evaluate((element) => getComputedStyle(element).backdropFilter !== 'none'),
    }
  }
  const usage = { 'uso, botão': ['40px', '40px'], 'uso, campo': ['40px', '40px', '256px'], 'uso, campo com ícone': ['40px', '40px'], 'uso, caixa': ['32px', '32px'], 'uso, superfície': ['40px', '0px', true], 'pequeno, normal e grande em ordem': true }
  return differences({
    neutral: { ...usage, botão: ['16px', '0px', 'auto'], superfície: ['0px', false, '1px'], 'camada em vidro': false },
    norte: { ...usage, botão: ['12px', '0px', 'auto'], superfície: ['0px', false, '1px'], 'camada em vidro': false },
    sul: { ...usage, botão: ['24px', '999px', '48px'], superfície: ['24px', true, '1px'], 'camada em vidro': true },
  }, found)
}

/** O ícone muda de lado, e o texto nunca passa por baixo dele */
async function icons(page, url, sabotage) {
  await open(page, url, { sabotage })
  const problems = []
  for (const name of NAMES) {
    const found = await page.locator(`[data-t=${name}] [data-part=field] svg + input, [data-t=${name}] [data-part=approval] svg + input`).evaluateAll((inputs) => inputs.map((input) => {
      const [box, icon, css] = [input.getBoundingClientRect(), input.previousElementSibling.getBoundingClientRect(), getComputedStyle(input)]
      const text = { left: box.left + parseFloat(css.borderLeftWidth) + parseFloat(css.paddingLeft), right: box.right - parseFloat(css.borderRightWidth) - parseFloat(css.paddingRight) }
      return [icon.left > (box.left + box.right) / 2 ? 'direita' : 'esquerda', icon.right <= text.left || icon.left >= text.right, icon.top >= box.top && icon.bottom <= box.bottom && icon.width > 8]
    }))
    problems.push(...differences(Array(2).fill([name === 'sul' ? 'direita' : 'esquerda', true, true]), found, `${name}, ícone do campo (lado, fora do texto, dentro do campo)`))
  }
  return problems
}

/** A composição de fora: ordem própria, erro lido e com foco, e a espera no lugar do ícone, sem o botão mudar de tamanho */
async function approval(page, url, sabotage) {
  const problems = []
  for (const name of NAMES) {
    await open(page, url, { sabotage })
    const form = page.locator(`[data-t=${name}] [data-part=approval]`)
    const input = form.locator('[name=reason]')
    const button = form.getByRole('button', { name: 'Aprovar' })
    const read = () => button.evaluate((element) => { const icon = element.querySelector('svg').getBoundingClientRect(); const box = element.getBoundingClientRect(); return { width: Math.round(box.width), icon: Math.round(icon.left + icon.width / 2 - box.left), last: element.lastElementChild.tagName, off: [element.disabled, element.getAttribute('aria-disabled')], busy: element.getAttribute('aria-busy') } })
    const top = async (locator) => (await locator.boundingBox()).y
    const found = {}
    await button.click()
    found.error = await input.evaluate((element) => [element === document.activeElement, element.getAttribute('aria-invalid'), element.getAttribute('aria-describedby').split(' ').map((id) => document.getElementById(id)?.textContent.trim())])
    found.order = [await top(form.getByText('Quem recebe')) < await top(input), await top(input) < await top(form.getByText('Motivo', { exact: true })), await top(form.getByText('Motivo', { exact: true })) < await top(form.getByText('Diga o motivo.'))]
    await input.fill('Conferida')
    const ready = await read()
    await page.evaluate(() => { window.__server = {} })
    await button.click()
    await page.waitForFunction(() => window.__server.reply)
    const { off, busy, ...waiting } = await read()
    found.waiting = [off, busy, waiting.width - ready.width, waiting.icon - ready.icon]
    await page.evaluate(() => window.__server.reply())
    await form.getByText('Remessa aprovada.').waitFor()
    found.after = [await button.isDisabled(), ready.last]
    problems.push(...differences({ error: [true, 'true', ['Diga o motivo.', 'Quem recebe vê este texto.', '0/40 caracteres']], order: [true, true, true], waiting: [[false, 'true'], 'true', 0, 0], after: [false, 'svg'] }, found, name))
  }
  return problems
}

/** Cada estado do contrato se escreve do mesmo jeito nos dois adaptadores, e a identidade muda a forma por ele */
async function states(page, url, sabotage, { dir }) {
  const { STATES } = await import(pathToFileURL(join(dir, 'node_modules/@genesi/recipes/src/check.js')))
  await open(page, url, { sabotage })
  const problems = []
  const label = (locator) => locator.evaluateAll((list) => list.map((element) => element.textContent.trim() || element.labels?.[0]?.textContent.trim()))
  for (const name of NAMES) {
    const scope = page.locator(`[data-t=${name}]`)
    const button = scope.getByRole('button', { name: 'Voltar' })
    const color = () => button.evaluate((element) => getComputedStyle(element).backgroundColor)
    await page.mouse.move(0, 0)
    const rest = await color()
    await button.hover()
    const border = (text) => scope.getByRole('textbox', { name: text, exact: true }).evaluate((element) => { const css = getComputedStyle(element); return `${css.outlineStyle} ${css.outlineColor} ${css.borderBottomColor}` })
    problems.push(...differences({ disabled: ['Arquivar', 'Código'], busy: ['Enviando'], invalid: ['E-mail'], hover: true, error: true }, {
      disabled: await label(scope.locator(`:is(button, input):not(${CHOICE})${STATES.disabled}`)), busy: await label(scope.locator(`button${STATES.busy}`)), invalid: await label(scope.locator(`input:not(${CHOICE})${STATES.invalid}`)),
      hover: (await color()) !== rest && await button.evaluate((element, selector) => element.matches(selector), STATES.hover), error: (await border('Nome')) !== (await border('E-mail')),
    }, name))
  }
  return problems
}

/** Caixa, opção e chave: os estados chegam por atributo, iguais nos dois adaptadores; teclado, ponteiro e rótulo funcionam em qualquer forma */
const CHOICE = '[role=checkbox], [role=radio], [role=switch], [type=checkbox], [type=radio]'
// Antes da reka-ui 2.12, a seta solta no mesmo instante move o foco e não escolhe (distribution/RELEASE.md). Um dedo leva bem mais que isto
const HELD = process.argv.includes('--minimum') ? { delay: 50 } : {}
async function choices(page, url, sabotage, { dir }) {
  const { MARKS } = await import(pathToFileURL(join(dir, 'node_modules/@genesi/recipes/src/check.js')))
  const problems = []
  await open(page, url, { sabotage })
  for (const name of [...NAMES, 'sem-escopo']) {
    const scope = page.locator(`[data-t=${name}] [data-part=choice]`)
    // Quem mostra o estado: o próprio controle no Vue, a caixa em volta do campo escondido no React. E, na opção, o rótulo inteiro
    const marks = () => scope.evaluate((group, marks) => {
      const states = (node) => Object.keys(marks).filter((state) => state !== 'hover' && node.matches(marks[state])).join(' ')
      const controls = [...group.querySelectorAll(':is([role=checkbox], [role=switch], [role=radio]):not(input), label:has(> input:is([type=checkbox], [role=switch])), label > div:has(~ input[type=radio])')]
      const options = [...group.querySelectorAll('[role=radiogroup] > label')]
      return { controls: controls.map(states), options: options.map(states) }
    }, MARKS)
    const radio = (text) => scope.getByRole('radio', { name: text })
    const box = (text) => scope.getByRole('checkbox', { name: text })
    const key = scope.getByRole('switch', { name: 'Aceitar pedidos' })
    const chosen = async () => [await radio('Aéreo').isChecked(), await radio('Terrestre').isChecked()]
    const start = await marks()
    const glyphs = await scope.locator('svg:visible').evaluateAll((list) => list.map((svg) => svg.getAttribute('class').match(/lucide-(check|minus)/)?.[1]).filter(Boolean))
    const found = { start, glyphs }
    await scope.getByText('Receber o resumo').click()
    found.label = await box('Receber o resumo').isChecked()
    await box('Todas as remessas').press('Space')
    found.mixed = await box('Todas as remessas').evaluate((element) => element.getAttribute('aria-checked') ?? String(element.indeterminate ? 'mixed' : element.checked))
    // As setas pulam a desabilitada e dão a volta
    await radio('Aéreo').focus()
    await page.keyboard.press('ArrowDown', HELD)
    await page.waitForTimeout(30)
    found.down = await chosen()
    found.focus = (await marks()).options.map((states) => states.includes('focus'))
    await page.keyboard.press('ArrowDown', HELD)
    await page.waitForTimeout(30)
    found.round = await chosen()
    // A descrição também é área de clique, e o ponteiro não acende o foco de teclado
    await scope.getByText('De três a cinco dias.').click()
    found.note = [await chosen(), (await marks()).options.some((states) => states.includes('focus'))]
    await scope.getByText('Retirada').click({ force: true })
    found.off = [await radio('Retirada').isChecked(), await radio('Terrestre').isChecked()]
    await key.press('Space')
    found.switch = await key.isChecked()
    const at = async (locator) => locator.evaluate((element) => { const { left, width } = element.getBoundingClientRect(); return left + width / 2 })
    const item = scope.locator('[role=radiogroup] > label').first()
    found.side = (await at(item.locator(':scope > :first-child'))) < (await at(item.getByText('Aéreo'))) ? 'esquerda' : 'direita'
    const [one, two] = ['unchecked', 'checked']
    problems.push(...differences({
      start: { controls: [two, 'indeterminate', `invalid ${one}`, `disabled ${two}`, two, one, `disabled ${one}`, `invalid ${one}`, `invalid ${one}`, two, `disabled ${one}`], options: [two, one, `disabled ${one}`, `invalid ${one}`, `invalid ${one}`] },
      glyphs: ['check', 'minus', 'check'], label: false, mixed: 'true', down: [false, true], focus: [false, true, false, false, false], round: [true, false], note: [[false, true], false], off: [false, true], switch: false,
      side: name === 'sul' ? 'direita' : 'esquerda',
    }, found, name))
  }
  return problems
}

/** Toda classe que uma receita pode pôr na página tem CSS no arquivo de produção: as do pacote instalado e as da identidade */
async function classes(page, url, sabotage, { dir }) {
  const load = (path) => import(pathToFileURL(join(dir, path)))
  const [{ classesOf }, { structure }, { norte }, { sul }] = await Promise.all([load('node_modules/@genesi/recipes/src/check.js'), load('node_modules/@genesi/recipes/src/recipes.js'), load('src/norte.js'), load('src/sul.js')])
  const parts = Object.entries(structure).flatMap(([piece, list]) => Object.entries(list).map(([part, value]) => ({ piece, part: `${part} (estrutura)`, classes: typeof value === 'function' ? `${value()} ${value({ body: true })}` : value })))
  const wanted = [undefined, norte, sul].flatMap((identity) => classesOf(identity).map((item) => ({ ...item, piece: `${identity?.name ?? 'padrão'} ${item.piece}` }))).concat(parts)
  await open(page, url, { sabotage })
  const known = new Set(await page.evaluate(() => {
    const deep = (rule) => [...(rule.selectorText ? [rule.selectorText] : []), ...[...(rule.cssRules ?? [])].flatMap(deep)]
    const names = [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules].flatMap(deep)).flatMap((selector) => selector.match(/\.(?:\\[0-9a-f]{1,6}\s?|\\.|[\w-]|[^\x00-\x7f])+/gi) ?? [])
    return [...new Set(names)].map((name) => name.slice(1).replace(/\\([0-9a-f]{1,6})\s?|\\(.)/gi, (_, code, char) => (code ? String.fromCodePoint(parseInt(code, 16)) : char)))
  }))
  const missing = new Map(wanted.flatMap(({ piece, part, classes }) => classes.split(/\s+/).filter((name) => name && !known.has(name)).map((name) => [name, `${piece}.${part}: a classe ${name} não tem CSS`])))
  return [...(known.size < 200 ? [`só ${known.size} classes lidas do CSS`] : []), ...missing.values()]
}

/** Regras automáticas, com cada identidade nos dois temas */
async function rules(page, url, sabotage, { axe }) {
  const problems = []
  for (const mode of ['light', 'dark']) {
    await open(page, url, { mode, sabotage })
    await page.addScriptTag({ path: axe })
    for (const name of NAMES) {
      const { violations } = await page.evaluate((selector) => window.axe.run(selector, { rules: { region: { enabled: false }, 'landmark-unique': { enabled: false } } }), `[data-t=${name}]`)
      problems.push(...violations.flatMap((item) => item.nodes.map((node) => `${name} ${mode}: ${item.id} em ${node.html.slice(0, 90)}`)))
    }
  }
  return problems
}

const SCENES = { 'nome e rótulo de cada controle': names, 'foco visível em cada controle': focus, 'precedência entre padrão, identidade e uso': precedence, 'ícone do campo': icons, 'composição de fora': approval, 'estados do contrato': states, 'caixa, opção e chave': choices, 'classe de receita com CSS': classes, 'regras de acessibilidade': rules }

/** O defeito plantado em cada conferência, e o que ela precisa dizer */
const SABOTAGE = {
  'foco retirado por uma identidade': [focus, style('.sul-button:focus-visible { outline: none !important; }'), /^sul light: "Confirmar" sem contorno/],
  'foco sem contraste': [focus, style("[data-t='norte'] input { outline-color: rgb(var(--layer)) !important; }"), /^norte light: "Nome" contorno com contraste 1\./],
  'anel do plugin de formulários': [focus, drop('.field-focus:focus'), /^sul light: "Nome" com um anel/],
  'rótulo desligado do controle': [names, (page) => page.evaluate(() => document.querySelectorAll("[data-t='sul'] label").forEach((label) => label.removeAttribute('for'))), /^sul: o rótulo "Nome" não leva a nenhum controle/],
  'nome perdido no botão de ícone': [names, (page) => page.evaluate(() => document.querySelector("[data-t='norte'] button[aria-label]").removeAttribute('aria-label')), /^norte\.12\.1: "Buscar" → ""/],
  'rótulo escondido': [names, style("[data-t='sul'] .sul-label { opacity: 0; }"), /^sul: o rótulo "Nome" não se vê/],
  'CSS da identidade fora da camada': [precedence, style('.sul-button { padding: 0 1.5rem; }'), /^sul\.uso, botão\.0: "40px" → "24px"/],
  'identidade que não substitui a padrão': [precedence, style("[data-t='sul'] .sul-surface--raised { box-shadow: none; }"), /^sul\.superfície\.1: true → false/],
  'texto por baixo do ícone': [icons, style('.sul-input--icon { padding-right: 1rem !important; }'), /^sul, ícone do campo.*\.0\.1: true → false/],
  'espera fora do lugar': [approval, style('[aria-busy] svg { order: -1; }'), /^neutral\.waiting\.3/],
  'foco retirado do cartão da opção': [focus, style('.sul-option[data-focus-visible] { outline: none !important; }'), /^sul light: "Aéreo" sem contorno/],
  'opção que não mostra o estado': [choices, (page) => page.evaluate(() => document.querySelectorAll("[data-t='sul'] [role=radiogroup] > label").forEach((label) => label.removeAttribute('data-state'))), /^sul\.start\.options\.0: "checked" → ""/],
  'parcial com o sinal de marcado': [choices, style("[data-t='norte'] .lucide-minus { display: none; }"), /^norte\.glyphs/],
  'classe do pacote sem CSS': [classes, drop('.h-control'), /a classe h-control não tem CSS/],
  'classe da identidade sem CSS': [classes, drop('.sul-surface--raised'), /^sul surface\.root: a classe sul-surface--raised não tem CSS/],
}

/** As cenas de check.mjs para esta página. context: { dir, axe } */
export const pieces = (url, context) => ({
  ...Object.fromEntries(Object.entries(SCENES).map(([title, scene]) => [`peças: ${title}`, (page) => scene(page, url, undefined, context)])),
  ...Object.fromEntries(Object.entries(SABOTAGE).map(([title, [scene, sabotage, expected]]) => [`acusa: ${title}`, async (page) => {
    const found = await scene(page, url, sabotage, { ...context, modes: ['light'] })
    return found.some((line) => expected.test(line)) ? [] : [`não acusou; saiu: ${found.slice(0, 4).join(' | ') || 'nada'}`]
  }])),
})
