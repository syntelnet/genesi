// @vitest-environment node
// Cada app com o seu idioma, o seu fuso e a sua lista: dois pedidos no mesmo processo, ou dois apps na mesma página, não se misturam
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { configureDates, formatDate } from '@syntelnet/core/date'
import { MessageThread } from '../src/blocks/message-thread'
import { Calendar } from '../src/components/calendar'
import { Metric } from '../src/blocks/metric'
import { Toaster, toast } from '../src/components/toast'
import { genesi } from '../src/lib/genesi.js'
import { useDates } from '../src/lib/dates.js'

const NIGHT = '2026-12-31T02:00:00Z'
const ENGLISH = { timeZone: 'UTC', messages: { locale: 'en-US' } }
const When = { setup: () => { const { formatDate: format } = useDates(); return () => h('b', format(NIGHT)) } }
const Thread = { render: () => h(MessageThread, { team: 'Suporte', messages: [{ id: 1, body: 'Oi', created_at: NIGHT, author: { name: 'Ana' } }] }) }
const text = (html) => html.replace(/<!--.*?-->/g, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const app = (options, component, props) => createSSRApp({ render: () => h(component, props) }).use(genesi(options))
const draw = async (options, component, props) => text(await renderToString(app(options, component, props)))
const inTurn = async (items, fn) => { const out = []; for (const item of items) out.push(await fn(item)); return out }
afterEach(() => { configureDates({ locale: 'pt-BR', timeZone: 'America/Sao_Paulo' }); vi.useRealTimers() })

describe('no servidor', () => {
  it('o terceiro app não herda o segundo, no contexto, na peça e na função sem contexto', async () => {
    expect(await inTurn([{}, ENGLISH, {}], (options) => draw(options, When))).toEqual(['30/12/2026', '12/31/2026', '30/12/2026'])
    const [a, b, c] = await inTurn([{}, ENGLISH, {}], (options) => draw(options, Thread))
    expect(a).toContain('30/12/2026')
    expect(b).toContain('12/31/2026')
    expect(c).toBe(a)
    expect(formatDate(NIGHT)).toBe('30/12/2026')
  })
  it('instalar os dois apps antes de desenhar o primeiro não muda nada', async () => {
    const apps = [{}, ENGLISH, {}].map((options) => app(options, Thread))
    const [a, b, c] = (await Promise.all(apps.map((one) => renderToString(one)))).map(text)
    expect([a.includes('30/12/2026'), b.includes('12/31/2026'), c.includes('30/12/2026')]).toEqual([true, true, true])
  })
  it('dois pedidos ao mesmo tempo, um parado no meio enquanto o outro termina', async () => {
    let free
    const gate = new Promise((done) => (free = done))
    const Late = { async setup() { await gate; return () => h(When) } }
    const slow = draw({}, Late)
    expect(await draw(ENGLISH, When)).toBe('12/31/2026')
    free()
    expect(await slow).toBe('30/12/2026')
  })
  it('o aviso de um pedido não sai na página de outro', async () => {
    await renderToString(createSSRApp({ setup: () => { toast({ title: 'Segredo da Ana' }); return () => null } }))
    expect(await renderToString(createSSRApp({ render: () => h(Toaster) }))).not.toContain('Segredo')
  })
  it('números no idioma do app', async () => {
    const metric = { label: 'Total', value: 12345 }
    expect((await inTurn([{}, ENGLISH, {}], (options) => draw(options, Metric, metric))).map((html) => html.match(/12[.,]345/)[0])).toEqual(['12.345', '12,345', '12.345'])
  })
})

describe('configuração explícita, fora dos apps', () => {
  it('vale para quem não diz o seu, e não passa por cima de quem diz', async () => {
    configureDates({ timeZone: 'Asia/Tokyo' })
    expect([await draw({}, When), await draw(ENGLISH, When), formatDate(NIGHT)]).toEqual(['31/12/2026', '12/31/2026', '31/12/2026'])
  })
})

describe('virada do dia', () => {
  it.each([['2027-01-01T02:59:59Z', '2026-12-31', '2027-01-01'], ['2027-01-01T03:00:00Z', '2027-01-01', '2027-01-01']])('%s', async (now, brasilia, utc) => {
    vi.useFakeTimers({ now: new Date(now), toFake: ['Date'] })
    const Today = { setup: () => { const dates = useDates(); return () => h('b', dates.todayIso()) } }
    expect(await inTurn([{}, ENGLISH, {}], (options) => draw(options, Today))).toEqual([brasilia, utc, brasilia])
    const marked = async (options) => (await renderToString(app(options, Calendar))).match(/<[^>]*data-today(?:="")?[^>]*>\s*(?:<!--\[-->)?\s*(\d+)/)?.[1]
    expect([await marked({}), await marked(ENGLISH)]).toEqual([brasilia, utc].map((iso) => String(Number(iso.slice(8)))))
  })
})
