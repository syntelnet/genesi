// @vitest-environment node
import { expect, it, vi } from 'vitest'
import { LOCALE, TIME_ZONE, createDates, formatDate, formatTime, todayIso } from './date.js'
import { formatBytes, textLength } from './utils.js'

it('conta o texto do editor sem DOMParser', () => {
  expect(typeof DOMParser).toBe('undefined')
  expect(textLength('<p>Bom dia</p><p>a &amp; b&nbsp;&#231;</p>')).toBe('Bom dia'.length + 'a & b ç'.length)
  expect(textLength('')).toBe(0)
})

it('data e hora no idioma pedido, sem mudar o de mais ninguém', () => {
  expect([formatDate('2026-12-18T13:05:00Z', 'en-US'), formatDate('2026-12-18T13:05:00Z')]).toEqual(['12/18/2026', '18/12/2026'])
  expect(formatTime('2026-12-18T13:05:00Z', 'en-US')).toMatch(/^10:05\sAM$/)
})

it('createDates: o idioma e o fuso pedidos, sem tocar no padrão nem no de outro', () => {
  const night = '2026-12-31T02:00:00Z'
  const [home, away] = [createDates(), createDates({ locale: 'en-US', timeZone: 'UTC' })]
  expect([home.formatDate(night), away.formatDate(night), home.formatDate(night), formatDate(night)]).toEqual(['30/12/2026', '12/31/2026', '30/12/2026', '30/12/2026'])
  expect([away.formatTime(night), away.formatDay('2027-03-05'), away.parseDay('03/05/2027'), away.maskDay('3/5/2027'), away.dayPlaceholder({ day: 'dd', month: 'mm', year: 'yyyy' })]).toEqual([expect.stringMatching(/^02:00\sAM$/), '03/05/2027', '2027-03-05', '03/05/2027', 'mm/dd/yyyy'])
  expect([LOCALE, TIME_ZONE]).toEqual(['pt-BR', 'America/Sao_Paulo'])
})

it.each([['2027-01-01T02:59:59Z', ['2026-12-31', '2027-01-01', '2027-01-01']], ['2027-01-01T10:00:00Z', ['2027-01-01', '2027-01-01', '2027-01-02']]])('o dia de hoje em %s depende do fuso', (now, days) => {
  vi.useFakeTimers({ now: new Date(now) })
  expect([todayIso(), todayIso('UTC'), todayIso('Pacific/Kiritimati')]).toEqual(days)
  vi.useRealTimers()
})

it('tamanho de arquivo no idioma pedido', () => expect([formatBytes(1_572_864), formatBytes(1_572_864, 'en-US')]).toEqual(['1,5 MB', '1.5 MB']))
