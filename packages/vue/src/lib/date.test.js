import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { configureDates, dayPattern, dayPlaceholder, formatDate, formatDay, maskDay, parseDay } from '@genesi/core/date'
import { useDates } from './dates.js'
import { genesi } from './genesi.js'
import { configureMessages } from './messages.js'
import { DatePicker } from '../components/date-picker'

afterEach(() => {
  configureMessages({})
  configureDates({ locale: 'pt-BR', timeZone: 'America/Sao_Paulo' })
})

describe('data pelo idioma', () => {
  it('ordem e separador vêm do idioma', () => {
    expect(dayPattern('pt-BR')).toEqual({ order: ['day', 'month', 'year'], separator: '/' })
    expect(dayPattern('en-US')).toEqual({ order: ['month', 'day', 'year'], separator: '/' })
    expect(dayPattern('de-DE')).toEqual({ order: ['day', 'month', 'year'], separator: '.' })
    expect(dayPattern('ja-JP')).toEqual({ order: ['year', 'month', 'day'], separator: '/' })
  })

  it('mostra e lê a data no formato do idioma, sem mudar o valor do servidor', () => {
    for (const [locale, text] of [['pt-BR', '05/03/2027'], ['en-US', '03/05/2027'], ['de-DE', '05.03.2027'], ['ja-JP', '2027/03/05'], ['en-CA', '2027-03-05']]) {
      expect(formatDay('2027-03-05', locale)).toBe(text)
      expect(parseDay(text, locale)).toBe('2027-03-05')
    }
  })

  it('formata enquanto se digita, completando o zero antes do separador', () => {
    expect(maskDay('5/3/2027')).toBe('05/03/2027')
    expect(maskDay('05032027', { locale: 'de-DE' })).toBe('05.03.2027')
    expect(maskDay('3/5/2027', { locale: 'en-US' })).toBe('03/05/2027')
    expect(maskDay('2027/3/', { locale: 'ja-JP' })).toBe('2027/03')
    expect(maskDay('2027-03-05', { locale: 'en-US' })).toBe('03/05/2027') // colada no formato do servidor
  })

  it('aceita dia e mês com um algarismo; ano com dois só no fim', () => {
    expect(parseDay('5/3/27')).toBe('2027-03-05')
    expect(parseDay('2027/3/5', 'ja-JP')).toBe('2027-03-05')
    expect(parseDay('27/03/05', 'ja-JP')).toBe('')
  })

  it('recusa data que não existe', () => {
    expect(parseDay('31/02/2027')).toBe('')
    expect(parseDay('02/31/2027', 'en-US')).toBe('')
    expect(parseDay('13/01/2027', 'en-US')).toBe('')
  })

  it('o exemplo do campo usa as letras do idioma', () => {
    expect(dayPlaceholder({ day: 'dd', month: 'mm', year: 'aaaa' })).toBe('dd/mm/aaaa')
    expect(dayPlaceholder({ day: 'dd', month: 'mm', year: 'yyyy' }, 'en-US')).toBe('mm/dd/yyyy')
    expect(dayPlaceholder({ day: 'TT', month: 'MM', year: 'JJJJ' }, 'de-DE')).toBe('TT.MM.JJJJ')
  })

  // Até a 0.6 o plugin mudava também as funções soltas, no processo inteiro: um pedido em inglês trocava a data de outro
  it('o locale dos textos do plugin vale para as datas do app, por useDates, e não para as funções soltas', () => {
    let dates
    mount({ setup: () => { dates = useDates(); return () => null } }, { global: { plugins: [genesi({ messages: { locale: 'en-US' } })] } })
    expect([dates.formatDay('2027-03-05'), dates.formatDate('2027-03-05T15:00:00Z')]).toEqual(['03/05/2027', '03/05/2027'])
    expect([formatDay('2027-03-05'), formatDate('2027-03-05T15:00:00Z')]).toEqual(['05/03/2027', '05/03/2027'])
  })

  it('sem plugin, o locale de configureMessages vale para as datas e para o DatePicker', () => {
    configureMessages({ locale: 'de-DE', datePicker: { letters: { day: 'TT', month: 'MM', year: 'JJJJ' } } })
    expect(formatDay('2027-03-05')).toBe('05.03.2027')
    const input = mount(DatePicker, { props: { modelValue: '2027-03-05' } }).find('input')
    expect(input.element.value).toBe('05.03.2027')
    expect(input.attributes('placeholder')).toBe('TT.MM.JJJJ')
  })
})

describe('DatePicker pelo idioma', () => {
  const english = { locale: 'en-US', datePicker: { letters: { day: 'dd', month: 'mm', year: 'yyyy' }, invalid: (format) => `Invalid date. Use ${format}.` } }

  it('mostra o valor e o exemplo no formato do idioma, e entrega AAAA-MM-DD', async () => {
    const picker = mount(DatePicker, { props: { modelValue: '2027-03-05' }, global: { plugins: [genesi({ messages: english })] } })
    const input = picker.find('input')
    expect(input.element.value).toBe('03/05/2027')
    expect(input.attributes('placeholder')).toBe('mm/dd/yyyy')
    await input.setValue('12/31/2027')
    expect(picker.emitted('update:modelValue').at(-1)).toEqual(['2027-12-31'])
  })

  it('o erro diz o formato do idioma', async () => {
    const picker = mount(DatePicker, { global: { plugins: [genesi({ messages: english })] } })
    const input = picker.find('input')
    await input.setValue('31/12/2027')
    await input.trigger('blur')
    expect(picker.find('[role=alert]').text()).toBe('Invalid date. Use mm/dd/yyyy.')
    expect(picker.emitted('update:modelValue')?.at(-1) ?? ['']).toEqual([''])
  })

  it('sem plugin, segue dd/mm/aaaa; um invalid em texto, como antes, continua valendo', async () => {
    const picker = mount(DatePicker, { global: { plugins: [genesi({ messages: { datePicker: { invalid: 'Data inválida.' } } })] } })
    const input = picker.find('input')
    expect(input.attributes('placeholder')).toBe('dd/mm/aaaa')
    await input.setValue('31/02/2027')
    await input.trigger('blur')
    expect(picker.find('[role=alert]').text()).toBe('Data inválida.')
  })
})
