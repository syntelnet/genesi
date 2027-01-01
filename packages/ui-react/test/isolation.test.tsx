// @vitest-environment node
// Cada árvore com o seu idioma, o seu fuso e a sua lista: dois pedidos no mesmo processo, ou dois apps na mesma página, não se misturam
import { Suspense, use, type ReactNode } from 'react'
import { renderToReadableStream, renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { configureDates, formatDate } from '@syntelnet/core/date'
import { MessageThread } from '../src/blocks/message-thread'
import { Calendar } from '../src/components/calendar'
import { Metric } from '../src/blocks/metric'
import { Toaster, toast } from '../src/components/toast'
import { GenesiProvider, type GenesiOptions } from '../src/lib/genesi'
import { useDates } from '../src/lib/dates'

const NIGHT = '2026-12-31T02:00:00Z'
const ENGLISH: GenesiOptions = { timeZone: 'UTC', messages: { locale: 'en-US' } }
const When = () => <b>{useDates().formatDate(NIGHT)}</b>
const Thread = () => <MessageThread team="Suporte" messages={[{ id: 1, body: 'Oi', created_at: NIGHT, author: { name: 'Ana' } }]} />
const text = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const draw = (options: GenesiOptions, children: ReactNode) => text(renderToString(<GenesiProvider {...options}>{children}</GenesiProvider>))
afterEach(() => { configureDates({ locale: 'pt-BR', timeZone: 'America/Sao_Paulo' }); vi.useRealTimers() })

describe('no servidor', () => {
  it('a terceira árvore não herda a segunda, no contexto, na peça e na função sem contexto', () => {
    expect([{}, ENGLISH, {}].map((options) => draw(options, <When />))).toEqual(['30/12/2026', '12/31/2026', '30/12/2026'])
    const [a, b, c] = [{}, ENGLISH, {}].map((options) => draw(options, <Thread />))
    expect(a).toContain('30/12/2026')
    expect(b).toContain('12/31/2026')
    expect(c).toBe(a)
    expect(formatDate(NIGHT)).toBe('30/12/2026')
  })
  it('irmãs e aninhadas: cada uma com a sua, e quem não diz o fuso segue o de fora', () => {
    const html = text(renderToString(<>
      <GenesiProvider {...ENGLISH}><When /><GenesiProvider timeZone="Asia/Tokyo"><When /></GenesiProvider><GenesiProvider messages={{ locale: 'de-DE' }}><When /></GenesiProvider><When /></GenesiProvider>
      <GenesiProvider><When /></GenesiProvider>
    </>))
    expect(html).toBe('12/31/2026 31/12/2026 31.12.2026 12/31/2026 30/12/2026')
  })
  it('dois pedidos ao mesmo tempo, um parado no meio enquanto o outro termina', async () => {
    let free = () => {}
    const gate = new Promise<void>((done) => (free = done))
    const Late = () => { use(gate); return <When /> }
    const request = async (options: GenesiOptions, children: ReactNode) => {
      const stream = await renderToReadableStream(<GenesiProvider {...options}><Suspense fallback="…">{children}</Suspense></GenesiProvider>)
      return new Response(stream).text()
    }
    const slow = request({}, <Late />)
    expect(await request(ENGLISH, <When />)).toContain('12/31/2026')
    free()
    expect(await slow).toContain('30/12/2026')
  })
  it('o aviso de um pedido não sai na página de outro', () => {
    const Warns = () => { toast({ title: 'Segredo da Ana' }); return null }
    renderToString(<Warns />)
    expect(renderToString(<Toaster />)).not.toContain('Segredo')
  })
  it('números no idioma da árvore', () => {
    expect([{}, ENGLISH, {}].map((options) => draw(options, <Metric label="Total" value={12345} />).includes('12.345'))).toEqual([true, false, true])
    expect(draw(ENGLISH, <Metric label="Total" value={12345} />)).toContain('12,345')
  })
})

describe('configuração explícita, fora das árvores', () => {
  it('vale para quem não diz o seu, e não passa por cima de quem diz', () => {
    configureDates({ timeZone: 'Asia/Tokyo' })
    expect([draw({}, <When />), draw(ENGLISH, <When />), formatDate(NIGHT)]).toEqual(['31/12/2026', '12/31/2026', '31/12/2026'])
  })
})

describe('virada do dia', () => {
  it.each([['2027-01-01T02:59:59Z', '2026-12-31', '2027-01-01'], ['2027-01-01T03:00:00Z', '2027-01-01', '2027-01-01']])('%s', (now, brasilia, utc) => {
    vi.useFakeTimers({ now: new Date(now) })
    const Today = () => <b>{useDates().todayIso()}</b>
    expect([draw({}, <Today />), draw(ENGLISH, <Today />), draw({}, <Today />)]).toEqual([brasilia, utc, brasilia])
    const marked = (options: GenesiOptions) => renderToString(<GenesiProvider {...options}><Calendar /></GenesiProvider>).match(/<[^>]*data-today="[^>]*>(\d+)/)?.[1]
    expect([marked({}), marked(ENGLISH)]).toEqual([brasilia, utc].map((iso) => String(Number(iso.slice(8)))))
  })
})
