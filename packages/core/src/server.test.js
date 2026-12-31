// @vitest-environment node
import { expect, it } from 'vitest'
import { formatDate, formatTime } from './date.js'
import { textLength } from './utils.js'

it('conta o texto do editor sem DOMParser', () => {
  expect(typeof DOMParser).toBe('undefined')
  expect(textLength('<p>Bom dia</p><p>a &amp; b&nbsp;&#231;</p>')).toBe('Bom dia'.length + 'a & b ç'.length)
  expect(textLength('')).toBe(0)
})

it('data e hora no idioma pedido, sem mudar o de mais ninguém', () => {
  expect([formatDate('2026-12-18T13:05:00Z', 'en-US'), formatDate('2026-12-18T13:05:00Z')]).toEqual(['12/18/2026', '18/12/2026'])
  expect(formatTime('2026-12-18T13:05:00Z', 'en-US')).toMatch(/^10:05\sAM$/)
})
